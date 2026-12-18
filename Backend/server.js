require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const Room = require("./Models/room");
const Customer = require("./Models/customer");
const Booking = require("./Models/booking");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.send("Hotel Booking API running"));

/* ===================== ROOM ROUTES ===================== */

// POST /api/rooms
app.post("/api/rooms", async (req, res) => {
  try {
    const room = await Room.create(req.body);
    res.status(201).json({ success: true, data: room });
  } catch (err) {
    const msg = err.code === 11000 ? "Room number already exists" : err.message;
    res.status(400).json({ success: false, message: msg });
  }
});

// GET /api/rooms
app.get("/api/rooms", async (req, res) => {
  try {
    const rooms = await Room.find();
    res.json({ success: true, count: rooms.length, data: rooms });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/rooms/:id
app.get("/api/rooms/:id", async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ success: false, message: "Room not found" });
    res.json({ success: true, data: room });
  } catch (err) {
    res.status(400).json({ success: false, message: "Invalid ID" });
  }
});

// PUT /api/rooms/:id
app.put("/api/rooms/:id", async (req, res) => {
  try {
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!room) return res.status(404).json({ success: false, message: "Room not found" });
    res.json({ success: true, data: room });
  } catch (err) {
    const msg = err.code === 11000 ? "Room number already exists" : err.message;
    res.status(400).json({ success: false, message: msg });
  }
});

// DELETE /api/rooms/:id
app.delete("/api/rooms/:id", async (req, res) => {
  try {
    const room = await Room.findByIdAndDelete(req.params.id);
    if (!room) return res.status(404).json({ success: false, message: "Room not found" });
    res.json({ success: true, message: "Room deleted" });
  } catch (err) {
    res.status(400).json({ success: false, message: "Invalid ID" });
  }
});

/* =================== CUSTOMER ROUTES =================== */

// POST /api/customers
app.post("/api/customers", async (req, res) => {
  try {
    const customer = await Customer.create(req.body);
    res.status(201).json({ success: true, data: customer });
  } catch (err) {
    const msg = err.code === 11000 ? "Email already registered" : err.message;
    res.status(400).json({ success: false, message: msg });
  }
});

// GET /api/customers
app.get("/api/customers", async (req, res) => {
  try {
    const customers = await Customer.find();
    res.json({ success: true, count: customers.length, data: customers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/customers/:id
app.get("/api/customers/:id", async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ success: false, message: "Customer not found" });
    res.json({ success: true, data: customer });
  } catch (err) {
    res.status(400).json({ success: false, message: "Invalid ID" });
  }
});

// PUT /api/customers/:id
app.put("/api/customers/:id", async (req, res) => {
  try {
    const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!customer) return res.status(404).json({ success: false, message: "Customer not found" });
    res.json({ success: true, data: customer });
  } catch (err) {
    const msg = err.code === 11000 ? "Email already registered" : err.message;
    res.status(400).json({ success: false, message: msg });
  }
});

// DELETE /api/customers/:id
app.delete("/api/customers/:id", async (req, res) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);
    if (!customer) return res.status(404).json({ success: false, message: "Customer not found" });
    res.json({ success: true, message: "Customer deleted" });
  } catch (err) {
    res.status(400).json({ success: false, message: "Invalid ID" });
  }
});

/* ==================== BOOKING ROUTES ==================== */

// POST /api/bookings - create booking with validation
app.post("/api/bookings", async (req, res) => {
  try {
    const { customerId, roomId, checkInDate, checkOutDate, numberOfGuests } = req.body;

    if (!customerId || !roomId || !checkInDate || !checkOutDate || !numberOfGuests) {
      return res.status(400).json({
        success: false,
        message:
          "customerId, roomId, checkInDate, checkOutDate and numberOfGuests are required",
      });
    }

    if (!mongoose.isValidObjectId(customerId) || !mongoose.isValidObjectId(roomId)) {
      return res.status(400).json({ success: false, message: "Invalid customerId or roomId" });
    }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    if (isNaN(checkIn) || isNaN(checkOut)) {
      return res.status(400).json({ success: false, message: "Invalid date format (use YYYY-MM-DD)" });
    }

    if (checkOut <= checkIn) {
      return res
        .status(400)
        .json({ success: false, message: "Check-out date must be after check-in date" });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (checkIn < today) {
      return res
        .status(400)
        .json({ success: false, message: "Check-in date cannot be in the past" });
    }

    const customer = await Customer.findById(customerId);
    if (!customer) return res.status(404).json({ success: false, message: "Customer not found" });

    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ success: false, message: "Room not found" });

    if (room.status !== "Available") {
      return res
        .status(400)
        .json({ success: false, message: "Room is under maintenance and cannot be booked" });
    }

    if (numberOfGuests > room.capacity) {
      return res.status(400).json({
        success: false,
        message: "Number of guests exceeds room capacity (" + room.capacity + ")",
      });
    }

    // prevent double booking: any confirmed booking whose dates overlap
    const overlap = await Booking.findOne({
      roomId,
      bookingStatus: "Confirmed",
      checkInDate: { $lt: checkOut },
      checkOutDate: { $gt: checkIn },
    });
    if (overlap) {
      return res
        .status(409)
        .json({ success: false, message: "Room is already booked for the selected dates" });
    }

    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    const totalAmount = nights * room.pricePerNight;

    const booking = await Booking.create({
      customerId,
      roomId,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      numberOfGuests,
      totalAmount,
    });

    await booking.populate("customerId roomId");
    res.status(201).json({ success: true, data: booking });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// GET /api/bookings
app.get("/api/bookings", async (req, res) => {
  try {
    const bookings = await Booking.find().populate("customerId roomId");
    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/bookings/customer/:customerId  (must be before /:id)
app.get("/api/bookings/customer/:customerId", async (req, res) => {
  try {
    const { customerId } = req.params;
    if (!mongoose.isValidObjectId(customerId)) {
      return res.status(400).json({ success: false, message: "Invalid customer ID" });
    }
    const customer = await Customer.findById(customerId);
    if (!customer) return res.status(404).json({ success: false, message: "Customer not found" });

    const bookings = await Booking.find({ customerId }).populate("customerId roomId");
    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/bookings/:id
app.get("/api/bookings/:id", async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate("customerId roomId");
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });
    res.json({ success: true, data: booking });
  } catch (err) {
    res.status(400).json({ success: false, message: "Invalid ID" });
  }
});

// PUT or PATCH /api/bookings/:id/cancel - cancel booking
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });

    if (booking.bookingStatus === "Cancelled") {
      return res.status(400).json({ success: false, message: "Booking is already cancelled" });
    }

    booking.bookingStatus = "Cancelled";
    await booking.save();
    await booking.populate("customerId roomId");
    res.json({ success: true, message: "Booking cancelled", data: booking });
  } catch (err) {
    res.status(400).json({ success: false, message: "Invalid ID" });
  }
};
app.put("/api/bookings/:id/cancel", cancelBooking);
app.patch("/api/bookings/:id/cancel", cancelBooking);

/* ================= START SERVER ================= */

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log("Server running on port " + PORT));
  })
  .catch((err) => console.error("DB connection error:", err.message));