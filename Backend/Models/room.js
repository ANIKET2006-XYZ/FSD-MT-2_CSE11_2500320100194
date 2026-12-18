const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema(
  {
    roomNumber: { type: String, required: [true, "Room number is required"], unique: true },
    roomType: {
      type: String,
      enum: ["Single", "Double", "Deluxe"],
      required: [true, "Room type is required"],
    },
    pricePerNight: { type: Number, required: [true, "Price per night is required"], min: 0 },
    capacity: { type: Number, required: [true, "Capacity is required"], min: 1 },
    amenities: [String],
    status: { type: String, enum: ["Available", "Maintenance"], default: "Available" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Room", roomSchema);