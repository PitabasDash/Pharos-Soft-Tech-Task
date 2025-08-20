// const express = require("express");
// const mongoose = require("mongoose");
// const cors = require("cors");
// const categoryRoutes = require('./routes/category.routes');
// const dropdownRoutes = require('./routes/dropdown.routes');
// const taxRoutes = require('./routes/tax.routes');
// const addonRoutes = require('./routes/addon.routes');
// const catRoutes = require('./routes/cat.routes');

// const app = express();

// app.use(express.json({ limit: "50mb" })); // Increased limit for large payloads
// app.use(express.urlencoded({ limit: "50mb", extended: true }));
// app.use(cors({ origin: "http://localhost:4200" }));

// app.use('/api', catRoutes);
// app.use('/api/dropdowndb', dropdownRoutes);
// app.use('/api/taxes', taxRoutes);
// app.use('/api/addons', addonRoutes);
// app.use('/api', categoryRoutes);

// // Connect to MongoDB
// mongoose
//   .connect("mongodb://localhost:27017/variantsDB")
//   .then(() => console.log("Connected to MongoDB"))
//   .catch((err) => {
//     console.error("MongoDB connection error:", err.message);
//     console.error("Stack trace:", err.stack);
//   });

// // Variant Schema
// const variantSchema = new mongoose.Schema(
//   {
//     productName: { type: String, required: true },
//     shortDescription: { type: String, required: true },
//     isActive: { type: Boolean, default: false },
//     category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
//     subCategories: { type: mongoose.Schema.Types.ObjectId, ref: 'SubCategory', required: true },
//     productType: { type: String, enum: ["Veg", "Non-veg", "Egg", "Jain", "None"], required: true },
//     productWeight: { type: Number, default: 0 },
//     sellingPrice: { type: Number, required: true },
//     productMRP: { type: Number, required: true },
//     packagingCharge: { type: Number, required: true },
//     actualCost: { type: Number, required: true },
//     taxRate: { type: mongoose.Schema.Types.ObjectId, ref: 'Tax', required: true },
//     sku: { type: String, required: true },
//     allowOrdering: { type: Boolean, default: false },
//     stock: { type: Number, default: 0 },
//     barcode: { type: String, default: "" },
//     productImages: [{ type: String }],
//     commissionCalculated: { type: Number, default: 0 },
//     taxCalculated: { type: Number, default: 0 },
//     customerPrice: { type: Number, default: 0 },
//     dropdown: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Dropdown' }],
//     keyword: [{ type: String }],
//     variants: [
//       {
//         name: { type: String, required: true },
//         properties: { type: Map, of: mongoose.Schema.Types.Mixed },
//         customTypes: { type: Map, of: mongoose.Schema.Types.Mixed },
//         sku: { type: String },
//         stock: { type: Number },
//         mrp: { type: Number },
//         price: { type: Number, required: true },
//         customerPrice: { type: Number },
//         dietaryPreference: { type: String, enum: ["Veg", "Non-veg", "Egg", "Jain", "None"], required: true },
//         addons: [
//       {
//         categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Cat', required: true },
//         addonId: { type: mongoose.Schema.Types.ObjectId, ref: 'Addon', required: true }
//       }
//     ]
              
            
//       }
//     ],
//     hasVariants: { type: Boolean, default: false },
//     hasAddons: { type: Boolean, default: false },
//     allowScheduling: { type: Boolean, default: false },
//     minDuration: { type: Number, default: 1 },
//     maxDuration: { type: Number, default: 24 },
//     slotHoursGap: { type: Number, default: 1 },
//   },
//   { timestamps: true }
// );

// const Variant = mongoose.model("Variant", variantSchema);

// // POST Create or Update Variant
// app.post("/variants", async (req, res) => {
//   try {
//     const { _id, variants, ...rest } = req.body;

//     const normalizedVariants = (variants || []).map(variant => ({
//       ...variant,
//       addons: (variant.addons || [])
//         .filter(addon => addon != null)
//         .map(addon => ({
//           categoryId: typeof addon.categoryId === 'string' ? addon.categoryId : (addon.categoryId?._id || null),
//           addonId: typeof addon.addonId === 'string' ? addon.addonId : (addon.addonId?._id || null),
//         }))
//         .filter(a => a.categoryId && a.addonId),
//     }));

//     const variantData = { ...rest, variants: normalizedVariants };

//     if (_id && _id.trim() !== "") {
//       const updatedVariant = await Variant.findByIdAndUpdate(
//         _id,
//         variantData,
//         { new: true }
//       );
//       res.status(200).send({ message: "Variant updated successfully", data: updatedVariant });
//     } else {
//       const newVariant = new Variant(variantData);
//       await newVariant.save();
//       res.status(201).send({ message: "Variant created successfully", data: newVariant });
//     }
//   } catch (err) {
//     console.error("Error handling variant:", err.message);
//     res.status(400).send({ error: err.message });
//   }
// });


// // GET all variants with population
// app.get("/variants", async (req, res) => {
//   try {
//     const variants = await Variant.find()
//       .populate('dropdown', 'name price description')
//       .populate('category', 'categoryName shortDescription')
//       .populate('subCategories', 'name description')
//       .populate('taxRate', 'name taxRate description')
//        .populate({
//   path: 'variants.addons.categoryId',
//   select: 'categoryName description'
// })
// .populate({
//   path: 'variants.addons.addonId',
//   select: 'name price tax'
// });

//     res.status(200).send(variants);
//   } catch (err) {
//     console.error("Error fetching variants:", err.message);
//     res.status(500).send({ error: err.message });
//   }
// });

// // GET variant by ID
// app.get("/variants/:id", async (req, res, next) => {
//   const id = req.params.id;

//   if (id.endsWith('.map')) return next();

//   if (!mongoose.Types.ObjectId.isValid(id)) {
//     return res.status(400).send({ error: 'Invalid variant ID' });
//   }

//   try {
//     const variant = await Variant.findById(id);
//     if (!variant) {
//       return res.status(404).send({ error: 'Variant not found' });
//     }
//     res.status(200).send(variant);
//   } catch (err) {
//     console.error("Error fetching variant:", err.message);
//     res.status(500).send({ error: "Internal server error" });
//   }
// });

// // PUT update variant by ID
// app.put("/variants/:id", async (req, res) => {
//   try {
//     const { variants, ...rest } = req.body;

//     const normalizedVariants = (variants || []).map(variant => ({
//       ...variant,
//       addons: (variant.addons || [])
//         .filter(addon => addon != null)
//         .map(addon => ({
//           categoryId: typeof addon.categoryId === 'string' ? addon.categoryId : (addon.categoryId?._id || null),
//           addonId: typeof addon.addonId === 'string' ? addon.addonId : (addon.addonId?._id || null),
//         }))
//         .filter(a => a.categoryId && a.addonId),
//     }));

//     const updateData = {
//       ...rest,
//       variants: normalizedVariants,
//     };

//     const updatedVariant = await Variant.findByIdAndUpdate(
//       req.params.id,
//       updateData,
//       { new: true }
//     );

//     if (!updatedVariant) {
//       return res.status(404).send({ error: "Variant not found" });
//     }
//     res.status(200).send(updatedVariant);
//   } catch (err) {
//     console.error("Error updating variant:", err.message);
//     res.status(500).send({ error: "Failed to update the variant." });
//   }
// });


// // DELETE variant by ID
// app.delete("/variants/:id", async (req, res) => {
//   try {
//     await Variant.findByIdAndDelete(req.params.id);
//     res.status(200).send({ message: "Variant deleted successfully" });
//   } catch (err) {
//     console.error("Error deleting variant:", err.message);
//     res.status(500).send({ error: err.message });
//   }
// });

// // POST Search variants
// app.post('/variants/search', async (req, res) => {
//   try {
//     const searchCriteria = req.body;
//     const query = {};

//     if (searchCriteria.productName) {
//       query.productName = { $regex: searchCriteria.productName, $options: 'i' };
//     }
//     if (searchCriteria.category) {
//       query.category = searchCriteria.category;
//     }
//     const variants = await Variant.find(query);
//     res.status(200).send(variants);
//   } catch (err) {
//     console.error('Error searching variants:', err.message);
//     res.status(400).send({ error: err.message });
//   }
// });

// // Root route
// app.get("/", (req, res) => {
//   res.send("Hello, world!");
// });

// // Start server
// const PORT = 5000;
// app.listen(PORT, () => {
//   console.log(`Server running at http://localhost:${PORT}`);
// });
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const categoryRoutes = require('./routes/category.routes');
const dropdownRoutes = require('./routes/dropdown.routes');
const taxRoutes = require('./routes/tax.routes');
const addonRoutes = require('./routes/addon.routes');
const catRoutes = require('./routes/cat.routes');
const variantRoutes = require('./routes/variants.routes');
const userRoutes = require('./routes/user.routes');
const authRoutes = require('./routes/auth.routes');
const menuRoutes = require('./routes/menu.routes');
const placeRoutes = require('./routes/place.routes');




const app = express();

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use(cors());

// Use routes with prefixes
app.use('/api', catRoutes);
app.use('/api/dropdowndb', dropdownRoutes);
app.use('/api/taxes', taxRoutes);
app.use('/api/addons', addonRoutes);
app.use('/api', categoryRoutes);
app.use('/api/variants', variantRoutes);  
app.use('/api/users', userRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api', placeRoutes);

// Connect to MongoDB
mongoose
  .connect("mongodb://localhost:27017/variantsDB")
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    console.error("Stack trace:", err.stack);
  });

app.get("/", (req, res) => {
  res.send("Hello, world!");
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
