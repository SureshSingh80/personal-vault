import { dbConnect } from "@/lib/dbConnect";
import Pdf from "@/models/Pdf";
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

        const { _id, title } = body || {};


        // 3. Validate PDF ID
        if (
            typeof _id !== "string" ||
            !mongoose.isObjectIdOrHexString(_id)
        ) {
            return NextResponse.json(
                { message: "Invalid PDF ID" },
                { status: 400 }
            );
        }


        // 4. Validate title
        if (
            typeof title !== "string" ||
            !title.trim()
        ) {
            return NextResponse.json(
                { message: "Valid PDF title is required" },
                { status: 400 }
            );
        }

        const trimmedTitle = title.trim();

        if (trimmedTitle.length > 200) {
            return NextResponse.json(
                { message: "PDF title is too long" },
                { status: 400 }
            );
        }


        // 5. Connect to MongoDB
        await dbConnect();


        // 6. Find authenticated user's workspace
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


        // 7. Update PDF with ownership verification
        const pdf = await Pdf.updateOne(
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
        console.log("PDF update result:", pdf);


        // 8. Verify database acknowledgement
        if (!pdf.acknowledged) {
            return NextResponse.json(
                { message: "Unable to confirm PDF update" },
                { status: 500 }
            );
        }


        // 9. Check whether PDF exists and belongs to user
        if (pdf.matchedCount === 0) {
            return NextResponse.json(
                { message: "PDF not found" },
                { status: 404 }
            );
        }


        // 10. Return success response
        return NextResponse.json(
            {
                message: pdf.modifiedCount === 0
                    ? "No changes required"
                    : "Pdf updated successfully"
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
            "Error in editing PDF:",
            error?.name,
            error?.code
        );

        return NextResponse.json(
            { message: "Unable to update PDF" },
            { status: 500 }
        );
    }
}