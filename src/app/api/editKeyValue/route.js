import { dbConnect } from "@/lib/dbConnect";
import KeyValue from "@/models/KeyValue";
import { NextResponse } from "next/server";
import CryptoJS from "crypto-js";
import axios from "axios";
import mongoose from "mongoose";
export async function POST(request){

    const session = await mongoose.startSession();
    try {
        await dbConnect();
        const {newKey,newValue,sheetSaveState,userCredentials,_id} = await request.json();
        console.log("newkey= ",newKey," newValue= ",newValue," userCredentials= ",userCredentials,"_id=",_id," sheetSaveState= ",sheetSaveState);

        // Validate fields
        if (!userCredentials?._id || !_id || !newKey || !newValue) {
          return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
        }

        session.startTransaction();

        // encrypt value before saving in database using crypto-js
        const encryptedValue = CryptoJS.AES.encrypt(newValue, process.env.ENCRYPTION_KEY).toString();
        // console.log("encryptedValue= ",encryptedValue);

        if(!encryptedValue)
            return NextResponse.json({message:"Error in encrypting value"},{status:500});

        // edit based on userID and key
        const keyValue = await KeyValue.findOneAndUpdate({userId:userCredentials._id,_id:_id},{key:newKey,value:encryptedValue},{new:true,session});

        if(!keyValue)
            return NextResponse.json({message:"Error in updating key value"},{status:500});

            // N8N action
            if(sheetSaveState !== false && sheetSaveState !== true) 
                return NextResponse.json({message:"SheetSaveState should be true or false"},{status:400});

            if(sheetSaveState === true){
                const n8n_res = await axios.post('http://localhost:5678/webhook/secret-docs-sync',
                    {action:"edit",key:newKey,value:newValue,createdAt:new Date.now().toString()},
                );
                console.log("n8n_res= ",n8n_res.data);
            }
        await session.commitTransaction();
        return NextResponse.json({data:keyValue},{status:200});
    
    } catch (error) {
         // ❌ Rollback on error
        await session.abortTransaction();

        console.log("Error in adding key value in API: ",error);
        return NextResponse.json({message:"Error in adding key value in API"},{status:500});
    }finally{
        session.endSession();
    }
}