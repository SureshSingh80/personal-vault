
import { dbConnect } from "@/lib/dbConnect";
import Audio from "@/models/Audio";
import Users from "@/models/Users";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import CryptoJS from "crypto-js";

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

    // 2. Verify encryption configuration
    const encryptionKey = process.env.ENCRYPTION_KEY;

    if (!encryptionKey) {

      console.error("Encryption configuration is missing");

      return NextResponse.json(
        { message: "Server configuration error" },
        { status: 500 }
      );
    }

    // 3. Connect to database
    await dbConnect();

    // 4. Retrieve authenticated MongoDB user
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

    // 5. Fetch only authenticated user's audio records
    const audios = await Audio.find({
      userId: user._id
    })
      .select("_id audioUrl publicId title format size duration createdAt")
      .sort({ createdAt: -1 })
      .lean();

    // 6. Decrypt audio URLs
    const decryptedAudios = audios.map((item) => {

      const bytes = CryptoJS.AES.decrypt(
        item.audioUrl,
        encryptionKey
      );

      const decryptedUrl = bytes.toString(
        CryptoJS.enc.Utf8
      );

      if (!decryptedUrl) {
        throw new Error("Audio URL decryption failed");
      }

      return {
        ...item,
        audioUrl: decryptedUrl
      };

    });

    // 7. Return consistent response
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
      "Error in fetching audios:",
      error?.name,
      error?.code
    );

    return NextResponse.json(
      { message: "Unable to fetch your audios" },
      { status: 500 }
    );

  }
}
