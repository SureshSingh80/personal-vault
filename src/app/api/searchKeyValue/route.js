import { dbConnect } from "@/lib/dbConnect";
import KeyValue from "@/models/KeyValue";
import { NextResponse } from "next/server";
import CryptoJS from "crypto-js";

export async function GET(request){
    try {
        await dbConnect();
        const  {searchParams}  = new URL(request.url);
        const userCredentials = JSON.parse(searchParams.get('userCredentials'));
        const searchItem = searchParams.get('searchItem');
        // console.log("userCredentials= ",userCredentials," searchItem= ",searchItem);

        if(!userCredentials?._id) 
            return NextResponse.json({message:"Missing required fields"},{status:400});

        const trimedSearchItem = searchItem.trim();

        const searchedItem = await KeyValue.find({userId:userCredentials._id,key:{$regex:trimedSearchItem,$options:"i"}});
        if(searchedItem && searchedItem.length > 0){
              // decrypt all value fields
                searchedItem.forEach(item => {
                    const bytes = CryptoJS.AES.decrypt(item.value, process.env.ENCRYPTION_KEY);
                    item.value = bytes.toString(CryptoJS.enc.Utf8);
                });

                 // console.log("searchedItem= ",searchedItem);
                  return NextResponse.json({searchedItem},{status:200});

           }
            return NextResponse.json({message:"No Key found"},{status:200});

       
    } catch (error) {
        console.log("Error in searching key value in API: ",error);
        return NextResponse.json({message:"Error in searching key value in API"},{status:500});
    }
}