
import cloudinary from "@/lib/cloudinary";
import { dbConnect } from "@/lib/dbConnect";
import Video from "@/models/Video";
import Users from "@/models/Users";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import mongoose from "mongoose";
import CryptoJS from "crypto-js";

// Extract publicId from a standard Cloudinary video URL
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

    const prefix = `/${cloudName}/video/upload/`;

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

        // 3. Validate Video ID
        if (
            typeof _id !== "string" ||
            !mongoose.isObjectIdOrHexString(_id)
        ) {
            return NextResponse.json(
                { message: "Invalid video ID" },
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

        // 7. Verify video record ownership
        const video = await Video.findOne({
            _id,
            userId: user._id
        })
            .select("_id videoUrl")
            .lean();

        if (!video) {
            return NextResponse.json(
                { message: "Video not found" },
                { status: 404 }
            );
        }

        // 8. Decrypt stored video URL
        const decryptedUrl = CryptoJS.AES.decrypt(
            video.videoUrl,
            encryptionKey
        ).toString(CryptoJS.enc.Utf8);

        if (!decryptedUrl) {
            return NextResponse.json(
                { message: "Unable to decrypt video URL" },
                { status: 500 }
            );
        }

        // 9. Extract publicId on server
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
                { message: "Invalid stored video URL" },
                { status: 500 }
            );
        }

        // 10. Delete video from Cloudinary
        const cloudinaryResult =
            await cloudinary.uploader.destroy(publicId, {
                invalidate: true,
                resource_type: "video",
                type: "upload"
            });

        if (
            cloudinaryResult.result !== "ok" &&
            cloudinaryResult.result !== "not found"
        ) {
            return NextResponse.json(
                {
                    message: "Unable to delete video from Cloudinary"
                },
                { status: 502 }
            );
        }

        // 11. Delete video record from MongoDB
        const deletedVideo = await Video.deleteOne({
            _id: video._id,
            userId: user._id
        });

        if (
            !deletedVideo.acknowledged ||
            deletedVideo.deletedCount !== 1
        ) {
            return NextResponse.json(
                {
                    message: "Unable to confirm database deletion"
                },
                { status: 500 }
            );
        }

        // 12. Return successful response
        return NextResponse.json(
            { message: "Video deleted successfully" },
            {
                status: 200,
                headers: {
                    "Cache-Control": "private, no-store"
                }
            }
        );

    } catch (error) {
        console.error(
            "Error in deleting video:",
            error?.name,
            error?.code
        );

        return NextResponse.json(
            { message: "Unable to delete your video" },
            { status: 500 }
        );
    }
}
