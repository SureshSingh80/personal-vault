import { dbConnect } from "@/lib/dbConnect";
import KeyValue from "@/models/KeyValue";
import Users from "@/models/Users";
import Image from "@/models/Image";
import Pdf from "@/models/Pdf";

import { generateWithRetry } from "@/utils/ai-Tools/generateWithRetry";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import Fuse from "fuse.js";
import CryptoJS from "crypto-js";


// Consistent JSON response
function json(data, status = 200) {

    return NextResponse.json(data, {
        status,
        headers: {
            "Cache-Control": "private, no-store"
        }
    });
}


// Escape regex special characters
function escapeRegex(value) {

    return value.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
    );
}


// Validate AI-generated arguments
function validateQuery(value) {

    if (
        typeof value !== "string" ||
        !value.trim() ||
        value.length > 200
    ) {
        return null;
    }

    return value.trim();
}


// Decrypt stored data
function decryptValue(encryptedValue, encryptionKey) {

    try {

        return CryptoJS.AES.decrypt(
            encryptedValue,
            encryptionKey
        ).toString(CryptoJS.enc.Utf8) || null;

    } catch {

        return null;
    }
}


// Reusable fuzzy search function
async function findFuzzyMatch({
    Model,
    userId,
    searchField,
    resultField,
    query
}) {

    // Fetch only searchable metadata
    const records = await Model.find({
        userId
    })
        .select(`_id ${searchField}`)
        .lean();

    if (records.length === 0) {
        return null;
    }

    const fuse = new Fuse(records, {
        keys: [searchField],
        threshold: 0.4
    });

    const results = fuse.search(query, {
        limit: 1
    });

    if (results.length === 0) {
        return null;
    }

    // Fetch only the matched record
    return Model.findOne({
        _id: results[0].item._id,
        userId
    })
        .select(`_id ${searchField} ${resultField}`)
        .lean();
}


export async function POST(request) {

    try {

        // 1. Verify authenticated user
        const { userId } = await auth();

        if (!userId) {
            return json({
                success: false,
                type: "UNAUTHORIZED",
                message: "Unauthorized"
            }, 401);
        }


        // 2. Parse request body
        let body;

        try {

            body = await request.json();

        } catch {

            return json({
                success: false,
                type: "INVALID_REQUEST",
                message: "Invalid JSON body"
            }, 400);
        }

        const { message } = body || {};


        // 3. Validate message
        if (
            typeof message !== "string" ||
            !message.trim()
        ) {
            return json({
                success: false,
                type: "INVALID_REQUEST",
                message: "Message is required"
            }, 400);
        }

        const trimmedMessage = message.trim();

        if (trimmedMessage.length > 2000) {
            return json({
                success: false,
                type: "INVALID_REQUEST",
                message: "Message is too long"
            }, 400);
        }


        // 4. Validate encryption key
        const encryptionKey = process.env.ENCRYPTION_KEY;

        if (!encryptionKey) {
            return json({
                success: false,
                type: "INTERNAL_ERROR",
                message: "Server configuration error"
            }, 500);
        }


        // 5. Connect to MongoDB
        await dbConnect();


        // 6. Find authenticated application user
        const currentUser = await Users.findOne({
            clerkId: userId
        })
            .select("_id")
            .lean();

        if (!currentUser) {
            return json({
                success: false,
                type: "USER_NOT_FOUND",
                message: "User not found"
            }, 404);
        }


        // Application-level rate limiting
        // should be implemented here.


        // 7. Ask Gemini
        const response = await generateWithRetry(
            trimmedMessage
        );

        const functionCalls = response.functionCalls || [];

        // Current application supports one tool per request
        if (functionCalls.length > 1) {
            return json({
                success: false,
                type: "INVALID_REQUEST",
                message: "Please request one item at a time."
            }, 400);
        }

        const functionCall = functionCalls[0];


        // ==========================================
        // KEY-VALUE LOOKUP
        // ==========================================

        if (functionCall?.name === "get_key_value") {

            const key = validateQuery(
                functionCall.args?.key
            );

            if (!key) {
                return json({
                    success: false,
                    type: "INVALID_KEY",
                    message: "Unable to identify the requested key."
                }, 400);
            }


            // Exact case-insensitive matching
            let keyValue = await KeyValue.findOne({
                userId: currentUser._id,
                key: {
                    $regex: `^${escapeRegex(key)}$`,
                    $options: "i"
                }
            })
                .select("_id key value")
                .lean();


            // Fuzzy matching fallback
            if (!keyValue) {

                keyValue = await findFuzzyMatch({
                    Model: KeyValue,
                    userId: currentUser._id,
                    searchField: "key",
                    resultField: "value",
                    query: key
                });
            }


            if (!keyValue) {
                return json({
                    success: true,
                    found: false,
                    type: "KEY_NOT_FOUND",
                    message: `No matching key found for "${key}".`
                });
            }


            const decryptedValue = decryptValue(
                keyValue.value,
                encryptionKey
            );

            if (!decryptedValue) {
                return json({
                    success: false,
                    type: "DECRYPTION_FAILED",
                    message: "Unable to decrypt the requested value."
                }, 500);
            }


            return json({
                success: true,
                found: true,
                type: "KEY_FOUND",
                message: "Key found",
                key: keyValue.key,
                response: decryptedValue
            });
        }


        // ==========================================
        // IMAGE LOOKUP
        // ==========================================

        if (functionCall?.name === "get_image") {

            const query = validateQuery(
                functionCall.args?.name
            );

            if (!query) {
                return json({
                    success: false,
                    type: "INVALID_QUERY",
                    message: "Image search query is required"
                }, 400);
            }


            const matchedImage = await findFuzzyMatch({
                Model: Image,
                userId: currentUser._id,
                searchField: "description",
                resultField: "imageUrl",
                query
            });


            if (!matchedImage) {
                return json({
                    success: true,
                    found: false,
                    type: "IMAGE_NOT_FOUND",
                    message: `No matching image found for "${query}".`
                });
            }


            const decryptedImageUrl = decryptValue(
                matchedImage.imageUrl,
                encryptionKey
            );

            if (!decryptedImageUrl) {
                return json({
                    success: false,
                    type: "DECRYPTION_FAILED",
                    message: "Unable to decrypt image URL."
                }, 500);
            }


            return json({
                success: true,
                found: true,
                type: "IMAGE_FOUND",
                message: "Image found",
                image: {
                    id: matchedImage._id,
                    description: matchedImage.description,
                    imageUrl: decryptedImageUrl
                }
            });
        }


        // ==========================================
        // PDF LOOKUP
        // ==========================================

        if (functionCall?.name === "get_pdf") {

            const query = validateQuery(
                functionCall.args?.name
            );

            if (!query) {
                return json({
                    success: false,
                    type: "INVALID_QUERY",
                    message: "PDF search query is required"
                }, 400);
            }


            const matchedPdf = await findFuzzyMatch({
                Model: Pdf,
                userId: currentUser._id,
                searchField: "title",
                resultField: "pdfUrl",
                query
            });


            if (!matchedPdf) {
                return json({
                    success: true,
                    found: false,
                    type: "PDF_NOT_FOUND",
                    message: `No matching PDF found for "${query}".`
                });
            }


            const decryptedPdfUrl = decryptValue(
                matchedPdf.pdfUrl,
                encryptionKey
            );

            if (!decryptedPdfUrl) {
                return json({
                    success: false,
                    type: "DECRYPTION_FAILED",
                    message: "Unable to decrypt PDF URL."
                }, 500);
            }


            return json({
                success: true,
                found: true,
                type: "PDF_FOUND",
                message: "PDF found",
                pdf: {
                    id: matchedPdf._id,
                    title: matchedPdf.title,
                    pdfUrl: decryptedPdfUrl
                }
            });
        }


        // ==========================================
        // UNSUPPORTED TOOL
        // ==========================================

        if (functionCall) {

            return json({
                success: false,
                type: "INVALID_REQUEST",
                message: "Unsupported AI operation"
            }, 400);
        }


        // ==========================================
        // NORMAL AI RESPONSE
        // ==========================================

        return json({
            success: true,
            type: "AI_RESPONSE",
            response:
                response.text ||
                "I can only help you find images, PDFs and key-value data saved in your vault."
        });


    } catch (error) {

        console.error(
            "Ask AI error:",
            error?.name,
            error?.status,
            error?.code
        );


        // Gemini rate limit
        if (error?.status === 429) {
            return json({
                success: false,
                type: "RATE_LIMIT",
                message:
                    "AI is receiving too many requests right now. Please try again shortly."
            }, 429);
        }


        // Gemini unavailable
        if (error?.status === 503) {
            return json({
                success: false,
                type: "AI_UNAVAILABLE",
                message:
                    "AI service is currently experiencing high demand. Please try again shortly."
            }, 503);
        }


        // Temporary upstream errors
        if (
            error?.status === 502 ||
            error?.status === 504
        ) {
            return json({
                success: false,
                type: "AI_TEMPORARY_ERROR",
                message:
                    "AI service is temporarily unavailable. Please try again."
            }, 503);
        }


        // Network errors
        if (
            ["ECONNRESET", "ETIMEDOUT", "ENOTFOUND"]
                .includes(error?.cause?.code)
        ) {
            return json({
                success: false,
                type: "NETWORK_ERROR",
                message:
                    "Unable to connect to the AI service. Please try again."
            }, 503);
        }


        return json({
            success: false,
            type: "INTERNAL_ERROR",
            message: "Something went wrong. Please try again."
        }, 500);
    }
}