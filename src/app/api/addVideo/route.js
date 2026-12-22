
import { dbConnect } from "@/lib/dbConnect";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import CryptoJS from "crypto-js";

import Video from "@/models/Video";
import Users from "@/models/Users";
import cloudinary from "@/lib/cloudinary";

// Extract publicId from Cloudinary video URL
function extractPublicId(videoUrl, cloudName) {
    const url = new URL(videoUrl);

    if (
        url.protocol !== "https:" ||
        url.hostname !== "res.cloudinary.com" ||
        url.port ||
        url.username ||
        url.password
    ) {
        return null;
    }

    const escapedCloudName = cloudName.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
    );

    const match = url.pathname.match(
        new RegExp(
            `^/${escapedCloudName}/video/upload/v\\d+/(.+)$`,
            "i"
        )
    );

    if (!match) return null;

    const publicId = decodeURIComponent(match[1]);

    // Remove extension from publicId
    return publicId.replace(/\.[^/.]+$/, "");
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

        const { videoUrl } = body || {};
        console.log("Received videoUrl:", videoUrl);

        // 3. Validate video URL
        if (
            typeof videoUrl !== "string" ||
            !videoUrl.trim() ||
            videoUrl.length > 4096
        ) {
            return NextResponse.json(
                { message: "Invalid video URL" },
                { status: 400 }
            );
        }

        const trimmedUrl = videoUrl.trim();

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
                trimmedUrl,
                cloudName
            );
        } catch {
            publicId = null;
        }

        if (!publicId) {
            return NextResponse.json(
                { message: "Invalid Cloudinary video URL" },
                { status: 400 }
            );
        }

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

        // 8. Verify Cloudinary video asset
        let asset;

        try {
            asset = await cloudinary.api.resource(
                publicId,
                {
                    resource_type: "video",
                    type: "upload"
                }
            );

        } catch (error) {
            console.error("Cloudinary video verification:", {
                message: error?.message,
                http_code: error?.http_code
            });

            if (error?.http_code === 404) {
                return NextResponse.json(
                    { message: "Video asset not found" },
                    { status: 404 }
                );
            }

            return NextResponse.json(
                { message: "Unable to verify video asset" },
                { status: 502 }
            );
        }

        // 9. Validate Cloudinary asset details
        const allowedFormats = [
            "mp4",
            "webm",
            "mov",
            "avi",
            "mkv"
        ];

        if (
            asset.public_id !== publicId ||
            asset.resource_type !== "video" ||
            asset.type !== "upload" ||
            asset.secure_url !== trimmedUrl ||
            !allowedFormats.includes(
                asset.format?.toLowerCase()
            )
        ) {
            return NextResponse.json(
                { message: "Invalid video asset" },
                { status: 400 }
            );
        }

        // 10. Validate file size (maximum 50 MB)
        if (
            !Number.isFinite(asset.bytes) ||
            asset.bytes <= 0 ||
            asset.bytes > 50_000_000
        ) {
            return NextResponse.json(
                { message: "Invalid video file size. Maximum allowed size is 50 MB." },
                { status: 400 }
            );
        }

        // 11. Validate video duration
        // const duration = Number.isFinite(asset.duration)
        //     ? asset.duration
        //     : 0;

        // if (duration < 0) {
        //     return NextResponse.json(
        //         { message: "Invalid video duration" },
        //         { status: 400 }
        //     );
        // }

        // 12. Generate video title
        // const originalFilename =
        //     asset.original_filename ||
        //     publicId.split("/").pop();

        // const title = originalFilename
        //     .replace(/\.[^/.]+$/, "")
        //     .trim()
        //     .slice(0, 200) || "Untitled Video";

        // 13. Encrypt verified video URL
        const encryptedUrl = CryptoJS.AES.encrypt(
            asset.secure_url,
            encryptionKey
        ).toString();

        // 14. Save video in user's workspace
        await Video.create({
            userId: user._id,
            videoUrl: encryptedUrl,
            publicId: asset.public_id,
            format: asset.format,
            size: asset.bytes,
            duration:Number.isFinite(asset.duration)
                ? asset.duration
                : 0
        });

        // 15. Return success response
        return NextResponse.json(
            {
                message: "Video uploaded successfully"
            },
            {
                status: 200,
                headers: {
                    "Cache-Control": "private, no-store"
                }
            }
        );

    } catch (error) {

        console.error("Error in adding video:", {
            name: error?.name,
            message: error?.message,
            errors: error?.errors
                ? Object.fromEntries(
                    Object.entries(error.errors).map(([key, value]) => [
                        key,
                        {
                            message: value.message,
                            kind: value.kind,
                            value: value.value
                        }
                    ])
                )
                : undefined
        });

        return NextResponse.json(
            {
                message: "Internal Server Error",
                error: error?.message
            },
            { status: 500 }
        );
    }
}
