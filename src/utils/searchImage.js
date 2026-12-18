import axios from "axios"


export async function searchImage(searchItem) {
     try {
          const res = await axios.get("/api/searchImage",{params:{searchItem}});
          return {success:true,data:res.data};
     } catch (error) {
        console.log("Error in fetching images");
        return {success:false,error:error?.response?.data?.message || error?.message || "Unable to Search Images"};
     }
}