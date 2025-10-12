import { dbConnect } from "@/lib/dbConnect";
import Users from "@/models/Users";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request) {
  try {
    await dbConnect();
    const { clerkId, username, email } = await request.json();

    if (!clerkId || !username || !email) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // check if already exist user
    const existingUser = await Users.findOne({
      $or: [{ clerkId }, { email }],
    });

    if (existingUser) {
      // console.log("User already exists");
      return NextResponse.json(
        {
          message: "user already exist",
          user: existingUser,
        },
        { status: 200 }
      );
    }
    // user not found , creating new users
    const newUser = await Users.create({
      clerkId,
      username,
      email,
    });

    return NextResponse.json(
      {
        message: "User created succesfully",
        user: newUser,
      },
      { status: 200 }
    );

    
  } catch (error) {
    console.log("Error in creating user: ", error);
    return NextResponse.json({ message: "Error in creating or fetching user" }, { status: 500 });
  }
}
