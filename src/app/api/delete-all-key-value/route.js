import { dbConnect } from "@/lib/dbConnect";
import KeyValue from "@/models/KeyValue";
import { NextResponse } from "next/server";

export async function DELETE(request){
    try {
        await dbConnect();
        const {userId} = await request.json();
        console.log("userId= ",userId);
        // Validate fields
        if (!userId) {
          return NextResponse.json({ message: "Missing required fields" }, { status: 404 });
        }

        const deletedKeyValue = await KeyValue.deleteMany({userId:userId});
        if(!deletedKeyValue)
             return NextResponse.json({message:"Error in deleting key value"},{status:500});

        console.log("deletedKeyValue= ",deletedKeyValue);
    
        return NextResponse.json({message:"Delete all key-value success"},{status:200});
    } catch (error) {
        console.log("Error in deleting all key value in API: ",error);
        return NextResponse.json({message:"Error in deleting all key value in API"},{status:500});
    }
}