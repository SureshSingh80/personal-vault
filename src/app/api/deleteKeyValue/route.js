import { dbConnect } from "@/lib/dbConnect";
import KeyValue from "@/models/KeyValue";
import Users from "@/models/Users";
import axios from "axios";
import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";

export async function DELETE(request) {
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

    const { _id, sheetDeleteState } = body || {};

    // 3. Validate secret ID
    if (
      typeof _id !== "string" ||
      !mongoose.isObjectIdOrHexString(_id)
    ) {
      return NextResponse.json(
        { message: "Invalid secret ID" },
        { status: 400 }
      );
    }

    // 4. Validate sheetDeleteState
    if (typeof sheetDeleteState !== "boolean") {
      return NextResponse.json(
        { message: "sheetDeleteState must be true or false" },
        { status: 400 }
      );
    }

    // 5. Connect to database
    await dbConnect();

    // 6. Find authenticated MongoDB user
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

    // 7. Delete secret with ownership verification
    const keyValue = await KeyValue.findOneAndDelete({
      _id,
      userId: user._id
    })
      .select("_id key")
      .lean();

    if (!keyValue) {
      return NextResponse.json(
        { message: "Secret not found" },
        { status: 404 }
      );
    }

    // 8. Optional Google Sheets synchronization
    let sheetSynced = null;

    if (sheetDeleteState) {
      try {

        if (!process.env.N8N_WEBHOOK_URL) {
          throw new Error("Webhook configuration missing");
        }

        await axios.post(
          process.env.N8N_WEBHOOK_URL,
          {
            action: "delete",
            key: keyValue.key
          },
          {
            timeout: 5000
          }
        );

        sheetSynced = true;

      } catch (error) {

        sheetSynced = false;

        console.warn(
          "Google Sheets deletion failed:",
          error?.code || "SYNC_FAILED"
        );

      }
    }

    // 9. Return response
    return NextResponse.json(
      {
        data: keyValue,
        sheetSynced,
        message: sheetSynced === false
          ? "Secret deleted, but Google Sheets sync failed"
          : "Secret deleted successfully"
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
      "Error in deleting key-value:",
      error?.name,
      error?.code
    );

    return NextResponse.json(
      { message: "Unable to delete your secret" },
      { status: 500 }
    );

  }
}