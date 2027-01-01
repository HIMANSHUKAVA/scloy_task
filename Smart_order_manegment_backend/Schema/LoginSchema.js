import mongoose from "mongoose";

const loginschema = mongoose.Schema({
  username: String,
  password: String,
  email: String,

  role: {
    type: String,
    enum: ["User", "Admin"],
    default: "User",
  },

  Phone: {
    type: String,
    required: false,
    trim: true,
  },

  isActive: {
    type: Boolean,
    default: true,
  },

  activeSessionId: {
    type: String,
    default: null,
  },

  language: {
    type: String,
    enum: ["en", "hi", "gu"],
    default: "en",
  },
});

export default loginschema;
