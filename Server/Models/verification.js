import mongoose from 'mongoose'

const { Schema, model } = mongoose;

const verificationSchema = new Schema(
  {
    userId: {
      type: String,
    },
    attempts: { type: Number, default: 0 },
    otp: {
      type: String,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      expires:'10m',
    },
    
  },
  {
    timestamps: true,
  }
);

const verificationModel = model("Verification", verificationSchema);

export default verificationModel
