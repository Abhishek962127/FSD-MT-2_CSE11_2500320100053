const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const Room = require("../model/room");
const Customer = require("../model/customer");
const Booking = require("../model/booking");



router.post("/rooms", async (req, res) => {
    try {
        const room = await Room.create(req.body);

        res.status(201).json({
            message: "Room created successfully",
            room
        });

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});


router.get("/rooms", async (req, res) => {
    try {
        const rooms = await Room.find();

        res.json(rooms);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


router.get("/rooms/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid room ID"
            });
        }

        const room = await Room.findById(req.params.id);

        if (!room) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        res.json(room);

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});


router.put("/rooms/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid room ID"
            });
        }

        const room = await Room.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!room) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        res.json({
            message: "Room updated successfully",
            room
        });

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});



router.delete("/rooms/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid room ID"
            });
        }

        const booking = await Booking.findOne({
            roomId: req.params.id,
            bookingStatus: "Confirmed"
        });

        if (booking) {
            return res.status(400).json({
                message: "Cannot delete room with active booking"
            });
        }

        const room = await Room.findByIdAndDelete(req.params.id);

        if (!room) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        res.json({
            message: "Room deleted successfully"
        });

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});


router.post("/customers", async (req, res) => {
    try {
        const customer = await Customer.create(req.body);

        res.status(201).json({
            message: "Customer registered successfully",
            customer
        });

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});


router.get("/customers", async (req, res) => {
    try {
        const customers = await Customer.find();

        res.json(customers);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


router.get("/customers/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid customer ID"
            });
        }

        const customer = await Customer.findById(req.params.id);

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.json(customer);

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});


router.put("/customers/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid customer ID"
            });
        }

        const customer = await Customer.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.json({
            message: "Customer updated successfully",
            customer
        });

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});


router.delete("/customers/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid customer ID"
            });
        }

        const booking = await Booking.findOne({
            customerId: req.params.id,
            bookingStatus: "Confirmed"
        });

        if (booking) {
            return res.status(400).json({
                message: "Cannot delete customer with active booking"
            });
        }

        const customer = await Customer.findByIdAndDelete(req.params.id);

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.json({
            message: "Customer deleted successfully"
        });

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});


router.post("/bookings", async (req, res) => {
    try {
        const {
            customerId,
            roomId,
            checkInDate,
            checkOutDate,
            numberOfGuests
        } = req.body;

        if (
            !customerId ||
            !roomId ||
            !checkInDate ||
            !checkOutDate ||
            numberOfGuests === undefined
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (
            !mongoose.Types.ObjectId.isValid(customerId) ||
            !mongoose.Types.ObjectId.isValid(roomId)
        ) {
            return res.status(400).json({
                message: "Invalid customer ID or room ID"
            });
        }

        const start = new Date(checkInDate);
        const end = new Date(checkOutDate);

        if (
            isNaN(start.getTime()) ||
            isNaN(end.getTime()) ||
            end <= start
        ) {
            return res.status(400).json({
                message: "Invalid check-in or check-out date"
            });
        }

        const customer = await Customer.findById(customerId);
        const room = await Room.findById(roomId);

        if (!customer || !room) {
            return res.status(404).json({
                message: "Customer or Room not found"
            });
        }

        if (room.status !== "Available") {
            return res.status(400).json({
                message: "Room is under maintenance"
            });
        }

        if (
            !Number.isInteger(numberOfGuests) ||
            numberOfGuests < 1 ||
            numberOfGuests > room.capacity
        ) {
            return res.status(400).json({
                message: "Invalid number of guests"
            });
        }

        const existingBooking = await Booking.findOne({
            roomId: roomId,
            bookingStatus: "Confirmed",
            checkInDate: { $lt: end },
            checkOutDate: { $gt: start }
        });

        if (existingBooking) {
            return res.status(400).json({
                message: "Room is already booked for these dates"
            });
        }

        const nights = (end - start) / (1000 * 60 * 60 * 24);

        const totalAmount = nights * room.pricePerNight;

        const booking = await Booking.create({
            customerId,
            roomId,
            checkInDate: start,
            checkOutDate: end,
            numberOfGuests,
            totalAmount
        });

        res.status(201).json({
            message: "Booking created successfully",
            booking
        });

    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});


router.get("/bookings", async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate("customerId")
            .populate("roomId");

        res.json(bookings);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});


router.get("/bookings/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid booking ID"
            });
        }

        const booking = await Booking.findById(req.params.id)
            .populate("customerId")
            .populate("roomId");

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        res.json(booking);

    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});


router.get("/bookings/customer/:customerId", async (req, res) => {
    try {
        const customerId = req.params.customerId;

        if (!mongoose.Types.ObjectId.isValid(customerId)) {
            return res.status(400).json({
                message: "Invalid customer ID"
            });
        }

        const bookings = await Booking.find({ customerId })
            .populate("customerId")
            .populate("roomId");

        res.json(bookings);

    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});


router.put("/bookings/:id/cancel", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid booking ID"
            });
        }

        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        if (booking.bookingStatus === "Cancelled") {
            return res.status(400).json({
                message: "Booking is already cancelled"
            });
        }

        booking.bookingStatus = "Cancelled";

        await booking.save();

        res.json({
            message: "Booking cancelled successfully",
            booking
        });

    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});


module.exports = router;