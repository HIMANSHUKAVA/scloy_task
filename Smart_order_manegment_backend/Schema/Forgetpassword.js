import mongoose, { Types } from "mongoose";

const forget_schema = mongoose.Schema(
  {
    user_id: {
      require: true,
      type: mongoose.Schema.Types.ObjectId,
      ref: "ragister",
    },

    Email: {
      type: String,
      require: true,
      lowercase: true,
      trim: true,
    },
    OTP_hash: {
      type: String,
      require: true,
    },
    OTP_Expires_At: {
      type: Date,
      required: true,
    },
    OTP_Attempts: {
      type: Number,
      default: 0,
    },
    Last_Sent_At: {
      type: Date,
      required: true,
    },

    Verified: {
      type: Boolean,
      default: false,
    },
    Reset_Token_Hash: {
      type: String,
      default: null,
    },

    Reset_Token_Expires_At: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

forget_schema.index({ OTP_Expires_At: 1 }, { expireAfterSecons: 0 });


export default forget_schema

