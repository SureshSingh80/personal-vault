import { dbConnect } from "@/lib/dbConnect";
import KeyValue from "@/models/KeyValue";
import Users from "@/models/Users";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import CryptoJS from "crypto-js";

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

    // 2. Extract filter parameter
    const { searchParams } = new URL(request.url);

    const filter = searchParams.get("filter") || "";

    // 3. Validate allowed filters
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

    // 4. Verify encryption configuration
    const encryptionKey = process.env.ENCRYPTION_KEY;

    if (!encryptionKey) {

      console.error("Encryption configuration is missing");

      return NextResponse.json(
        { message: "Server configuration error" },
        { status: 500 }
      );
    }

    // 5. Connect to database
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

    // 7. Prepare sorting option
    const sortOption =
      filter === "oldest"
        ? { createdAt: 1 }
        : { createdAt: -1 };

    // 8. Fetch only authenticated user's secrets
    const filteredData = await KeyValue.find({
      userId: user._id
    })
      .select("_id key value createdAt")
      .sort(filter === "random" ? {} : sortOption)
      .lean();

    // 9. Randomize using Fisher-Yates algorithm
    if (filter === "random") {

      for (let i = filteredData.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [filteredData[i], filteredData[j]] = [
          filteredData[j],
          filteredData[i]
        ];

      }

    }

    // 10. Decrypt secret values
    const decryptedData = filteredData.map((item) => {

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

    // 11. Return consistent response
    return NextResponse.json(
      {
        data: decryptedData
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
      "Error in filtering key-value:",
      error?.name,
      error?.code
    );

    return NextResponse.json(
      { message: "Unable to filter your secrets" },
      { status: 500 }
    );

  }
}