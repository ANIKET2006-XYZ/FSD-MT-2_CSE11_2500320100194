const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema(
  {
    roomNumber: { type: String, required: true, unique: true },
    roomType: { type: String, enum: ["Single", "Double", "Deluxe"], required: true },
    pricePerNight: { type: Number, required: true, min: 0 },
    capacity: { type: Number, required: true, min: 1 },
    amenities: [String],
    status: { type: String, enum: ["Available", "Maintenance"], default: "Available" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Room", roomSchema);