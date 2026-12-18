import { dbConnect } from "@/lib/dbConnect";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import CryptoJS from "crypto-js";
import Image from "@/models/Image";
import Users from "@/models/Users";
import cloudinary from "@/lib/cloudinary";


// Extract publicId from Cloudinary image URL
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

    const match = assetPath.match(/^v\d+\/(.+)\.[^/.]+$/);

    return match ? decodeURIComponent(match[1]) : null;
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


        // 3. Validate URL input
        if (
            typeof url !== "string" ||
            !url.trim() ||
            url.length > 4096
        ) {
            return NextResponse.json(
                { message: "Invalid image URL" },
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


        // 5. Extract publicId
        let publicId;

        try {

            publicId = extractPublicId(
                url.trim(),
                cloudName
            );

        } catch {
            publicId = null;
        }

        if (!publicId) {
            return NextResponse.json(
                { message: "Invalid Cloudinary image URL" },
                { status: 400 }
            );
        }


        // 6. Connect to MongoDB
        await dbConnect();


        // 7. Find authenticated user's workspace
        const user = await Users.findOne({
            clerkId: userId
        }).select("_id").lean();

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
                    resource_type: "image",
                    type: "upload"
                }
            );

        } catch (error) {

            if (error?.http_code === 404) {
                return NextResponse.json(
                    { message: "Image asset not found" },
                    { status: 404 }
                );
            }

            return NextResponse.json(
                { message: "Unable to verify image asset" },
                { status: 502 }
            );
        }


        // 9. Validate Cloudinary asset details
        const allowedFormats = [
            "jpg",
            "jpeg",
            "png",
            "webp",
            "gif"
        ];

        if (
            asset.public_id !== publicId ||
            asset.resource_type !== "image" ||
            asset.type !== "upload" ||
            asset.secure_url !== url.trim() ||
            !allowedFormats.includes(
                asset.format?.toLowerCase()
            )
        ) {
            return NextResponse.json(
                { message: "Invalid image asset" },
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
                { message: "Invalid image file size" },
                { status: 400 }
            );
        }


        // 11. Encrypt verified image URL
        const encryptedUrl = CryptoJS.AES.encrypt(
            asset.secure_url,
            encryptionKey
        ).toString();


        // 12. Save image in authenticated user's workspace
        await Image.create({
            userId: user._id,
            imageUrl: encryptedUrl
        });


        // 13. Return success response
        return NextResponse.json(
            {
                message: "Image uploaded successfully"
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
            "Error in adding image:",
            error?.name,
            error?.code
        );

        return NextResponse.json(
            { message: "Unable to save your image" },
            { status: 500 }
        );
    }
}