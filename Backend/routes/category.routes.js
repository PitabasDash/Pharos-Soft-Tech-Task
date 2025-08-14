const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const Category = require('../models/categoryModel');
const SubCategory = require('../models/subCategory.model');

// Helper: find or create SubCategories from array of objects or strings
async function findOrCreateSubCategories(items = []) {
  const ids = [];

  for (const item of items) {
    let name = '';
    let description = '';
    let _id = null;

    if (typeof item === 'object' && item.name) {
      name = item.name;
      description = item.description || '';
      _id = item._id || null;
    } else {
      continue;
    }

    let doc = null;

    if (_id && mongoose.Types.ObjectId.isValid(_id)) {
      doc = await SubCategory.findById(_id);
      if (doc) {
        // Update existing if name or description changed
        if (doc.name !== name || doc.description !== description) {
          doc.name = name;
          doc.description = description;
          await doc.save();
        }
      }
    }

    if (!doc) {
      // Try finding by name in case no _id
      doc = await SubCategory.findOne({ name });
      if (!doc) {
        doc = await SubCategory.create({ name, description });
      }
    }

    ids.push(doc._id);
  }

  return ids;
}


// POST /categories
router.post('/categories', async (req, res) => {
  try {
    const {
      categoryName,
      subCategories,
      shortDescription,
      categoryStatus,
      showOnHomepage,
      image,
      keywords
    } = req.body;

    const subCategoryIds = await findOrCreateSubCategories(subCategories);

    const category = new Category({
      categoryName, // string
      subCategories: subCategoryIds,
      shortDescription,
      categoryStatus,
      showOnHomepage,
      image,
      keywords
    });

    await category.save();

    const populated = await Category.findById(category._id)
      .populate('subCategories', 'name description');

    res.status(201).json(populated);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET /categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await Category.find()
      .populate('subCategories', 'name description');
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET /categories/:id (To fetch the category by ID with populated subCategories)
router.get('/categories/:id', async (req, res) => {
  try {
    const category = await Category.findById(req.params.id)
      .populate('subCategories', 'name description');  // Populate the subCategories
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json(category);  // Send full category with populated subCategories
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});


// DELETE /categories/:id
router.delete('/categories/:id', async (req, res) => {
  try {
    const result = await Category.findByIdAndDelete(req.params.id);
    if (!result) return res.status(404).json({ message: 'Category not found' });
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// PUT /categories/:id
router.put('/categories/:id', async (req, res) => {
  try {
    const {
      categoryName,
      subCategories,
      shortDescription,
      categoryStatus,
      showOnHomepage,
      image,
      keywords
    } = req.body;

    const subCategoryIds = await findOrCreateSubCategories(subCategories);

    const updatedCategory = await Category.findByIdAndUpdate(
      req.params.id,
      {
        categoryName,
        subCategories: subCategoryIds,
        shortDescription,
        categoryStatus,
        showOnHomepage,
        image,
        keywords
      },
      { new: true }
    ).populate('subCategories', 'name description');

    if (!updatedCategory) return res.status(404).json({ message: 'Category not found' });

    res.json(updatedCategory);
  } catch (error) {
    console.error('[UPDATE ERROR]', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// SEARCH /categories/search?keyword=
router.post('/categories/search', async (req, res) => {
  try {
    const { categoryName } = req.body;

    const categories = await Category.find({
      categoryName: { $regex: categoryName, $options: 'i' } // ✅ Match in categoryName
    }).populate('subCategories', 'name description');

    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});



module.exports = router;
