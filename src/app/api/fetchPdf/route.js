import { dbConnect } from "@/lib/dbConnect";

import { NextResponse } from "next/server";
import CryptoJS from "crypto-js";
import Pdf from "@/models/Pdf";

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

        const pdf = await Pdf.find({userId});
        // console.log("pdf= ",pdf);
        if(pdf && pdf.length > 0){
            pdf.forEach(item => {
                const bytes = CryptoJS.AES.decrypt(item.pdfUrl, process.env.ENCRYPTION_KEY);
                item.pdfUrl = bytes.toString(CryptoJS.enc.Utf8);
            })
            return NextResponse.json({data:pdf},{status:200});
        }
        return NextResponse.json({message:"No pdf found"},{status:200});
    } catch (error) {
        console.log("Error in fetching pdf in API: ",error);
        return NextResponse.json({message:"Error in fetching pdf in API"},{status:500});
    }
}