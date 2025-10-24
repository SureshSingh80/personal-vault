import { dbConnect } from "@/lib/dbConnect";
import Image from "@/models/Image";
import { NextResponse } from "next/server";
import CryptoJS from "crypto-js";

export async function GET(request){
    try {
        await dbConnect();
        const {searchParams} = new URL(request.url);
        const userId = searchParams.get('userId');
        // console.log("userId= ",userId);
        // validation
        if(!userId){
            return NextResponse.json({message:"userId is required"},{status:400});
        }

        const image = await Image.find({userId});
        // console.log("image= ",image);
        if(image && image.length > 0){
            image.forEach(item => {
                const bytes = CryptoJS.AES.decrypt(item.imageUrl, process.env.ENCRYPTION_KEY);
                item.imageUrl = bytes.toString(CryptoJS.enc.Utf8);
            })
            return NextResponse.json({data:image},{status:200});
        }
        return NextResponse.json({message:"No image found"},{status:200});
    } catch (error) {
        console.log("Error in fetching image in API: ",error);
        return NextResponse.json({message:"Error in fetching image in API"},{status:500});
    }
}