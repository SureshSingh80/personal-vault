import { dbConnect } from "@/lib/dbConnect";
import Image from "@/models/Image";
import { NextResponse } from "next/server";

export async function PUT(request){
    try {
        await dbConnect();
        const {userId,_id,description} = await request.json();
        // console.log("userId= ",userId," _id= ",_id," description= ",description);

        // validation
        if(!userId || !_id || !description){
            return NextResponse.json({message:"userId , _id and description is required"},{status:400});
        }

        const image = await Image.findOneAndUpdate({userId,_id},{$set:{description}},{new:true});
        console.log("image= ",image);
        if(!image){
            return NextResponse.json({message:"Failed to update image"},{status:404});
        }
        return NextResponse.json({message:"Image updated successfully"},{status:200});
    } catch (error) {
        console.log("Error in editing image in API: ",error);
        return NextResponse.json({message:"Error in editing image in API"},{status:500});
    }
}