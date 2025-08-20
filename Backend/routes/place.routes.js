const express = require("express");
const router = express.Router();
const Place = require("../models/place.model");

//  Add new place
router.post("/places", async (req, res) => {
  try {
    const { placeName, latitude, longitude } = req.body;

    const place = new Place({
      placeName,
      location: {
        type: "Point",
        coordinates: [longitude, latitude] // long, lat
      }
    });

    await place.save();
    res.status(201).json(place);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get nearby places within 3 km
router.get("/places/nearby", async (req, res) => {
  try {
    const { latitude, longitude } = req.query;

    const places = await Place.find({
      location: {
        $near: {
          $geometry: { type: "Point", coordinates: [parseFloat(longitude), parseFloat(latitude)] },
          $maxDistance: 3000 
        }
      }
    });

    res.json(places);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
