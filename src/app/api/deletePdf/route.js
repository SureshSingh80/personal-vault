import cloudinary from "@/lib/cloudinary";
import { dbConnect } from "@/lib/dbConnect";
import Pdf from "@/models/Pdf";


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
         let result = await cloudinary.uploader.destroy(publicId, {invalidate: true, resource_type: "image"});
         console.log("cloudinary result= ",result);

       

         if(result.result!=='ok')
             return NextResponse.json({message:"Error in deleting pdf in cloudinary"},{status:500});

         // delete from database
         const pdf = await Pdf.findOneAndDelete({userId,_id});
         console.log("pdf delete from database",pdf);

         if(!pdf){
             return NextResponse.json({message:"Failed to  delete in database"},{status:404});
         }

        

         return NextResponse.json({message:"Pdf deleted successfully"},{status:200});
     } catch (error) {
        console.log("Error in deleting pdf in API: ",error);
        return NextResponse.json({message:"Error in deleting pdf in API"},{status:500});
     }
}