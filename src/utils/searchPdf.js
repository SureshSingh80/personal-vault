import axios from "axios"


export async function searchPdf(searchItem) {
     try {
          const res = await axios.get("/api/searchPdf",{params:{searchItem}});
          return {success:true,data:res.data};
     } catch (error) {
        console.log("Error in fetching Pdf");
        return {success:false,error:error?.response?.data?.message || error?.message || "Error in fetching Pdf"};
     }
}