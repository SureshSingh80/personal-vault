import { dbConnect } from "@/lib/dbConnect";
import KeyValue from "@/models/KeyValue";
import { NextResponse } from "next/server";
import CryptoJS from "crypto-js";

export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const userCredentials = JSON.parse(searchParams.get("userCredentials"));
    const filter = searchParams.get("filter");

    console.log("userCredentials= ", userCredentials, " filterData= ", filter);

    let sortOption = {};

    if (filter === "latest") {
      sortOption = { createdAt: -1 };
    }

    if (filter === "oldest") {
      sortOption = { createdAt: 1 };
    }

    // This works for ALL cases: latest, oldest, AND empty filter
    const filteredData = await KeyValue.find({
      userId: userCredentials._id,
    }).sort(sortOption);

    if(filteredData && filteredData.length > 0){
                  // decrypt all value fields
                    filteredData.forEach(item => {
                        const bytes = CryptoJS.AES.decrypt(item.value, process.env.ENCRYPTION_KEY);
                        item.value = bytes.toString(CryptoJS.enc.Utf8);
                    });
    
                     // console.log("searchedItem= ",searchedItem);
                      return NextResponse.json({data:filteredData},{status:200});
    
               }

    return NextResponse.json({ message: "No Key found" }, { status: 200 });
  } catch (error) {
    console.log("Error in filtering key value in API: ", error);
    return NextResponse.json(
      { message: "Error in filtering key value in API" },
      { status: 500 }
    );
  }
}
