const mongoose = require("mongoose");

const placeSchema = new mongoose.Schema({
  placeName: { type: String, required: true },
  location: {
    type: {
      type: String,
      enum: ["Point"],
      default: "Point"
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  }
});

// Geospatial index
placeSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("Place", placeSchema);
