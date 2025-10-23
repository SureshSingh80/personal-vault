import { dbConnect } from "@/lib/dbConnect";
import { NextResponse } from "next/server";
import CryptoJS from "crypto-js";
import Image from "@/models/Image";

export async function POST(request){
    try {
        await dbConnect();
        const {url,userId} = await request.json();
        console.log("url= ",url," userId= ",userId);

        //validation
        if(!url){
            return NextResponse.json({message:"url is required"},{status:400});
        }
        if(!userId){
            return NextResponse.json({message:"userId is required"},{status:400});
        }
        

        const encryptedUrl = CryptoJS.AES.encrypt(url, process.env.ENCRYPTION_KEY).toString();
        console.log("encryptedUrl= ",encryptedUrl);

        if(!encryptedUrl){
            return NextResponse.json({message:"Error in encrypting url"},{status:500});
        }

        const image = await Image.create({userId, imageUrl:encryptedUrl});
        console.log("Image= ",image);

        if(!image){
            return NextResponse.json({message:"Error in adding image in database"},{status:500});
        }
        

        return NextResponse.json({message:"Image Uploaded successfully"},{status:200});
    } catch (error) {
        console.log("Error in adding image : ",error);
        return NextResponse.json({message:"Internal Server Error"},{status:500});
    }
}