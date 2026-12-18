import axios from "axios";

export async function fetchKeyValueWithUserId(userId){
    console.count("Fetch KeyValue API called");
    console.trace("Fetching triggered from:");
    try {
        const res = await axios.get("/api/fetchKeyValue");
        return {success:true,data:res.data};

    } catch (error) {
        console.log("Error in fetching user data in API: ", error);
        return {success:false,error:error?.response?.data?.message || "Error in fetching user data"};
    }
}