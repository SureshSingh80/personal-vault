import { dbConnect } from "@/lib/dbConnect";
import { NextResponse } from "next/server";
import CryptoJS from "crypto-js";
import Image from "@/models/Image";
import { ObjectId } from "mongodb";

export async function GET(request){
    try {
        await dbConnect();
        const {searchParams} = new URL(request.url);
        const userCredentials = JSON.parse(searchParams.get("userCredentials"));
        const filter = searchParams.get("filterData");

        console.log("UserCredentials,filter=",userCredentials,filter);

        if(!userCredentials?._id){
            return NextResponse.json({message:"Missing user credentials"},{status:400});
        }

        let filteredData =[];
        if(filter === "random"){
             filteredData = await Image.aggregate([{$match:{userId:new ObjectId(userCredentials._id)}},{ $sample: { size: 10000 } }]); // safe large number
            // console.log("Randomly sampled data: ", filteredData);
           
        }
        else{
                let sortOption = {};
                if (filter === "latest") {
                    sortOption = { createdAt: -1 };
                }

                if (filter === "oldest") {
                    sortOption = { createdAt: 1 };
                }
            // This works for ALL cases: latest, oldest, AND empty filter
                filteredData = await Image.find({
                userId: userCredentials._id,
                }).sort(sortOption);
            }

            if(filteredData && filteredData.length > 0){
                console.log("filtered Data= ",filteredData);
                 // decrypt images
                 filteredData.forEach(item => {
                    const bytes = CryptoJS.AES.decrypt(item.imageUrl, process.env.ENCRYPTION_KEY);
                    item.imageUrl = bytes.toString(CryptoJS.enc.Utf8);
                });
                return NextResponse.json({data:filteredData},{status:200});
            }

            return NextResponse.json({message:"No Image found"},{status:200});
    } catch (error) {
        console.log("Error in fetching image in API: ",error);
        return NextResponse.json({message:"Error in fetching image in API"},{status:500});
    }
}