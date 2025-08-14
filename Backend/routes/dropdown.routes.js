const express = require('express');
const router = express.Router();
const Dropdown = require('../models/dropdown.model');

// GET all dropdowns
router.get('/', async (req, res) => {
  try {
    const items = await Dropdown.find();  // ❌ No .populate()
    res.json(items);
  } catch (err) {
    console.error('Error fetching dropdowns:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET dropdown by ID
router.get('/:id', async (req, res) => {
  try {
    const item = await Dropdown.findById(req.params.id);  // ❌ No .populate()
    if (!item) {
      return res.status(404).json({ error: 'Dropdown not found' });
    }
    res.json(item);
  } catch (err) {
    console.error('Error fetching dropdown by ID:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST new dropdown
router.post('/', async (req, res) => {
  try {
    const { name, price, description } = req.body;

    const newDropdown = new Dropdown({ name, price, description });
    await newDropdown.save();

    res.status(201).json(newDropdown);
  } catch (err) {
    console.error('Error creating dropdown:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT update dropdown
router.put('/:id', async (req, res) => {
  try {
    const { name, price, description } = req.body;

    const updatedItem = await Dropdown.findByIdAndUpdate(
      req.params.id,
      { name, price, description },
      { new: true }
    );

    if (!updatedItem) {
      return res.status(404).json({ error: 'Dropdown not found' });
    }
    res.json(updatedItem);
  } catch (err) {
    console.error('Error updating dropdown:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE dropdown
router.delete('/:id', async (req, res) => {
  try {
    const deletedItem = await Dropdown.findByIdAndDelete(req.params.id);
    if (!deletedItem) {
      return res.status(404).json({ error: 'Dropdown not found' });
    }
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    console.error('Error deleting dropdown:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
