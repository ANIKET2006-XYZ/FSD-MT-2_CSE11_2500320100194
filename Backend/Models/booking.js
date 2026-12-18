const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: [true, "Customer is required"],
    },
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      required: [true, "Room is required"],
    },
    checkInDate: { type: Date, required: [true, "Check-in date is required"] },
    checkOutDate: { type: Date, required: [true, "Check-out date is required"] },
    numberOfGuests: { type: Number, required: [true, "Number of guests is required"], min: 1 },
    totalAmount: { type: Number, min: 0 },
    bookingStatus: { type: String, enum: ["Confirmed", "Cancelled"], default: "Confirmed" },
    bookingDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);