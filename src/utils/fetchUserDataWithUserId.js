import axios from "axios";

export async function fetchUserDataWithUserId(userId){
    try {
        const res = await axios.post("/api/fetchUserData", {userId});
        return {success:true,data:res.data};

    } catch (error) {
        console.log("Error in fetching user data in API: ", error);
        return {success:false,error:error.response.data.message};
    }
}