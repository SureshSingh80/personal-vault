import { dbConnect } from "@/lib/dbConnect";
import Image from "@/models/Image";
import { NextResponse } from "next/server";
import CryptoJS from "crypto-js";

export async function GET(request){
    try {
         await dbConnect();
         const {searchParams} = new URL(request.url);
         const userCredentials = JSON.parse(searchParams.get('userCredentials'));
         const searchItem = searchParams.get('searchItem');

         console.log("Searched item= ",searchItem);

         if(!userCredentials?._id) 
            return NextResponse.json({message:"Missing required fields"},{status:400});

         const trimedSearchItem = searchItem.trim();
         const searchedImage = await Image.find({userId:userCredentials._id,description:{$regex:trimedSearchItem,$options:"i"}});
         

         if(searchedImage && searchedImage.length > 0){
            // console.log("searched images= ",searchedImage);
                     searchedImage.forEach(item => {
                         const bytes = CryptoJS.AES.decrypt(item.imageUrl, process.env.ENCRYPTION_KEY);
                         item.imageUrl = bytes.toString(CryptoJS.enc.Utf8);
                     })
                     return NextResponse.json({data:searchedImage},{status:200});
                 }

          
         return NextResponse.json({message:"No image found"},{status:200});
    } catch (error) {
        console.log("failed to search images");
        return NextResponse.json({message:"failed to search images"},{status:500});
    }
}