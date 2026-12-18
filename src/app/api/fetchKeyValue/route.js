import { dbConnect } from "@/lib/dbConnect";
import KeyValue from "@/models/KeyValue";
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

    // 3. Connect to MongoDB
    await dbConnect();

    // 4. Find authenticated MongoDB user
    const user = await Users.findOne({
      clerkId: userId,
    })
      .select("_id")
      .lean();

    if (!user) {
      return NextResponse.json(
        { message: "User workspace not found" },
        { status: 404 }
      );
    }

    // 5. Fetch only authenticated user's secrets
    const keyValueData = await KeyValue.find({
      userId: user._id,
    })
      .select("_id key value createdAt")
      .sort({ createdAt: -1 })
      .lean();

    // 6. Decrypt secret values
    const decryptedData = keyValueData.map((item) => {

      const bytes = CryptoJS.AES.decrypt(
        item.value,
        encryptionKey
      );

      const decryptedValue = bytes.toString(
        CryptoJS.enc.Utf8
      );

      if (!decryptedValue) {
        throw new Error("Secret decryption failed");
      }

      return {
        ...item,
        value: decryptedValue,
      };

    });

    // 7. Return data without HTTP caching
    return NextResponse.json(
      {
        data: decryptedData,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );

  } catch (error) {

    console.error(
      "Error in fetching key-value data:",
      error?.name,
      error?.code
    );

    return NextResponse.json(
      { message: "Unable to fetch your secrets" },
      { status: 500 }
    );

  }
}