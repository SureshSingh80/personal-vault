import { dbConnect } from "@/lib/dbConnect";
import Image from "@/models/Image";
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

    // 5. Fetch only authenticated user's images
    const images = await Image.find({
      userId: user._id
    })
      .select("_id imageUrl createdAt description")
      .sort({ createdAt: -1 })
      .lean();

    // 6. Decrypt image URLs
    const decryptedImages = images.map((item) => {

      const bytes = CryptoJS.AES.decrypt(
        item.imageUrl,
        encryptionKey
      );

      const decryptedUrl = bytes.toString(
        CryptoJS.enc.Utf8
      );

      if (!decryptedUrl) {
        throw new Error("Image URL decryption failed");
      }

      return {
        ...item,
        imageUrl: decryptedUrl
      };

    });

    // 7. Return consistent response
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
      "Error in fetching images:",
      error?.name,
      error?.code
    );

    return NextResponse.json(
      { message: "Unable to fetch your images" },
      { status: 500 }
    );

  }
}