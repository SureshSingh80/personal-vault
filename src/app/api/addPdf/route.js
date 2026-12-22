
import { dbConnect } from "@/lib/dbConnect";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import CryptoJS from "crypto-js";
import Pdf from "@/models/Pdf";
import Users from "@/models/Users";
import cloudinary from "@/lib/cloudinary";

// Extract publicId and resourceType from Cloudinary PDF URL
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

    // Support both old image and new raw PDF URLs
    const match = url.pathname.match(
        new RegExp(
            `^/${cloudName}/(image|raw)/upload/v\\d+/(.+)\\.pdf$`,
            "i"
        )
    );

    if (!match) {
        return null;
    }

    return {
        resourceType: match[1].toLowerCase(),
        publicId: decodeURIComponent(match[2])
    };
}

export async function POST(request) {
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

        const { url } = body || {};

        // 3. Validate URL
        if (
            typeof url !== "string" ||
            !url.trim() ||
            url.length > 4096
        ) {
            return NextResponse.json(
                { message: "Invalid PDF URL" },
                { status: 400 }
            );
        }

        const trimmedUrl = url.trim();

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

        // 5. Extract publicId and resourceType
        let extractedAsset;

        try {
            extractedAsset = extractPublicId(
                trimmedUrl,
                cloudName
            );
        } catch {
            extractedAsset = null;
        }

        if (!extractedAsset) {
            return NextResponse.json(
                { message: "Invalid Cloudinary PDF URL" },
                { status: 400 }
            );
        }

        const { publicId, resourceType } = extractedAsset;

        // 6. Connect to MongoDB
        await dbConnect();

        // 7. Find authenticated user's workspace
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

        // 8. Verify Cloudinary asset existence
        let asset;

        try {
            asset = await cloudinary.api.resource(
                publicId,
                {
                    resource_type: resourceType,
                    type: "upload"
                }
            );
        } catch (error) {
            if (error?.http_code === 404) {
                return NextResponse.json(
                    { message: "PDF asset not found" },
                    { status: 404 }
                );
            }

            return NextResponse.json(
                { message: "Unable to verify PDF asset" },
                { status: 502 }
            );
        }

        // 9. Validate Cloudinary asset details
        if (
            asset.public_id !== publicId ||
            asset.resource_type !== resourceType ||
            asset.type !== "upload" ||
            asset.secure_url !== trimmedUrl ||
            asset.format?.toLowerCase() !== "pdf"
        ) {
            return NextResponse.json(
                { message: "Invalid PDF asset" },
                { status: 400 }
            );
        }

        // 10. Validate file size (maximum 10 MB)
        if (
            !Number.isFinite(asset.bytes) ||
            asset.bytes <= 0 ||
            asset.bytes > 10_000_000
        ) {
            return NextResponse.json(
                { message: "Invalid PDF file size" },
                { status: 400 }
            );
        }

        // 11. Encrypt verified PDF URL
        const encryptedUrl = CryptoJS.AES.encrypt(
            asset.secure_url,
            encryptionKey
        ).toString();

        // 12. Save PDF in authenticated user's workspace
        await Pdf.create({
            userId: user._id,
            pdfUrl: encryptedUrl
        });

        // 13. Return success response
        return NextResponse.json(
            {
                message: "Pdf Uploaded successfully"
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
            "Error in adding PDF:",
            error?.name,
            error?.code
        );

        return NextResponse.json(
            { message: "Internal Server Error" },
            { status: 500 }
        );
    }
}
