const express = require('express');
const router = express.Router();
const Cat = require('../models/cat.model');
const Addon = require('../models/addon.model');

// Helper: Find existing addons by _id or name or create new ones, and update if changed
async function findOrCreateAddons(addons = []) {
  if (!Array.isArray(addons)) return [];

  const addonIds = [];

  for (const item of addons) {
    if (!item.name || item.price == null) continue;

    console.log('Incoming Addon:', item);

    let existing = null;

    // Try find by _id first (edit case)
    if (item._id) {
      existing = await Addon.findById(item._id);
      console.log('Found by _id:', existing);
    }

    // If not found by _id, try find by name (fallback)
    if (!existing) {
      existing = await Addon.findOne({ name: item.name });
      console.log('Found by name:', existing);
    }

    if (existing) {
      let changed = false;

      if (existing.name !== item.name) {
        existing.name = item.name;
        changed = true;
      }

      if (existing.price !== item.price) {
        existing.price = item.price;
        changed = true;
      }

      if (existing.tax !== (item.tax ?? 0)) {
        existing.tax = item.tax ?? 0;
        changed = true;
      }

      if (changed) {
        await existing.save();
        console.log('Updated existing addon:', existing);
      }
    } else {
      // Create new addon if none found
      existing = await Addon.create({
        name: item.name,
        price: item.price,
        tax: item.tax ?? 0,
      });
      console.log('Created new addon:', existing);
    }

    addonIds.push(existing._id);
  }

  return addonIds;
}

// CREATE a new category with optional addons
router.post('/cats', async (req, res) => {
  try {
    const { categoryName, description, addons } = req.body;

    if (!categoryName) {
      return res.status(400).json({ message: 'categoryName is required' });
    }

    const addonIds = await findOrCreateAddons(addons);

    const cat = new Cat({
      categoryName,
      description,
      addons: addonIds,
    });

    await cat.save();

    // Return saved category with populated addons
    const populated = await Cat.findById(cat._id).populate('addons');
    res.status(201).json(populated);
  } catch (error) {
    console.error('[CREATE CAT]', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET all categories with addons populated
router.get('/cats', async (req, res) => {
  try {
    const cats = await Cat.find().populate('addons');
    res.json(cats);
  } catch (error) {
    console.error('[GET ALL CATS]', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// SEARCH categories by categoryName (case-insensitive) with addons populated
router.post('/cats/search', async (req, res) => {
  try {
    const { keyword } = req.body;
    if (!keyword) return res.status(400).json({ message: 'keyword is required' });

    const cats = await Cat.find({
      categoryName: { $regex: keyword, $options: 'i' },
    }).populate('addons');

    res.json(cats);
  } catch (error) {
    console.error('[SEARCH CATS]', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// UPDATE a category and its addons by ID
router.put('/cats/:id', async (req, res) => {
  try {
    const { categoryName, description, addons } = req.body;

    if (!categoryName) {
      return res.status(400).json({ message: 'categoryName is required' });
    }

    const addonIds = await findOrCreateAddons(addons);

    const updatedCat = await Cat.findByIdAndUpdate(
      req.params.id,
      {
        categoryName,
        description,
        addons: addonIds,
      },
      { new: true }
    ).populate('addons');

    if (!updatedCat) return res.status(404).json({ message: 'Category not found' });

    res.json(updatedCat);
  } catch (error) {
    console.error('[UPDATE CAT]', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET a single category by ID with addons populated
router.get('/cats/:id', async (req, res) => {
  try {
    const cat = await Cat.findById(req.params.id).populate('addons');
    if (!cat) return res.status(404).json({ message: 'Category not found' });

    res.json(cat);
  } catch (error) {
    console.error('[GET CAT BY ID]', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// DELETE a category by ID
router.delete('/cats/:id', async (req, res) => {
  try {
    const deleted = await Cat.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Category not found' });

    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('[DELETE CAT]', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
