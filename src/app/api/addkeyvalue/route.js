import { dbConnect } from "@/lib/dbConnect";
import KeyValue from "@/models/KeyValue";
import { NextResponse } from "next/server";
import CryptoJS from "crypto-js";
import axios from "axios";
import mongoose from "mongoose";


export async function POST(request){

    const  session = await mongoose.startSession();
    try {
        await dbConnect();
        const {key,value,userCredentials,sheetSaveState} = await request.json();
        // console.log("key= ",key," value= ",value," userCredentials= ",userCredentials," sheetSaveState= ",sheetSaveState);

        if(!key || !value || !userCredentials?._id) 
            return NextResponse.json({message:"Missing required fields"},{status:400});


         session.startTransaction();

        // encrypt value before saving in database using crypto-js
        const encryptedValue = CryptoJS.AES.encrypt(value, process.env.ENCRYPTION_KEY).toString();

        if(!encryptedValue)
            return NextResponse.json({message:"Error in encrypting value"},{status:500});
        // console.log("encryptedValue= ",encryptedValue);
              

        const keyValue = await KeyValue.create([{ userId: userCredentials._id, key, value: encryptedValue }],{ session });


        if(!keyValue)
            return NextResponse.json({message:"Error in adding key value"},{status:500});

        // console.log("keyValue= ",keyValue);

        // N8N action
        if(sheetSaveState !== false && sheetSaveState !== true) 
            return NextResponse.json({message:"SheetSaveState should be true or false"},{status:400});

        if(sheetSaveState === true){
            try {
                 await axios.post(`${process.env.N8N_WEBHOOK_URL}`,
                    {action:"add",key:key,value:value,createdAt:new Date.now().toString()},
                );
                console.log("✅ Addition in Sheet successfully");
            
            } catch (error) {
                 console.warn("⚠️ Failed to connect with n8n:", error.message);
            }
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