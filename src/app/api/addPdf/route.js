import { dbConnect } from "@/lib/dbConnect";
import { NextResponse } from "next/server";
import CryptoJS from "crypto-js";
import Pdf from "@/models/Pdf";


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

        const pdf = await Pdf.create({userId, pdfUrl:encryptedUrl});
        console.log("Pdf= ",pdf);

        if(!pdf){
            return NextResponse.json({message:"Error in adding pdf in database"},{status:500});
        }
        

        return NextResponse.json({message:"Pdf Uploaded successfully"},{status:200});
    } catch (error) {
        console.log("Error in adding pdf : ",error);
        return NextResponse.json({message:"Internal Server Error"},{status:500});
    }
}