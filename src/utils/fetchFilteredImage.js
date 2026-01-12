import axios from "axios";

export async function fetchFilteredImage(userCredentials,filter) {
    try {
        const res = await axios.get("/api/fetchFilteredImage",{params:{userCredentials: JSON.stringify(userCredentials),filterData:filter}});
        return {success:true,data:res.data};
    } catch (error) {
       console.log("Error in fetching filtered images: ",error);
       return {success:false,error:error?.response?.data?.message};
    }
}