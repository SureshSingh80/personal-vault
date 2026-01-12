import axios from "axios";

export async function createNewUser(user){
    try {
        const res = await axios.post("/api/create-user", {
          clerkId: user.id,
          username: user.fullName,
          email: user.emailAddresses[0].emailAddress,
        }); 
        return {success:true,data:res.data};
    } catch (error) {
        // console.log("Error in creating or fetching user",error);
        return {success:false,error:error?.response?.data?.message};
    }
}