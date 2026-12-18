const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: [true, "Customer name is required"], trim: true },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Invalid email address"],
    },
    phone: {
      type: String,
      required: [true, "Phone is required"],
      match: [/^\d{10}$/, "Phone must be 10 digits"],
    },
    address: { type: String, required: [true, "Address is required"] },
    idProofType: {
      type: String,
      enum: ["Aadhaar", "Passport", "Driving Licence"],
      required: [true, "ID proof type is required"],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Customer", customerSchema);