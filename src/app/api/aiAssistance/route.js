import { dbConnect } from "@/lib/dbConnect";
import KeyValue from "@/models/KeyValue";
import Users from "@/models/Users";
import { generateWithRetry } from "@/utils/ai-Tools/generateWithRetry";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import Fuse from "fuse.js";
import CryptoJS from "crypto-js";
import Image from "@/models/Image";
import Pdf from "@/models/Pdf";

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
    // Gemini requested Images lookup
    // --------------------------------

    if (functionCall?.name === "get_image") {
      const query = functionCall.args?.name?.trim();
      console.log("query =", query);

      // 1. Validate search query
      if (!query) {
        return NextResponse.json(
          {
            success: false,
            type: "INVALID_QUERY",
            message: "Image search query is required",
          },
          { status: 400 }
        );
      }

      // 2. Get all images of current authenticated user
      const images = await Image.find({
        userId: currentUser._id,
      }).select("_id description imageUrl");

      // 3. No images saved
      if (images.length === 0) {
        return NextResponse.json(
          {
            success: true,
            found: false,
            type: "IMAGE_NOT_FOUND",
            message: "You don't have any saved images.",
          },
          { status: 200 }
        );
      }

      // 4. Fuzzy search using description
      const fuse = new Fuse(images, {
        keys: ["description"],
        threshold: 0.4,
        includeScore: true,
      });

      const results = fuse.search(query);

      // 5. No matching image
      if (results.length === 0) {
        return NextResponse.json(
          {
            success: true,
            found: false,
            type: "IMAGE_NOT_FOUND",
            message: `No matching image found for "${query}".`,
          },
          { status: 200 }
        );
      }

      // 6. Get best matched image
      const matchedImage = results[0].item;

      // 7. Decrypt image URL
      const decryptedImageUrl = CryptoJS.AES.decrypt(
        matchedImage.imageUrl,
        process.env.ENCRYPTION_KEY
      ).toString(CryptoJS.enc.Utf8);

      // 8. Check decryption
      if (!decryptedImageUrl) {
        return NextResponse.json(
          {
            success: false,
            type: "DECRYPTION_FAILED",
            message: "Unable to decrypt image URL.",
          },
          { status: 500 }
        );
      }

      console.log("decryptedImageUrl =", decryptedImageUrl);

      // 9. Return image
      return NextResponse.json(
        {
          success: true,
          found: true,
          type: "IMAGE_FOUND",
          message: "Image found",
          image: {
            id: matchedImage._id,
            description: matchedImage.description,
            imageUrl: decryptedImageUrl,
          },
        },
        { status: 200 }
      );
    }

    // --------------------------------
    // Gemini requested PDF lookup
    // --------------------------------

    if (functionCall?.name === "get_pdf") {
        const query = functionCall.args?.name?.trim();      

        // 1. Validate query
        if (!query) {
          return NextResponse.json(
            {
              success: false,
              type: "INVALID_QUERY",
              message: "PDF search query is required",
            },
            { status: 400 }
          );
        }

        // 2. Get all PDFs of currently authenticated user
        const pdfs = await Pdf.find({
          userId: currentUser._id,
        }).select("_id title pdfUrl");


        // 3. User has no saved PDFs
        if (pdfs.length === 0) {
          return NextResponse.json(
            {
              success: true,
              found: false,
              type: "PDF_NOT_FOUND",
              message: "You don't have any saved PDFs.",
            },
            { status: 200 }
          );
        }

        // 4. Fuzzy search on PDF title
        const fuse = new Fuse(pdfs, {
          keys: ["title"],
          threshold: 0.4,
          includeScore: true,
        });

        const results = fuse.search(query);

  

        // 5. No matching PDF
        if (results.length === 0) {
          return NextResponse.json(
            {
              success: true,
              found: false,
              type: "PDF_NOT_FOUND",
              message: `No matching PDF found for "${query}".`,
            },
            { status: 200 }
          );
        }

        // 6. Best matched PDF
        const matchedPdf = results[0].item;

        // 7. Decrypt PDF URL
        const decryptedPdfUrl = CryptoJS.AES.decrypt(
          matchedPdf.pdfUrl,
          process.env.ENCRYPTION_KEY
        ).toString(CryptoJS.enc.Utf8);

        // 8. Validate decrypted URL
        if (!decryptedPdfUrl) {
          return NextResponse.json(
            {
              success: false,
              type: "DECRYPTION_FAILED",
              message: "Unable to decrypt PDF URL.",
            },
            { status: 500 }
          );
        }

        // 9. Return PDF
        return NextResponse.json(
          {
            success: true,
            found: true,
            type: "PDF_FOUND",
            message: "PDF found",

            pdf: {
              id: matchedPdf._id,
              title: matchedPdf.title,
              pdfUrl: decryptedPdfUrl,
            },
          },
          { status: 200 }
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
          "I can only help you find images , pdfs and key-value data saved in your vault.",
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