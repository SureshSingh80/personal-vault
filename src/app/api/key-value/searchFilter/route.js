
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

    // 2. Extract search and filter parameters
    const { searchParams } = new URL(request.url);

    const searchItem = searchParams.get("searchItem") ?? "";
    const filterData = searchParams.get("filterData") ?? "";

    // 3. Validate search input
    if (searchItem.length > 200) {
      return NextResponse.json(
        { message: "Search input exceeds allowed length" },
        { status: 400 }
      );
    }

    const trimmedSearchItem = searchItem.trim();

    // 4. Validate allowed filters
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

    // 5. Verify encryption configuration
    const encryptionKey = process.env.ENCRYPTION_KEY;

    if (!encryptionKey) {
      console.error("Encryption configuration is missing");

      return NextResponse.json(
        { message: "Server configuration error" },
        { status: 500 }
      );
    }

    // 6. Connect to database
    await dbConnect();

    // 7. Retrieve authenticated MongoDB user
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

    if (trimmedSearchItem) {
      query.key = {
        $regex: escapeRegex(trimmedSearchItem),
        $options: "i"
      };
    }

    // 9. Fetch searched and filtered secrets
    let searchedAndFilteredData;

    if (filterData === "random") {
      searchedAndFilteredData = await KeyValue.aggregate([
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
            key: 1,
            value: 1,
            createdAt: 1
          }
        }
      ]);

    } else {
      const sortOption =
        filterData === "oldest"
          ? { createdAt: 1 }
          : { createdAt: -1 };

      searchedAndFilteredData = await KeyValue.find(query)
        .select("_id key value createdAt")
        .sort(sortOption)
        .lean();
    }

    // 10. Decrypt secret values
    const decryptedData = searchedAndFilteredData.map((item) => {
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
      "Error fetching searched and filtered key-value data:",
      error?.name,
      error?.code
    );

    return NextResponse.json(
      { message: "Unable to fetch your secrets" },
      { status: 500 }
    );
  }
}
