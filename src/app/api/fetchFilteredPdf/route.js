import { dbConnect } from "@/lib/dbConnect";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import CryptoJS from "crypto-js";
import Pdf from "@/models/Pdf";
import Users from "@/models/Users";


// Fisher-Yates shuffle
function shuffleArray(array) {

    for (let i = array.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [array[i], array[j]] = [array[j], array[i]];
    }

    return array;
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


        // 2. Retrieve filter parameter
        const { searchParams } = new URL(request.url);

        const filter = searchParams.get("filterData") ?? "";


        // 3. Validate filter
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


        // 7. Prepare sorting option
        let sortOption = { createdAt: -1 };

        if (filter === "oldest") {

            sortOption = { createdAt: 1 };

        } else if (filter === "random") {

            sortOption = {};
        }


        // 8. Fetch authenticated user's PDFs
        const filteredPdfs = await Pdf.find({
            userId: user._id
        })
            .select("_id pdfUrl title createdAt")
            .sort(sortOption)
            .lean();


        // 9. Shuffle PDFs for random filter
        if (filter === "random") {

            shuffleArray(filteredPdfs);
        }


        // 10. Decrypt PDF URLs
        const decryptedPdfs = filteredPdfs.map((item) => {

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


        // 11. Return response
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
            "Error in filtering PDFs:",
            error?.name,
            error?.code
        );

        return NextResponse.json(
            { message: "Unable to filter PDFs" },
            { status: 500 }
        );
    }
}