import {models,model,Schema} from 'mongoose'

const keyValueSchema = new Schema({
    userId: {
       type:Schema.Types.ObjectId,
       ref: "Users",
       required: true  
    },
     key:{
        type:String,
        required:true
     },
     value:{
        type:String,
        required:true
     },
     createdAt:{
        type:Date,
        default:Date.now
     }
});
// Compound index for user-specific queries and sorting
keyValueSchema.index({
  userId: 1,
  createdAt: -1,
});

const KeyValue = models.KeyValue || model("KeyValue",keyValueSchema);
export default KeyValue;