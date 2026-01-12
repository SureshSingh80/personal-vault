import axios from "axios"


export async function searchImage(userCredentials,searchItem) {
     try {
          const res = await axios.get("/api/searchImage",{params:{userCredentials: JSON.stringify(userCredentials),searchItem}});
          return {success:true,data:res.data};
     } catch (error) {
        console.log("Error in fetching images");
        return {success:false,error:error?.response?.data?.message};
     }
}