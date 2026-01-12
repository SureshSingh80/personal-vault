import axios from "axios";

export async function fetchKeyValueWithUserId(userId){
    try {
        const res = await axios.post("/api/fetchKeyValue", {userId});
        return {success:true,data:res.data};

    } catch (error) {
        console.log("Error in fetching user data in API: ", error);
        return {success:false,error:error?.response?.data?.message};
    }
}