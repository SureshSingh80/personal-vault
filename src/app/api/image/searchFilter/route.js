
import { dbConnect } from "@/lib/dbConnect";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import CryptoJS from "crypto-js";
import Image from "@/models/Image";
import Users from "@/models/Users";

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

        // 2. Retrieve search and filter parameters
        const { searchParams } = new URL(request.url);

        const searchItem = searchParams.get("searchItem") ?? "";
        const filter = searchParams.get("filterData") ?? "";

        // 3. Validate search input
        if (searchItem.length > 200) {
            return NextResponse.json(
                { message: "Search input is too long" },
                { status: 400 }
            );
        }

        const trimmedSearchItem = searchItem.trim();

        // 4. Validate filter
        const allowedFilters = [
            "",
            "latest",
            "oldest",
            "random"
        ];

        if (!allowedFilters.includes(filter)) {
            return NextResponse.json(
                { message: "Invalid filter option" },
                { status: 400 }
            );
        }

        // 5. Validate encryption key
        const encryptionKey = process.env.ENCRYPTION_KEY;

        if (!encryptionKey) {
            return NextResponse.json(
                { message: "Server configuration error" },
                { status: 500 }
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

        // 8. Prepare user-specific query
        const query = {
            userId: user._id
        };

        // Apply search condition when search input exists
        if (trimmedSearchItem) {
            query.description = {
                $regex: escapeRegex(trimmedSearchItem),
                $options: "i"
            };
        }

        // 9. Fetch matching images with requested filter
        let searchedAndFilteredImages;

        if (filter === "random") {
            searchedAndFilteredImages = await Image.aggregate([
                {
                    $match: query
                },
                {
                    $sample: {
                        size: 100000
                    }
                },
                {
                    $project: {
                        _id: 1,
                        imageUrl: 1,
                        description: 1,
                        createdAt: 1
                    }
                }
            ]);
        } else {
            const sortOption =
                filter === "oldest"
                    ? { createdAt: 1 }
                    : { createdAt: -1 };

            searchedAndFilteredImages = await Image.find(query)
                .select("_id imageUrl description createdAt")
                .sort(sortOption)
                .lean();
        }

        // 10. Decrypt image URLs
        const decryptedImages = searchedAndFilteredImages.map((item) => {
            const decryptedUrl = CryptoJS.AES.decrypt(
                item.imageUrl,
                encryptionKey
            ).toString(CryptoJS.enc.Utf8);

            if (!decryptedUrl) {
                throw new Error("Image decryption failed");
            }

            return {
                ...item,
                imageUrl: decryptedUrl
            };
        });

        // 11. Return consistent response
        return NextResponse.json(
            {
                data: decryptedImages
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
            "Failed to fetch searched and filtered images:",
            error?.name,
            error?.code
        );

        return NextResponse.json(
            { message: "Unable to fetch images" },
            { status: 500 }
        );
    }
}
