import { dbConnect } from "@/lib/dbConnect";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import CryptoJS from "crypto-js";
import Pdf from "@/models/Pdf";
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


        // 2. Retrieve search parameter
        const { searchParams } = new URL(request.url);

        const searchItem = searchParams.get("searchItem");


        // 3. Validate search input
        if (searchItem === null) {
            return NextResponse.json(
                { message: "Search parameter is required" },
                { status: 400 }
            );
        }

        if (searchItem.length > 200) {
            return NextResponse.json(
                { message: "Search input is too long" },
                { status: 400 }
            );
        }

        const trimmedSearchItem = searchItem.trim();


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


        // 7. Prepare user-specific search query
        const query = {
            userId: user._id
        };

        if (trimmedSearchItem) {

            query.title = {
                $regex: escapeRegex(trimmedSearchItem),
                $options: "i"
            };
        }


        // 8. Fetch matching PDFs
        const searchedPdfs = await Pdf.find(query)
            .select("_id pdfUrl title createdAt")
            .sort({ createdAt: -1 })
            .lean();


        // 9. Decrypt PDF URLs
        const decryptedPdfs = searchedPdfs.map((item) => {

            const decryptedUrl = CryptoJS.AES.decrypt(
                item.pdfUrl,
                encryptionKey
            ).toString(CryptoJS.enc.Utf8);

            if (!decryptedUrl) {
                throw new Error("PDF decryption failed");
            }

            return {
                ...item,
                pdfUrl: decryptedUrl
            };
        });


        // 10. Return consistent response
        return NextResponse.json(
            {
                data: decryptedPdfs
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
            "Error in searching PDFs:",
            error?.name,
            error?.code
        );

        return NextResponse.json(
            { message: "Unable to search PDFs" },
            { status: 500 }
        );
    }
}