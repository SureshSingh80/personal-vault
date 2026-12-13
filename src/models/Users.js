import { model, Schema, models } from "mongoose";

const userSchema = new Schema({
  clerkId: {
    type: String,
    unique: true,
    required: true,
    immutable: true,
  },

  username: {
    type: String,
    required: true,
    trim: true,
  },

  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },

  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true,
  },
});

const Users = models.Users || model("Users", userSchema);

export default Users;