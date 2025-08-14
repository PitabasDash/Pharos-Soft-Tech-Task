const express = require('express');
const router = express.Router();
const Addon = require('../models/addon.model');
const Cat = require('../models/cat.model');

// Create Addon
router.post('/', async (req, res) => {
  try {
    const addon = new Addon(req.body);
    const savedAddon = await addon.save();
    res.status(201).json(savedAddon);
  } catch (err) {
    res.status(400).json({ message: 'Error creating addon', error: err.message });
  }
});

// Get All Addons
router.get('/', async (req, res) => {
  try {
    const addons = await Addon.find();
    res.json(addons);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching addons' });
  }
});

// 🔍 Search Addons by name (case-insensitive)
router.get('/search', async (req, res) => {
  const query = req.query.q;

  try {
    if (!query || query.trim() === '') {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const results = await Addon.find({
      name: { $regex: query, $options: 'i' } // partial match, case-insensitive
    });

    res.json(results);
  } catch (err) {
    res.status(500).json({ message: 'Error searching addons', error: err.message });
  }
});

// Get Addon by ID
router.get('/:id', async (req, res) => {
  try {
    const addon = await Addon.findById(req.params.id);
    if (!addon) return res.status(404).json({ message: 'Addon not found' });
    res.json(addon);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching addon' });
  }
});

// Update Addon
router.put('/:id', async (req, res) => {
  try {
    const updated = await Addon.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Addon not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: 'Error updating addon', error: err.message });
  }
});

// Delete Addon
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Addon.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Addon not found' });
    res.json({ message: 'Addon deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting addon' });
  }
});

module.exports = router;
