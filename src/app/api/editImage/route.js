import { dbConnect } from "@/lib/dbConnect";
import Image from "@/models/Image";
import Users from "@/models/Users";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import mongoose from "mongoose";

export async function PATCH(request) {
  try {

    // 1. Verify authenticated user
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Parse request body
    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const { _id, description } = body || {};

    // 3. Validate image ID
    if (
      typeof _id !== "string" ||
      !mongoose.isObjectIdOrHexString(_id)
    ) {
      return NextResponse.json(
        { message: "Invalid image ID" },
        { status: 400 }
      );
    }

    // 4. Validate description
    if (
      typeof description !== "string" ||
      !description.trim()
    ) {
      return NextResponse.json(
        { message: "Valid description is required" },
        { status: 400 }
      );
    }

    const trimmedDescription = description.trim();

    if (trimmedDescription.length > 1000) {
      return NextResponse.json(
        {
          message: "Description cannot exceed 1000 characters"
        },
        { status: 400 }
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

    // 7. Update image description with ownership verification
    const result = await Image.updateOne(
      {
        _id,
        userId: user._id
      },
      {
        $set: {
          description: trimmedDescription
        }
      },
      {
        runValidators: true
      }
    );

    // 8. Verify database acknowledgement
    if (!result.acknowledged) {
      return NextResponse.json(
        { message: "Unable to confirm image update" },
        { status: 500 }
      );
    }

    // 9. Verify matching image
    if (result.matchedCount === 0) {
      return NextResponse.json(
        { message: "Image not found" },
        { status: 404 }
      );
    }

    // 10. Return response
    return NextResponse.json(
      {
        message: result.modifiedCount === 0
          ? "No changes were required"
          : "Image updated successfully"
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
      "Error in updating image:",
      error?.name,
      error?.code
    );

    return NextResponse.json(
      { message: "Unable to update image description" },
      { status: 500 }
    );

  }
}