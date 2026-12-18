import axios from "axios";

export async function fetchImageWithUserId() {
   try {
      const res =await axios.get(`/api/fetchImage`);
      return {success:true,data:res.data};
   } catch (error) {
        console.log("Error in fetchImageWithUserId: ",error);
        return {success:false,error:error?.response?.data?.message || "Error in fetchImageWithUserId"};
   }
}