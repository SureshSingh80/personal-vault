import cloudinary from "@/lib/cloudinary";
import { dbConnect } from "@/lib/dbConnect";
import Pdf from "@/models/Pdf";
import Users from "@/models/Users";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import mongoose from "mongoose";
import CryptoJS from "crypto-js";


// Extract publicId from stored Cloudinary PDF URL
function extractPublicId(pdfUrl, cloudName) {

    const url = new URL(pdfUrl);

    if (
        url.protocol !== "https:" ||
        url.hostname !== "res.cloudinary.com" ||
        url.port ||
        url.username ||
        url.password
    ) {
        return null;
    }

    const prefix = `/${cloudName}/image/upload/`;

    if (!url.pathname.startsWith(prefix)) {
        return null;
    }

    const assetPath = url.pathname.slice(prefix.length);

    const match = assetPath.match(/^v\d+\/(.+)\.pdf$/i);

    return match ? decodeURIComponent(match[1]) : null;
}


export async function DELETE(request) {

    try {

        // 1. Verify authenticated user
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );
        }


        // 2. Parse request body
        let body;

        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                { message: "Invalid JSON body" },
                { status: 400 }
            );
        }

        const { _id } = body || {};


        // 3. Validate PDF ID
        if (
            typeof _id !== "string" ||
            !mongoose.isObjectIdOrHexString(_id)
        ) {
            return NextResponse.json(
                { message: "Invalid PDF ID" },
                { status: 400 }
            );
        }


        // 4. Validate environment variables
        const encryptionKey = process.env.ENCRYPTION_KEY;

        const cloudName =
            process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

        if (!encryptionKey || !cloudName) {
            return NextResponse.json(
                { message: "Server configuration error" },
                { status: 500 }
            );
        }


        // 5. Connect to MongoDB
        await dbConnect();


        // 6. Find authenticated user's workspace
        const user = await Users.findOne({
            clerkId: userId
        })
            .select("_id")
            .lean();

        if (!user) {
            return NextResponse.json(
                { message: "User workspace not found" },
                { status: 404 }
            );
        }


        // 7. Find PDF with ownership verification
        const pdf = await Pdf.findOne({
            _id,
            userId: user._id
        })
            .select("_id pdfUrl assetOwnershipVerified")
            .lean();

        if (!pdf) {
            return NextResponse.json(
                { message: "PDF not found" },
                { status: 404 }
            );
        }


        // 8. Verify actual Cloudinary asset ownership
        // if (pdf.assetOwnershipVerified !== true) {
        //     return NextResponse.json(
        //         {
        //             message:
        //                 "PDF asset ownership is not verified"
        //         },
        //         { status: 409 }
        //     );
        // }


        // 9. Decrypt stored PDF URL
        const decryptedUrl = CryptoJS.AES.decrypt(
            pdf.pdfUrl,
            encryptionKey
        ).toString(CryptoJS.enc.Utf8);

        if (!decryptedUrl) {
            return NextResponse.json(
                { message: "Unable to decrypt PDF URL" },
                { status: 500 }
            );
        }


        // 10. Extract publicId on server
        let publicId;

        try {

            publicId = extractPublicId(
                decryptedUrl,
                cloudName
            );

        } catch {
            publicId = null;
        }

        if (!publicId) {
            return NextResponse.json(
                { message: "Invalid stored PDF URL" },
                { status: 500 }
            );
        }


        // 11. Delete verified asset from Cloudinary
        const cloudinaryResult =
            await cloudinary.uploader.destroy(
                publicId,
                {
                    invalidate: true,
                    resource_type: "image",
                    type: "upload"
                }
            );


        if (
            cloudinaryResult.result !== "ok" &&
            cloudinaryResult.result !== "not found"
        ) {
            return NextResponse.json(
                {
                    message:
                        "Unable to delete PDF from Cloudinary"
                },
                { status: 502 }
            );
        }


        // 12. Delete PDF record from MongoDB
        const deletedPdf = await Pdf.deleteOne({
            _id: pdf._id,
            userId: user._id
        });


        // 13. Verify database acknowledgement
        if (!deletedPdf.acknowledged) {
            return NextResponse.json(
                {
                    message:
                        "Unable to confirm database deletion"
                },
                { status: 500 }
            );
        }


        // 14. Return success response
        return NextResponse.json(
            {
                message: "Pdf deleted successfully"
            },
            {
                status: 200,
                headers: {
                    "Cache-Control": "private, no-store"
                }
            }
        );

    } catch (error) {

        console.error(
            "Error in deleting PDF:",
            error?.name,
            error?.code
        );

        return NextResponse.json(
            { message: "Unable to delete your PDF" },
            { status: 500 }
        );
    }
}