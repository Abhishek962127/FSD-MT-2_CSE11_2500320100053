const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema({

    roomNumber: {
        type: Number,
        required: true,
        unique: true
    },

    roomType: {
        type: String,
        enum: ["Single", "Double", "Deluxe"],
        required: true
    },

    pricePerNight: {
        type: Number,
        required: true,
        min: 0
    },

    capacity: {
        type: Number,
        required: true,
        min: 1
    },

    amenities: {
        type: [String],
        default: []
    },

    status: {
        type: String,
        enum: ["Available", "Maintenance"],
        default: "Available"
    },

    createdAt: {
        type: Date,
        default: Date.now
    }

});

module.exports = mongoose.model("Room", roomSchema);