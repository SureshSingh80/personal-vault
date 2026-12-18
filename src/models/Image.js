import {models,model,Schema} from 'mongoose'

const imageSchema = new Schema({
    userId: {
       type:Schema.Types.ObjectId,
       ref: "Users",
         required: true  
    },
    imageUrl:{
        type:String,
        required:true
    },
    description:{
        type:String,
        required:false
    },
    createdAt:{
        type:Date,
        default:Date.now
    }
});
// Compound index for user-specific queries and sorting
imageSchema.index({
  userId: 1,
  createdAt: -1
});

const Image = models.Image || model("Image",imageSchema);
export default Image;