import cloudinary from "@/lib/cloudinary";
import { dbConnect } from "@/lib/dbConnect";
import Image from "@/models/Image";
import Users from "@/models/Users";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import mongoose from "mongoose";
import CryptoJS from "crypto-js";


// Extract publicId from a standard Cloudinary image URL
function extractPublicId(imageUrl, cloudName) {

    const url = new URL(imageUrl);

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

    const match = assetPath.match(
        /^v\d+\/(.+)\.[^/.]+$/
    );

    return match
        ? decodeURIComponent(match[1])
        : null;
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


        // 3. Validate image ID
        if (
            typeof _id !== "string" ||
            !mongoose.isObjectIdOrHexString(_id)
        ) {
            return NextResponse.json(
                { message: "Invalid image ID" },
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
        }).select("_id").lean();

        if (!user) {
            return NextResponse.json(
                { message: "User workspace not found" },
                { status: 404 }
            );
        }


        // 7. Verify image record ownership
        const image = await Image.findOne({
            _id,
            userId: user._id
        })
        .select("_id imageUrl assetOwnershipVerified")
        .lean();

        if (!image) {
            return NextResponse.json(
                { message: "Image not found" },
                { status: 404 }
            );
        }


        // 8. Verify Cloudinary asset ownership
        // if (image.assetOwnershipVerified !== true) {
        //     return NextResponse.json(
        //         {
        //             message: "Image asset ownership is not verified"
        //         },
        //         { status: 409 }
        //     );
        // }


        // 9. Decrypt stored image URL
        const decryptedUrl = CryptoJS.AES.decrypt(
            image.imageUrl,
            encryptionKey
        ).toString(CryptoJS.enc.Utf8);

        if (!decryptedUrl) {
            return NextResponse.json(
                { message: "Unable to decrypt image URL" },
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
                { message: "Invalid stored image URL" },
                { status: 500 }
            );
        }

        console.log(
            "Deleting image with publicId:",
            publicId
        );

        // 11. Delete image from Cloudinary
        const cloudinaryResult =
            await cloudinary.uploader.destroy(publicId, {
                invalidate: true,
                resource_type: "image",
                type: "upload"
            });

        if (
            cloudinaryResult.result !== "ok" &&
            cloudinaryResult.result !== "not found"
        ) {
            return NextResponse.json(
                {
                    message: "Unable to delete image from Cloudinary"
                },
                { status: 502 }
            );
        }


        // 12. Delete image record from MongoDB
        const deletedImage = await Image.deleteOne({
            _id: image._id,
            userId: user._id
        });

        if (!deletedImage.acknowledged) {
            return NextResponse.json(
                {
                    message: "Unable to confirm database deletion"
                },
                { status: 500 }
            );
        }


        // 13. Return successful response
        return NextResponse.json(
            { message: "Image deleted successfully" },
            {
                status: 200,
                headers: {
                    "Cache-Control": "private, no-store"
                }
            }
        );

    } catch (error) {

        console.error(
            "Error in deleting image:",
            error?.name,
            error?.code
        );

        return NextResponse.json(
            { message: "Unable to delete your image" },
            { status: 500 }
        );
    }
}