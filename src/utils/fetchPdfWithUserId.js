import axios from "axios";

export async function fetchPdfWithUserId(userId) {
   try {
      const res =await axios.get(`/api/fetchPdf?userId=${userId}`);
      return {success:true,data:res.data};
   } catch (error) {
        console.log("Error in fetchPdfWithUserId: ",error);
        return {success:false,error:error?.response?.data?.message};
   }
}