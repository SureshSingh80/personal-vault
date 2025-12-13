import { dbConnect } from "@/lib/dbConnect";
import KeyValue from "@/models/KeyValue";
import axios from "axios";
import mongoose from "mongoose";
import { NextResponse } from "next/server";

export async function DELETE(request){

    const session = await mongoose.startSession();
     try {
        await dbConnect();
        const {userCredentials,_id,sheetDeleteState} = await request.json();
        // console.log("userCredentials= ",userCredentials," _id= ",_id);
        
            // Validate fields
            if (!userCredentials?._id || !_id) {
              return NextResponse.json({ message: "Missing required fields" }, { status: 404 });
            }

         session.startTransaction();
        const keyValue = await KeyValue.findOneAndDelete({userId:userCredentials._id,_id:_id},{session});

        if(!keyValue)
            return NextResponse.json({message:"No Key found to delete"},{status:404});

         // N8N action
            if(sheetDeleteState !== false && sheetDeleteState !== true) 
                return NextResponse.json({message:"sheetDeleteState should be true or false"},{status:400});

            if(sheetDeleteState === true){
                 try {
                      await axios.post(`${process.env.N8N_WEBHOOK_URL}`,
                            {action:"delete",key:keyValue.key},
                        );
                        console.log("✅ Deletion in Sheet successfully");
                 } catch (error) {
                    console.warn("⚠️ Failed to Connect with n8n:", error.message);
                 }
            }
         await session.commitTransaction();
         return NextResponse.json({data:keyValue},{status:200});

     } catch (error) {
         // ❌ Rollback on error
        await session.abortTransaction();
        console.log("Error in deleting key value in API: ",error);
        return NextResponse.json({message:"Error in deleting key value in API"},{status:500});
     }finally{
        await session.endSession();
     }
}