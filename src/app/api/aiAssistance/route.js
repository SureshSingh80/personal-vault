import { dbConnect } from "@/lib/dbConnect";
import KeyValue from "@/models/KeyValue";
import Users from "@/models/Users";
import { generateWithRetry } from "@/utils/ai-Tools/generateWithRetry";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import Fuse from "fuse.js";
import CryptoJS from "crypto-js";

export async function POST(request) {
  try {
    await dbConnect();

    const { userId } = await auth();
  

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          type: "UNAUTHORIZED",
          message: "Unauthorized",
        },
        { status: 401 }
      );
    }

    const { message } = await request.json();

    if (!message?.trim()) {
      return NextResponse.json(
        {
          success: false,
          type: "INVALID_REQUEST",
          message: "Message is required",
        },
        { status: 400 }
      );
    }

    // Get current application user
    const currentUser = await Users.findOne({
      clerkId: userId,
    }).select("_id");



    if (!currentUser) {
      return NextResponse.json(
        {
          success: false,
          type: "USER_NOT_FOUND",
          message: "User not found",
        },
        { status: 404 }
      );
    }

  

    // --------------------------------
    // Ask Gemini
    // --------------------------------

    const response = await generateWithRetry(message);

    const functionCall = response.functionCalls?.[0];

    console.log("functionCall =", functionCall);

    // --------------------------------
    // Gemini requested key lookup
    // --------------------------------

    if (functionCall?.name === "get_key_value") {
      const key = functionCall.args?.key?.trim();

      if (!key) {
        return NextResponse.json(
          {
            success: false,
            type: "INVALID_KEY",
            message: "Unable to identify the requested key.",
          },
          { status: 400 }
        );
      }

     let keyValue = await KeyValue.findOne({
        userId: currentUser._id,
        key: {
          $regex: `^${escapeRegex(key)}$`,
          $options: "i",
        },
      });

      if (!keyValue) {
        const allKeyValues = await KeyValue.find({
          userId: currentUser._id,
        }).select("key value");

        const fuse = new Fuse(allKeyValues, {
          keys: ["key"],
          threshold: 0.4,
          includeScore: true,
        });

        const results = fuse.search(key);

        if (results.length > 0) {
          keyValue = results[0].item;
        }
      }

      if (!keyValue) {
        return NextResponse.json(
          {
            success: true,
            found: false,
            type: "KEY_NOT_FOUND",
            message: `No matching key found for "${key}".`,
          },
          {
            status: 200,
          }
        );
      }

      return NextResponse.json(
        {
          success: true,
          found: true,
          type: "KEY_FOUND",
          message: "Key found",
          key: keyValue.key,
          response: CryptoJS.AES.decrypt(
            keyValue.value,
            process.env.ENCRYPTION_KEY
          ).toString(CryptoJS.enc.Utf8),
        },
        {
          status: 200,
        }
      );

    }

    // --------------------------------
    // No tool call
    // --------------------------------

    return NextResponse.json(
      {
        success: true,
        type: "AI_RESPONSE",
        response:
          response.text ||
          "I can only help you find key-value data saved in your vault.",
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Ask AI error:", error);

    // Rate limit / too many requests
    if (error?.status === 429) {
      return NextResponse.json(
        {
          success: false,
          type: "RATE_LIMIT",
          message:
            "AI is receiving too many requests right now. Please try again shortly.",
        },
        { status: 429 }
      );
    }

    // Gemini overloaded / unavailable
    if (error?.status === 503) {
      return NextResponse.json(
        {
          success: false,
          type: "AI_UNAVAILABLE",
          message:
            "AI service is currently experiencing high demand. Please try again shortly.",
        },
        { status: 503 }
      );
    }

    // Gateway / temporary upstream problem
    if (
      error?.status === 502 ||
      error?.status === 504
    ) {
      return NextResponse.json(
        {
          success: false,
          type: "AI_TEMPORARY_ERROR",
          message:
            "AI service is temporarily unavailable. Please try again.",
        },
        { status: 503 }
      );
    }

    // Network problem
    if (
      error?.cause?.code === "ECONNRESET" ||
      error?.cause?.code === "ETIMEDOUT" ||
      error?.cause?.code === "ENOTFOUND"
    ) {
      return NextResponse.json(
        {
          success: false,
          type: "NETWORK_ERROR",
          message:
            "Unable to connect to the AI service. Please try again.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        type: "INTERNAL_ERROR",
        message: "Something went wrong. Please try again.",
      },
      { status: 500 }
    );
  }
}


function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}