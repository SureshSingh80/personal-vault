import { dbConnect } from "@/lib/dbConnect";
import KeyValue from "@/models/KeyValue";
import Users from "@/models/Users";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import CryptoJS from "crypto-js";
import axios from "axios";

export async function POST(request) {
  try {

    // 1. Verify authenticated user
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Parse request body safely
    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const { key, value, sheetSaveState } = body || {};

    // 3. Validate input types and required fields
    if (
      typeof key !== "string" ||
      typeof value !== "string" ||
      !key.trim() ||
      !value.trim()
    ) {
      return NextResponse.json(
        { message: "Valid key and value are required" },
        { status: 400 }
      );
    }

    // 4. Validate input length
    if (key.trim().length > 200 || value.length > 10000) {
      return NextResponse.json(
        { message: "Key or value exceeds allowed length" },
        { status: 400 }
      );
    }

    // 5. Validate Google Sheets preference
    if (typeof sheetSaveState !== "boolean") {
      return NextResponse.json(
        { message: "SheetSaveState must be true or false" },
        { status: 400 }
      );
    }

    // 6. Verify encryption configuration
    const encryptionKey = process.env.ENCRYPTION_KEY;

    if (!encryptionKey) {
      console.error("Encryption configuration is missing");

      return NextResponse.json(
        { message: "Server configuration error" },
        { status: 500 }
      );
    }

    // 7. Connect to MongoDB
    await dbConnect();

    // 8. Fetch authenticated MongoDB user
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

    // 9. Encrypt secret value
    const encryptedValue = CryptoJS.AES.encrypt(
      value,
      encryptionKey
    ).toString();

    if (!encryptedValue) {
      return NextResponse.json(
        { message: "Unable to encrypt secret" },
        { status: 500 }
      );
    }

    // 10. Save secret using verified MongoDB user ID
    const keyValue = await KeyValue.create({
      userId: user._id,
      key: key.trim(),
      value: encryptedValue,
    });

    // 11. Optional Google Sheets integration
    let sheetSynced = null;

    if (sheetSaveState) {

      try {

        if (!process.env.N8N_WEBHOOK_URL) {
          throw new Error("Webhook configuration missing");
        }

        await axios.post(
          process.env.N8N_WEBHOOK_URL,
          {
            action: "add",
            key: key.trim(),
            value,
            createdAt: new Date().toISOString(),
          },
          {
            timeout: 5000,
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

    // 12. Return successful response
    return NextResponse.json(
      {
        data: [keyValue],
        sheetSynced,
        message:
          sheetSynced === false
            ? "Secret saved, but Google Sheets sync failed"
            : "Secret saved successfully",
      },
      { status: 200 }
    );

  } catch (error) {

    console.error(
      "Error in adding key value:",
      error?.name,
      error?.code
    );

    return NextResponse.json(
      { message: "Error in adding key value" },
      { status: 500 }
    );

  }
}