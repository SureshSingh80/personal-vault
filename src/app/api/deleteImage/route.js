import cloudinary from "@/lib/cloudinary";
import { dbConnect } from "@/lib/dbConnect";
import Image from "@/models/Image";

import { NextResponse } from "next/server";

export async function DELETE(request){

    
     try {
         await dbConnect();
         const {userId,_id,publicId} = await request.json();
         console.log("id= ",_id," publicId= ",publicId);

         // validation
         if(!_id || !publicId || !userId){
             return NextResponse.json({message:"userId , _id and publicId is required"},{status:400});
         }

         

         // delete from cloudinary
         const result = await cloudinary.uploader.destroy(publicId, {invalidate: true, resource_type: "image"});
         console.log("cloudinary result= ",result);

         if(result.result!=='ok')
             return NextResponse.json({message:"Error in deleting image in cloudinary"},{status:500});
         
         // delete from database
         const image = await Image.findOneAndDelete({userId,_id});
         console.log("image delete from database",image);

         if(!image){
             return NextResponse.json({message:"Failed to  delete in database"},{status:404});
         }

        

         return NextResponse.json({message:"Image deleted successfully"},{status:200});
     } catch (error) {
        console.log("Error in deleting image in API: ",error);
        return NextResponse.json({message:"Error in deleting image in API"},{status:500});
     }
}