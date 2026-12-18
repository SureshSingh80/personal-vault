import { dbConnect } from "@/lib/dbConnect";
import KeyValue from "@/models/KeyValue";
import Users from "@/models/Users";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";

export async function DELETE() {
  try {

    // 1. Verify authenticated user
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Connect to database
    await dbConnect();

    // 3. Find authenticated MongoDB user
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

    // 4. Delete only authenticated user's secrets
    const result = await KeyValue.deleteMany({
      userId: user._id
    });

    // 5. Verify database acknowledgement
    if (!result.acknowledged) {
      return NextResponse.json(
        { message: "Unable to confirm deletion" },
        { status: 500 }
      );
    }

    // 6. Return deletion result
    return NextResponse.json(
      {
        message: result.deletedCount === 0
          ? "No secrets found to delete"
          : "All secrets deleted successfully",

        deletedCount: result.deletedCount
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
      "Error in deleting all secrets:",
      error?.name,
      error?.code
    );

    return NextResponse.json(
      { message: "Unable to delete all secrets" },
      { status: 500 }
    );

  }
}