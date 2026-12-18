import { dbConnect } from "@/lib/dbConnect";
import KeyValue from "@/models/KeyValue";
import Users from "@/models/Users";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import CryptoJS from "crypto-js";

// Escape special regex characters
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

    // 2. Extract search parameter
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
        { message: "Search input exceeds allowed length" },
        { status: 400 }
      );
    }

    const trimmedSearchItem = searchItem.trim();

    // 4. Escape regex special characters
    const escapedSearchItem = escapeRegex(trimmedSearchItem);

    // 5. Verify encryption configuration
    const encryptionKey = process.env.ENCRYPTION_KEY;

    if (!encryptionKey) {
      console.error("Encryption configuration is missing");

      return NextResponse.json(
        { message: "Server configuration error" },
        { status: 500 }
      );
    }

    await dbConnect();

    // 6. Retrieve authenticated MongoDB user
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

    // 7. Prepare search query
    const query = {
      userId: user._id
    };

    if (trimmedSearchItem) {
      query.key = {
        $regex: escapedSearchItem,
        $options: "i"
      };
    }

    // 8. Fetch matching secrets
    const searchedItem = await KeyValue.find(query)
      .select("_id key value createdAt")
      .sort({ createdAt: -1 })
      .lean();

    // 9. Decrypt matching secret values
    const decryptedData = searchedItem.map((item) => {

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
        value: decryptedValue
      };

    });

    // 10. Return consistent response
    return NextResponse.json(
      {
        searchedItem: decryptedData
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
      "Error in searching key-value:",
      error?.name,
      error?.code
    );

    return NextResponse.json(
      { message: "Unable to search your secrets" },
      { status: 500 }
    );

  }
}