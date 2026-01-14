import axios from "axios"


export async function searchPdf(userCredentials,searchItem) {
     try {
          const res = await axios.get("/api/searchPdf",{params:{userCredentials: JSON.stringify(userCredentials),searchItem}});
          return {success:true,data:res.data};
     } catch (error) {
        console.log("Error in fetching Pdf");
        return {success:false,error:error?.response?.data?.message};
     }
}