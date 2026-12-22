
import cloudinary from "@/lib/cloudinary";
import { dbConnect } from "@/lib/dbConnect";
import Audio from "@/models/Audio";
import Users from "@/models/Users";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import mongoose from "mongoose";
import CryptoJS from "crypto-js";

// Extract publicId from a standard Cloudinary audio URL
function extractPublicId(audioUrl, cloudName) {
    const url = new URL(audioUrl);

    if (
        url.protocol !== "https:" ||
        url.hostname !== "res.cloudinary.com" ||
        url.port ||
        url.username ||
        url.password
    ) {
        return null;
    }

    // Cloudinary audio generally uses video resource_type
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

        // 3. Validate Audio ID
        if (
            typeof _id !== "string" ||
            !mongoose.isObjectIdOrHexString(_id)
        ) {
            return NextResponse.json(
                { message: "Invalid audio ID" },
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

        // 7. Verify audio record ownership
        const audio = await Audio.findOne({
            _id,
            userId: user._id
        })
            .select("_id audioUrl")
            .lean();

        if (!audio) {
            return NextResponse.json(
                { message: "Audio not found" },
                { status: 404 }
            );
        }

        // 8. Decrypt stored audio URL
        const decryptedUrl = CryptoJS.AES.decrypt(
            audio.audioUrl,
            encryptionKey
        ).toString(CryptoJS.enc.Utf8);

        if (!decryptedUrl) {
            return NextResponse.json(
                { message: "Unable to decrypt audio URL" },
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
                { message: "Invalid stored audio URL" },
                { status: 500 }
            );
        }

        // 10. Delete audio from Cloudinary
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
                    message: "Unable to delete audio from Cloudinary"
                },
                { status: 502 }
            );
        }

        // 11. Delete audio record from MongoDB
        const deletedAudio = await Audio.deleteOne({
            _id: audio._id,
            userId: user._id
        });

        if (
            !deletedAudio.acknowledged ||
            deletedAudio.deletedCount !== 1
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
            { message: "Audio deleted successfully" },
            {
                status: 200,
                headers: {
                    "Cache-Control": "private, no-store"
                }
            }
        );

    } catch (error) {
        console.error(
            "Error in deleting audio:",
            error?.name,
            error?.code
        );

        return NextResponse.json(
            { message: "Unable to delete your audio" },
            { status: 500 }
        );
    }
}
