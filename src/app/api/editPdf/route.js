import { dbConnect } from "@/lib/dbConnect";

import Pdf from "@/models/Pdf";
import { NextResponse } from "next/server";

export async function PUT(request){
    try {
        await dbConnect();
        const {userId,_id,title} = await request.json();
        // console.log("userId= ",userId," _id= ",_id," description= ",description);

        // validation
        if(!userId || !_id || !title){
            return NextResponse.json({message:"userId , _id and title is required"},{status:400});
        }

        const pdf = await Pdf.findOneAndUpdate({userId,_id},{$set:{title}},{new:true});
        console.log("pdf= ",pdf);
        if(!pdf){
            return NextResponse.json({message:"Failed to update pdf in database"},{status:404});
        }
        return NextResponse.json({message:"Pdf updated successfully"},{status:200});
    } catch (error) {
        console.log("Error in editing pdf in API: ",error);
        return NextResponse.json({message:"Error in editing pdf in API"},{status:500});
    }
}