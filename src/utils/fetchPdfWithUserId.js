import axios from "axios";

export async function fetchPdfWithUserId() {
   try {
      const res =await axios.get(`/api/fetchPdf`);
      return {success:true,data:res.data};
   } catch (error) {
        console.log("Error in fetchPdfWithUserId: ",error);
        return {success:false,error:error?.response?.data?.message || error?.message || "An error occurred while fetching PDFs."};
   }
}