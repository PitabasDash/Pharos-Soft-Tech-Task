const express = require('express');
const router = express.Router();
const Variant = require('../models/variant.model');

// Helper function to normalize strings
function normalize(str = '') {
  return str.toLowerCase().replace(/[^a-z]/g, '');
}

// POST /api/menu/search
router.post('/search', async (req, res) => {
  try {
    const { query, category, type } = req.body;

    const regex = new RegExp(query || '', 'i');
    const categoryRegex = new RegExp(category || '', 'i');
    const normalizedType = normalize(type);

    const variants = await Variant.find({}).populate('dropdown');

    const filtered = variants.filter(item => {
      const matchesQuery =
        regex.test(item.productName) ||
        regex.test(item.productType) ||
        item.dropdown?.some(d => d?.name && regex.test(d.name));

      const matchesCategory = category
        ? item.dropdown?.some(d => d?.name && categoryRegex.test(d.name))
        : true;

      const matchesType = type
        ? normalize(item.productType) === normalizedType
        : true;

      return matchesQuery && matchesCategory && matchesType;
    });

    res.json(filtered);
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: 'Search failed', details: err.message });
  }
});

module.exports = router;
