import { dbConnect } from "@/lib/dbConnect";
import Users from "@/models/Users";
import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";

export async function POST() {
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

    // 3. Check if authenticated user already exists
    const existingUser = await Users.findOne({
      clerkId: userId,
    })
      .select("_id clerkId username email createdAt")
      .lean();

    if (existingUser) {
      console.log("Existing user found:", existingUser);
      return NextResponse.json(
        {
          message: "User already exists",
          user: existingUser,
        },
        { status: 200 }
      );
    }

    // 4. Fetch trusted user details from Clerk
    const clerkUser = await currentUser();

    if (!clerkUser || clerkUser.id !== userId) {
      return NextResponse.json(
        { message: "Unable to verify user" },
        { status: 401 }
      );
    }

    const email =
      clerkUser.primaryEmailAddress?.emailAddress;

    const username =
      clerkUser.fullName ||
      clerkUser.username ||
      email?.split("@")[0];

    // 5. Validate required profile information
    if (!username || !email) {
      return NextResponse.json(
        { message: "Required profile information is missing" },
        { status: 400 }
      );
    }

    // 6. Atomically find or create user
    const user = await Users.findOneAndUpdate(
      { clerkId: userId },
      {
        $setOnInsert: {
          clerkId: userId,
          username,
          email,
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    )
      .select("_id clerkId username email createdAt")
      .lean();

      console.log("User initialized:", user);

    // 7. Return required user information
    return NextResponse.json(
      {
        message: "User initialized successfully",
        user,
      },
      { status: 200 }
    );

  } catch (error) {

    if (error?.code === 11000) {
      return NextResponse.json(
        { message: "User account conflict. Please try again." },
        { status: 409 }
      );
    }

    console.error(
      "Error in creating or fetching user:",
      error?.name,
      error?.code
    );

    return NextResponse.json(
      {
        message: "Error in creating or fetching user",
      },
      { status: 500 }
    );
  }
}