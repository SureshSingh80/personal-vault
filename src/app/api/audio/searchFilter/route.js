
import { dbConnect } from "@/lib/dbConnect";
import Audio from "@/models/Audio";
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

        // 2. Retrieve search and filter parameters
        const { searchParams } = new URL(request.url);

        const searchItem = searchParams.get("searchItem") ?? "";
        const filterData = searchParams.get("filterData") ?? "latest";

        // 3. Validate search input
        if (searchItem.length > 200) {
            return NextResponse.json(
                { message: "Search input is too long" },
                { status: 400 }
            );
        }

        const trimmedSearchTerm = searchItem.trim();

        // 4. Validate filter
        const allowedFilters = [
            "",
            "latest",
            "oldest",
            "random"
        ];

        if (!allowedFilters.includes(filterData)) {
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
        })
            .select("_id")
            .lean();

        if (!user) {
            return NextResponse.json(
                { message: "User workspace not found" },
                { status: 404 }
            );
        }

        // 8. Prepare user-specific search query
        const query = {
            userId: user._id
        };

        if (trimmedSearchTerm) {
            query.title = {
                $regex: escapeRegex(trimmedSearchTerm),
                $options: "i"
            };
        }

        // 9. Fetch searched and filtered audio files
        let searchedAndFilteredAudios;

        if (filterData === "random") {
            searchedAndFilteredAudios = await Audio.aggregate([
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
                        audioUrl: 1,
                        title: 1,
                        format: 1,
                        size: 1,
                        duration: 1,
                        createdAt: 1
                    }
                }
            ]);
        } else {
            const sortOption =
                filterData === "oldest"
                    ? { createdAt: 1 }
                    : { createdAt: -1 };

            searchedAndFilteredAudios = await Audio.find(query)
                .select(
                    "_id audioUrl title format size duration createdAt"
                )
                .sort(sortOption)
                .lean();
        }

        // 10. Decrypt audio URLs
        const decryptedAudios = searchedAndFilteredAudios.map((item) => {
            const decryptedUrl = CryptoJS.AES.decrypt(
                item.audioUrl,
                encryptionKey
            ).toString(CryptoJS.enc.Utf8);

            if (!decryptedUrl) {
                throw new Error("Audio decryption failed");
            }

            return {
                ...item,
                audioUrl: decryptedUrl
            };
        });

        // 11. Return consistent response
        return NextResponse.json(
            {
                data: decryptedAudios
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
            "Failed to fetch searched and filtered audio:",
            error?.name,
            error?.code
        );

        return NextResponse.json(
            { message: "Unable to fetch audio files" },
            { status: 500 }
        );
    }
}
