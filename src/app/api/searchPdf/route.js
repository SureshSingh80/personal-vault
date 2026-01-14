import { dbConnect } from "@/lib/dbConnect";

import { NextResponse } from "next/server";
import CryptoJS from "crypto-js";
import Pdf from "@/models/Pdf";

export async function GET(request){
    try {
         await dbConnect();
         const {searchParams} = new URL(request.url);
         const userCredentials = JSON.parse(searchParams.get('userCredentials'));
         const searchItem = searchParams.get('searchItem');

         if(!userCredentials?._id) 
            return NextResponse.json({message:"Missing required fields"},{status:400});

         const trimedSearchItem = searchItem.trim();
         const searchedPdf = await Pdf.find({userId:userCredentials._id,title:{$regex:trimedSearchItem,$options:"i"}});
        //  console.log("searched pdf=",searchedPdf);

         if(searchedPdf && searchedPdf.length > 0){
            // console.log("searched Pdfs= ",searchedPdf);
                     searchedPdf.forEach(item => {
                         const bytes = CryptoJS.AES.decrypt(item.pdfUrl, process.env.ENCRYPTION_KEY);
                         item.pdfUrl = bytes.toString(CryptoJS.enc.Utf8);
                     })
                     return NextResponse.json({data:searchedPdf},{status:200});
                 }

          
         return NextResponse.json({message:"No Pdf found"},{status:200});
    } catch (error) {
        console.log("failed to search Pdf");
        return NextResponse.json({message:"failed to search Pdf"},{status:500});
    }
}