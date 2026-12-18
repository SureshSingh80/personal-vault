import { dbConnect } from "@/lib/dbConnect";
import KeyValue from "@/models/KeyValue";
import Users from "@/models/Users";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import CryptoJS from "crypto-js";
import axios from "axios";
import mongoose from "mongoose";

export async function PATCH(request) {
  try {

    // 1. Server-side authentication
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

    const {
      newKey,
      newValue,
      sheetSaveState,
      _id
    } = body || {};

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

    // 4. Validate key and value
    if (
      typeof newKey !== "string" ||
      typeof newValue !== "string" ||
      !newKey.trim() ||
      !newValue.trim()
    ) {
      return NextResponse.json(
        { message: "Valid key and value are required" },
        { status: 400 }
      );
    }

    // 5. Validate input length
    if (
      newKey.trim().length > 200 ||
      newValue.length > 10000
    ) {
      return NextResponse.json(
        { message: "Key or value exceeds allowed length" },
        { status: 400 }
      );
    }

    // 6. Validate sheetSaveState
    if (typeof sheetSaveState !== "boolean") {
      return NextResponse.json(
        { message: "SheetSaveState must be true or false" },
        { status: 400 }
      );
    }

    // 7. Verify encryption configuration
    const encryptionKey = process.env.ENCRYPTION_KEY;

    if (!encryptionKey) {
      console.error("Encryption configuration is missing");

      return NextResponse.json(
        { message: "Server configuration error" },
        { status: 500 }
      );
    }

    await dbConnect();

    // 8. Find authenticated MongoDB user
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

    // 9. Encrypt updated value
    const encryptedValue = CryptoJS.AES.encrypt(
      newValue,
      encryptionKey
    ).toString();

    if (!encryptedValue) {
      return NextResponse.json(
        { message: "Unable to encrypt secret" },
        { status: 500 }
      );
    }

    // 10. Update with ownership verification
    const keyValue = await KeyValue.findOneAndUpdate(
      {
        _id,
        userId: user._id
      },
      {
        $set: {
          key: newKey.trim(),
          value: encryptedValue
        }
      },
      {
        new: true,
        runValidators: true
      }
    )
      .select("_id key value createdAt")
      .lean();

    if (!keyValue) {
      return NextResponse.json(
        { message: "Secret not found" },
        { status: 404 }
      );
    }

    // 11. Optional Google Sheets synchronization
    let sheetSynced = null;

    if (sheetSaveState) {
      try {

        if (!process.env.N8N_WEBHOOK_URL) {
          throw new Error("Webhook configuration missing");
        }

        await axios.post(
          process.env.N8N_WEBHOOK_URL,
          {
            action: "edit",
            key: newKey.trim(),
            value: newValue,
            createdAt: new Date().toISOString()
          },
          {
            timeout: 5000
          }
        );

        sheetSynced = true;

      } catch (error) {

        sheetSynced = false;

        console.warn(
          "Google Sheets synchronization failed:",
          error?.code || "SYNC_FAILED"
        );

      }
    }

    // 12. Return response
    return NextResponse.json(
      {
        data: keyValue,
        sheetSynced,
        message: sheetSynced === false
          ? "Secret updated, but Google Sheets sync failed"
          : "Secret updated successfully"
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
      "Error in updating key-value:",
      error?.name,
      error?.code
    );

    return NextResponse.json(
      { message: "Unable to update your secret" },
      { status: 500 }
    );

  }
}