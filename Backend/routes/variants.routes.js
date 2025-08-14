const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Variant = require('../models/variant.model');
const VariantItem = require('../models/VariantItem.model');

async function saveVariantItems(variantItemsData, variantId) {
  if (!Array.isArray(variantItemsData)) return;

  for (const item of variantItemsData) {
    item.variants_id = variantId;
    item.customTypes = convertCustomTypesToMap(item.customTypes);

    if (item._id) {
      await VariantItem.findByIdAndUpdate(item._id, item, { new: true });
    } else {
      const newItem = new VariantItem(item);
      await newItem.save();
    }
  }
}

function convertCustomTypesToMap(customTypes) {
  if (Array.isArray(customTypes)) {
    const map = {};
    for (const entry of customTypes) {
      if (entry.name) {
        map[entry.name] = entry.inputType || '';
      }
    }
    return map;
  }
  return customTypes;
}

router.post("/", async (req, res) => {
  try {
    const { _id, variantItemsData, ...variantData } = req.body;

    let variant;
    if (_id && _id.trim() !== "") {
      variant = await Variant.findByIdAndUpdate(_id, variantData, { new: true });
      if (!variant) return res.status(404).send({ error: "Variant not found" });
    } else {
      variant = new Variant(variantData);
      await variant.save();
    }

    await saveVariantItems(variantItemsData, variant._id);

    const savedVariantItems = await VariantItem.find({ variants_id: variant._id })
      .populate('addons.categoryId', 'categoryName description')
      .populate('addons.addonId', 'name price tax');

    res.status(200).send({
      message: "Variant saved successfully",
      data: {
        ...variant.toObject(),
        variantItems: savedVariantItems
      }
    });
  } catch (err) {
    console.error("Error handling variant:", err.message);
    res.status(400).send({ error: err.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const variants = await Variant.find()
      .populate('dropdown', 'name price description')
      .populate('category', 'categoryName shortDescription')
      .populate('subCategories', 'name description')
      .populate('taxRate', 'name taxRate description');

    const variantsWithItems = await Promise.all(
      variants.map(async (variant) => {
        const variantItems = await VariantItem.find({ variants_id: variant._id })
          .populate('addons.categoryId', 'categoryName description')
          .populate('addons.addonId', 'name price tax');
        return { ...variant.toObject(), variantItems };
      })
    );

    res.status(200).send(variantsWithItems);
  } catch (err) {
    console.error("Error fetching variants:", err.message);
    res.status(500).send({ error: err.message });
  }
});

router.get("/:id", async (req, res, next) => {
  const { populate } = req.query;
  const id = req.params.id;

  if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).send({ error: 'Invalid variant ID' });

  try {
    let query = Variant.findById(id);
    if (populate === 'true') {
      query = query
        .populate('dropdown', 'name price description')
        .populate('category', 'categoryName shortDescription')
        .populate('subCategories', 'name description')
        .populate('taxRate', 'name taxRate description');
    }

    const variant = await query;
    if (!variant) return res.status(404).send({ error: 'Variant not found' });

    let variantItems = await VariantItem.find({ variants_id: id });
    if (populate === 'true') {
      variantItems = await VariantItem.find({ variants_id: id })
        .populate('addons.categoryId', 'categoryName description')
        .populate('addons.addonId', 'name price tax');
    }

    res.status(200).send({ ...variant.toObject(), variantItems });
  } catch (err) {
    console.error("Error fetching variant:", err.message);
    res.status(500).send({ error: "Internal server error" });
  }
});


router.put("/:id", async (req, res) => {
  try {
    const { variantItemsData, ...variantData } = req.body;

    const updatedVariant = await Variant.findByIdAndUpdate(req.params.id, variantData, { new: true });
    if (!updatedVariant) return res.status(404).send({ error: "Variant not found" });

    await saveVariantItems(variantItemsData, req.params.id);

    res.status(200).send(updatedVariant);
  } catch (err) {
    console.error("Error updating variant:", err.message);
    res.status(500).send({ error: "Failed to update the variant." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await Variant.findByIdAndDelete(req.params.id);
    await VariantItem.deleteMany({ variants_id: req.params.id });

    res.status(200).send({ message: "Variant and related items deleted successfully" });
  } catch (err) {
    console.error("Error deleting variant:", err.message);
    res.status(500).send({ error: err.message });
  }
});

router.post('/search', async (req, res) => {
  try {
    const { productName, category } = req.body;
    const query = {};

    if (productName) {
      query.productName = { $regex: productName, $options: 'i' };
    }
    if (category) {
      query.category = category;
    }

    const variants = await Variant.find(query)
      .populate('dropdown', 'name price description')
      .populate('category', 'categoryName shortDescription')
      .populate('subCategories', 'name description')
      .populate('taxRate', 'name taxRate description');

    res.status(200).send(variants);
  } catch (err) {
    console.error('Error searching variants:', err.message);
    res.status(400).send({ error: err.message });
  }
});

module.exports = router;



// const express = require('express');
// const mongoose = require('mongoose');
// const router = express.Router();
// const Variant = require('../models/variant.model');
// const VariantItem = require('../models/VariantItem.model');

// // Helper: Convert customTypes array to map
// function convertCustomTypesToMap(customTypes) {
//   if (Array.isArray(customTypes)) {
//     const map = {};
//     for (const entry of customTypes) {
//       if (entry.name) {
//         map[entry.name] = entry.inputType || '';
//       }
//     }
//     return map;
//   }
//   return customTypes;
// }

// // Helper: Save variant items
// async function saveVariantItems(variantItemsData, variantId) {
//   if (!Array.isArray(variantItemsData)) return;

//   for (const item of variantItemsData) {
//     item.variants_id = variantId;
//     item.customTypes = convertCustomTypesToMap(item.customTypes);

//     if (item._id) {
//       await VariantItem.findByIdAndUpdate(item._id, item, { new: true });
//     } else {
//       const newItem = new VariantItem(item);
//       await newItem.save();
//     }
//   }
// }

// // POST: Create or update a variant
// // POST: Create or update a variant
// router.post("/", async (req, res) => {
//   try {
//     const { _id, variantItemsData = [], addons, ...variantData } = req.body;

//     // ✅ STEP 1: Flatten unique addons if top-level is empty
//     let allAddons = Array.isArray(addons) && addons.length > 0 ? addons : [];
//     if (allAddons.length === 0) {
//       const addonSet = new Set();
//       for (const variant of variantItemsData) {
//         if (variant.addons && Array.isArray(variant.addons)) {
//           for (const addon of variant.addons) {
//             const key = `${addon.categoryId}-${addon.addonId}`;
//             if (!addonSet.has(key)) {
//               addonSet.add(key);
//               allAddons.push({
//                 categoryId: addon.categoryId,
//                 addonId: addon.addonId,
//               });
//             }
//           }
//         }
//       }
//     }

//     let variant;
//     if (_id && _id.trim() !== "") {
//       variant = await Variant.findByIdAndUpdate(
//         _id,
//         { ...variantData, addons: allAddons },
//         { new: true }
//       );
//       if (!variant) return res.status(404).send({ error: "Variant not found" });
//     } else {
//       variant = new Variant({ ...variantData, addons: allAddons });
//       await variant.save();
//     }

//     await saveVariantItems(variantItemsData, variant._id);

//     const savedVariantItems = await VariantItem.find({ variants_id: variant._id })
//       .populate('addons.categoryId', 'categoryName description')
//       .populate('addons.addonId', 'name price tax');

//     const populatedVariant = await Variant.findById(variant._id)
//       .populate('dropdown', 'name price description')
//       .populate('category', 'categoryName shortDescription')
//       .populate('subCategories', 'name description')
//       .populate('taxRate', 'name taxRate description')
//       .populate('addons.categoryId', 'categoryName description')
//       .populate('addons.addonId', 'name price tax');

//     res.status(200).send({
//       message: "Variant saved successfully",
//       data: {
//         ...populatedVariant.toObject(),
//         variantItems: savedVariantItems
//       }
//     });
//   } catch (err) {
//     console.error("Error handling variant:", err.message);
//     res.status(400).send({ error: err.message });
//   }
// });

// // PUT: Update variant by ID
// router.put("/:id", async (req, res) => {
//   try {
//     const { variantItemsData = [], addons, ...variantData } = req.body;

//     // ✅ STEP 1: Flatten unique addons if top-level is empty
//     let allAddons = Array.isArray(addons) && addons.length > 0 ? addons : [];
//     if (allAddons.length === 0) {
//       const addonSet = new Set();
//       for (const variant of variantItemsData) {
//         if (variant.addons && Array.isArray(variant.addons)) {
//           for (const addon of variant.addons) {
//             const key = `${addon.categoryId}-${addon.addonId}`;
//             if (!addonSet.has(key)) {
//               addonSet.add(key);
//               allAddons.push({
//                 categoryId: addon.categoryId,
//                 addonId: addon.addonId,
//               });
//             }
//           }
//         }
//       }
//     }

//     const updatedVariant = await Variant.findByIdAndUpdate(
//       req.params.id,
//       { ...variantData, addons: allAddons },
//       { new: true }
//     );

//     if (!updatedVariant) return res.status(404).send({ error: "Variant not found" });

//     await saveVariantItems(variantItemsData, req.params.id);

//     const updatedVariantItems = await VariantItem.find({ variants_id: req.params.id })
//       .populate('addons.categoryId', 'categoryName description')
//       .populate('addons.addonId', 'name price tax');

//     const populatedVariant = await Variant.findById(req.params.id)
//       .populate('dropdown', 'name price description')
//       .populate('category', 'categoryName shortDescription')
//       .populate('subCategories', 'name description')
//       .populate('taxRate', 'name taxRate description')
//       .populate('addons.categoryId', 'categoryName description')
//       .populate('addons.addonId', 'name price tax');

//     res.status(200).send({
//       ...populatedVariant.toObject(),
//       variantItems: updatedVariantItems
//     });
//   } catch (err) {
//     console.error("Error updating variant:", err.message);
//     res.status(500).send({ error: "Failed to update the variant." });
//   }
// });


// // GET: Get all variants
// router.get("/", async (req, res) => {
//   try {
//     const variants = await Variant.find()
//       .populate('dropdown', 'name price description')
//       .populate('category', 'categoryName shortDescription')
//       .populate('subCategories', 'name description')
//       .populate('taxRate', 'name taxRate description')
//       .populate('addons.categoryId', 'categoryName description')
//       .populate('addons.addonId', 'name price tax');

//     const variantsWithItems = await Promise.all(
//       variants.map(async (variant) => {
//         const variantItems = await VariantItem.find({ variants_id: variant._id })
//           .populate('addons.categoryId', 'categoryName description')
//           .populate('addons.addonId', 'name price tax');
//         return { ...variant.toObject(), variantItems };
//       })
//     );

//     res.status(200).send(variantsWithItems);
//   } catch (err) {
//     console.error("Error fetching variants:", err.message);
//     res.status(500).send({ error: err.message });
//   }
// });

// // GET: Get a variant by ID
// router.get("/:id", async (req, res) => {
//   const { populate } = req.query;
//   const id = req.params.id;

//   if (!mongoose.Types.ObjectId.isValid(id)) {
//     return res.status(400).send({ error: 'Invalid variant ID' });
//   }

//   try {
//     let query = Variant.findById(id);
//     if (populate === 'true') {
//       query = query
//         .populate('dropdown', 'name price description')
//         .populate('category', 'categoryName shortDescription')
//         .populate('subCategories', 'name description')
//         .populate('taxRate', 'name taxRate description')
//         .populate('addons.categoryId', 'categoryName description')
//         .populate('addons.addonId', 'name price tax');
//     }

//     const variant = await query;
//     if (!variant) return res.status(404).send({ error: 'Variant not found' });

//     let variantItems = await VariantItem.find({ variants_id: id });
//     if (populate === 'true') {
//       variantItems = await VariantItem.find({ variants_id: id })
//         .populate('addons.categoryId', 'categoryName description')
//         .populate('addons.addonId', 'name price tax');
//     }

//     res.status(200).send({ ...variant.toObject(), variantItems });
//   } catch (err) {
//     console.error("Error fetching variant:", err.message);
//     res.status(500).send({ error: "Internal server error" });
//   }
// });

// // DELETE: Remove variant and its items
// router.delete("/:id", async (req, res) => {
//   try {
//     await Variant.findByIdAndDelete(req.params.id);
//     await VariantItem.deleteMany({ variants_id: req.params.id });

//     res.status(200).send({ message: "Variant and related items deleted successfully" });
//   } catch (err) {
//     console.error("Error deleting variant:", err.message);
//     res.status(500).send({ error: err.message });
//   }
// });

// // POST: Search variants
// router.post('/search', async (req, res) => {
//   try {
//     const { productName, category } = req.body;
//     const query = {};

//     if (productName) {
//       query.productName = { $regex: productName, $options: 'i' };
//     }
//     if (category) {
//       query.category = category;
//     }

//     const variants = await Variant.find(query)
//       .populate('dropdown', 'name price description')
//       .populate('category', 'categoryName shortDescription')
//       .populate('subCategories', 'name description')
//       .populate('taxRate', 'name taxRate description')
//       .populate('addons.categoryId', 'categoryName description')
//       .populate('addons.addonId', 'name price tax');

//     res.status(200).send(variants);
//   } catch (err) {
//     console.error('Error searching variants:', err.message);
//     res.status(400).send({ error: err.message });
//   }
// });

// module.exports = router;
