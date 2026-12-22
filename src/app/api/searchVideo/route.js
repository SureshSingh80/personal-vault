
import { dbConnect } from "@/lib/dbConnect";
import Video from "@/models/Video";
import Users from "@/models/Users";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import CryptoJS from "crypto-js";

// Prevent regex injection
function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request) {
    try {
        // 1. Verify authenticated user
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );
        }

        // 2. Retrieve search parameter
        const { searchParams } = new URL(request.url);

        const searchTerm = searchParams.get("search");

        // 3. Validate search input
        if (searchTerm === null) {
            return NextResponse.json(
                { message: "Search parameter is required" },
                { status: 400 }
            );
        }

        if (searchTerm.length > 200) {
            return NextResponse.json(
                { message: "Search input is too long" },
                { status: 400 }
            );
        }

        const trimmedSearchTerm = searchTerm.trim();

        // 4. Validate encryption key
        const encryptionKey = process.env.ENCRYPTION_KEY;

        if (!encryptionKey) {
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

        // 7. Prepare user-specific query
        const query = {
            userId: user._id
        };

        if (trimmedSearchTerm) {
            query.title = {
                $regex: escapeRegex(trimmedSearchTerm),
                $options: "i"
            };
        }

        // 8. Fetch matching video files
        const searchedVideos = await Video.find(query)
            .select(
                "_id videoUrl publicId title format size duration createdAt"
            )
            .sort({ createdAt: -1 })
            .lean();

        // 9. Decrypt video URLs
        const decryptedVideos = searchedVideos.map((item) => {
            const decryptedUrl = CryptoJS.AES.decrypt(
                item.videoUrl,
                encryptionKey
            ).toString(CryptoJS.enc.Utf8);

            if (!decryptedUrl) {
                throw new Error("Video decryption failed");
            }

            return {
                ...item,
                videoUrl: decryptedUrl
            };
        });

        // 10. Return consistent response
        return NextResponse.json(
            {
                data: decryptedVideos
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
            "Failed to search video:",
            error?.name,
            error?.code
        );

        return NextResponse.json(
            { message: "Failed to search video" },
            { status: 500 }
        );
    }
}
