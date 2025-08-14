const express = require('express');
const router = express.Router();
const Tax = require('../models/tax.model');

// Search taxes by name (using POST)
router.post('/search', async (req, res) => {
  try {
    const { name } = req.body; // Get search query from the request body

    let searchQuery = {};
    if (name) {
      searchQuery.name = { $regex: name, $options: 'i' }; // Case-insensitive search by name
    }

    const taxes = await Tax.find(searchQuery);
    res.json(taxes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all taxes
router.get('/', async (req, res) => {
  try {
    const taxes = await Tax.find();
    res.json(taxes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get tax by ID
router.get('/:id', async (req, res) => {
  try {
    const tax = await Tax.findById(req.params.id);

    if (!tax) {
      return res.status(404).json({ error: 'Tax not found' });
    }

    res.json(tax);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new tax
router.post('/', async (req, res) => {
  try {
    const { name, description, isActive, taxRate } = req.body;

    // Validation: Check if name is provided and taxRate is positive
    if (!name || taxRate < 0) {
      return res.status(400).json({ error: 'Invalid data' });
    }

    // Check if tax with the same name already exists
    const existingTax = await Tax.findOne({ name });
    if (existingTax) {
      return res.status(400).json({ error: 'Tax with this name already exists' });
    }

    // Create new tax
    const newTax = new Tax({ name, description, isActive, taxRate });
    const savedTax = await newTax.save();
    res.status(201).json(savedTax);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Update tax
router.put('/:id', async (req, res) => {
  try {
    const { name, description, isActive, taxRate } = req.body;

    // Validation: Ensure valid data before updating
    if (!name || taxRate < 0) {
      return res.status(400).json({ error: 'Invalid data' });
    }

    // Update tax by ID
    const updatedTax = await Tax.findByIdAndUpdate(
      req.params.id,
      { name, description, isActive, taxRate },
      { new: true }
    );

    // Check if the tax exists
    if (!updatedTax) {
      return res.status(404).json({ error: 'Tax not found for updating' });
    }

    res.json(updatedTax);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete tax
router.delete('/:id', async (req, res) => {
  try {
    const tax = await Tax.findByIdAndDelete(req.params.id);
    
    // Check if tax exists
    if (!tax) {
      return res.status(404).json({ error: 'Tax not found for deletion' });
    }

    res.json({ message: 'Tax deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
