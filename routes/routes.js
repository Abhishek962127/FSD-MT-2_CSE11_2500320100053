const express = require("express");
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
        const booking = await Booking.findOne({
            room: req.params.id,
            status: "Confirmed"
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

        res.json({ message: "Room deleted successfully" });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});



router.post("/customers", async (req, res) => {
    try {
        const customer = await Customer.create(req.body);

        res.status(201).json({
            message: "Customer created successfully",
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
        const booking = await Booking.findOne({
            customer: req.params.id,
            status: "Confirmed"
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

        res.json({ message: "Customer deleted successfully" });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});



async function checkAvailability(roomId, checkIn, checkOut, bookingId = null) {
    const query = {
        room: roomId,
        status: "Confirmed",
        checkIn: { $lt: checkOut },
        checkOut: { $gt: checkIn }
    };

    if (bookingId) {
        query._id = { $ne: bookingId };
    }

    const existingBooking = await Booking.findOne(query);

    return !existingBooking;
}


router.post("/bookings", async (req, res) => {
    try {
        const {
            room,
            customer,
            checkIn,
            checkOut,
            guests
        } = req.body;

        const start = new Date(checkIn);
        const end = new Date(checkOut);

        if (
            !checkIn ||
            !checkOut ||
            Number.isNaN(start.getTime()) ||
            Number.isNaN(end.getTime()) ||
            end <= start
        ) {
            return res.status(400).json({
                message: "Invalid check-in or check-out date"
            });
        }

        const roomData = await Room.findById(room);
        const customerData = await Customer.findById(customer);

        if (!roomData || !customerData) {
            return res.status(404).json({
                message: "Room or customer not found"
            });
        }

        if (roomData.status !== "Available") {
            return res.status(400).json({
                message: "Room is under maintenance"
            });
        }

        if (!Number.isInteger(guests) || guests < 1 || guests > roomData.capacity) {
            return res.status(400).json({
                message: "Invalid number of guests"
            });
        }

        const available = await checkAvailability(
            room,
            start,
            end
        );

        if (!available) {
            return res.status(400).json({
                message: "Room is already booked for these dates"
            });
        }

        const nights = (end - start) / (1000 * 60 * 60 * 24);

        const totalPrice = nights * roomData.pricePerNight;

        const booking = await Booking.create({
            room,
            customer,
            checkIn: start,
            checkOut: end,
            guests,
            totalPrice
        });

        res.status(201).json({
            message: "Booking created successfully",
            booking
        });

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});


router.get("/bookings", async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate("room")
            .populate("customer");

        res.json(bookings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


router.get("/bookings/:id", async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id)
            .populate("room")
            .populate("customer");

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        res.json(booking);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});


router.put("/bookings/:id", async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        const roomId = req.body.room || booking.room;
        const customerId = req.body.customer || booking.customer;

        const start = new Date(req.body.checkIn || booking.checkIn);
        const end = new Date(req.body.checkOut || booking.checkOut);

        const guests = req.body.guests ?? booking.guests;
        const status = req.body.status || booking.status;

        if (
            Number.isNaN(start.getTime()) ||
            Number.isNaN(end.getTime()) ||
            end <= start
        ) {
            return res.status(400).json({
                message: "Invalid booking dates"
            });
        }

        const roomData = await Room.findById(roomId);
        const customerData = await Customer.findById(customerId);

        if (!roomData || !customerData) {
            return res.status(404).json({
                message: "Room or customer not found"
            });
        }

        if (status === "Confirmed") {
            if (roomData.status !== "Available") {
                return res.status(400).json({
                    message: "Room is under maintenance"
                });
            }

            if (!Number.isInteger(guests) || guests < 1 || guests > roomData.capacity) {
                return res.status(400).json({
                    message: "Invalid number of guests"
                });
            }

            const available = await checkAvailability(
                roomId,
                start,
                end,
                booking._id
            );

            if (!available) {
                return res.status(400).json({
                    message: "Room is already booked for these dates"
                });
            }
        }

        const nights = (end - start) / (1000 * 60 * 60 * 24);

        booking.room = roomId;
        booking.customer = customerId;
        booking.checkIn = start;
        booking.checkOut = end;
        booking.guests = guests;
        booking.status = status;
        booking.totalPrice = nights * roomData.pricePerNight;

        await booking.save();

        res.json({
            message: "Booking updated successfully",
            booking
        });

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});


router.delete("/bookings/:id", async (req, res) => {
    try {
        const booking = await Booking.findByIdAndDelete(req.params.id);

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        res.json({
            message: "Booking deleted successfully"
        });

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;