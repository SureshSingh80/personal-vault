
import mongoose from "mongoose";
import Video from "@/models/Video";
import Users from "@/models/Users";
import { dbConnect } from "@/lib/dbConnect";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";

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

        // 3. Extract fields
        const { title, _id } = body || {};

        // 4. Validate video ID
        if (
            typeof _id !== "string" ||
            !mongoose.isObjectIdOrHexString(_id)
        ) {
            return NextResponse.json(
                { message: "Invalid video ID" },
                { status: 400 }
            );
        }

        // 5. Validate title
        if (
            typeof title !== "string" ||
            !title.trim()
        ) {
            return NextResponse.json(
                { message: "Valid video title is required" },
                { status: 400 }
            );
        }

        // 6. Trim and validate title length
        const trimmedTitle = title.trim();

        if (trimmedTitle.length > 200) {
            return NextResponse.json(
                { message: "Title cannot exceed 200 characters" },
                { status: 400 }
            );
        }

        // 7. Connect to database
        await dbConnect();

        // 8. Retrieve authenticated MongoDB user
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

        // 9. Update video title with ownership verification
        const result = await Video.updateOne(
            {
                _id,
                userId: user._id
            },
            {
                $set: {
                    title: trimmedTitle
                }
            },
            {
                runValidators: true
            }
        );

        // 10. Verify database acknowledgement
        if (!result.acknowledged) {
            return NextResponse.json(
                { message: "Unable to confirm video update" },
                { status: 500 }
            );
        }

        // 11. Verify matching video
        if (result.matchedCount === 0) {
            return NextResponse.json(
                { message: "Video not found" },
                { status: 404 }
            );
        }

        // 12. Return response
        return NextResponse.json(
            {
                message:
                    result.modifiedCount === 0
                        ? "No changes were required"
                        : "Video title updated successfully"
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
            "Error in updating video:",
            error?.name,
            error?.code
        );

        return NextResponse.json(
            { message: "Unable to update video title" },
            { status: 500 }
        );
    }
}
