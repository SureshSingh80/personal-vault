import { dbConnect } from "@/lib/dbConnect";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import CryptoJS from "crypto-js";
import Pdf from "@/models/Pdf";
import Users from "@/models/Users";


export async function GET() {

    try {

        // 1. Verify authenticated user
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );
        }


        // 2. Validate encryption key
        const encryptionKey = process.env.ENCRYPTION_KEY;

        if (!encryptionKey) {
            return NextResponse.json(
                { message: "Server configuration error" },
                { status: 500 }
            );
        }


        // 3. Connect to MongoDB
        await dbConnect();


        // 4. Find authenticated user's workspace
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


        // 5. Fetch authenticated user's PDFs
        const pdfs = await Pdf.find({
            userId: user._id
        })
            .select("_id pdfUrl title createdAt")
            .sort({ createdAt: -1 })
            .lean();


        // 6. Decrypt PDF URLs
        const decryptedPdfs = pdfs.map((item) => {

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


        // 7. Return response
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
            "Error in fetching PDFs:",
            error?.name,
            error?.code
        );

        return NextResponse.json(
            { message: "Unable to fetch PDFs" },
            { status: 500 }
        );
    }
}