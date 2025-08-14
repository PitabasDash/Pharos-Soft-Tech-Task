// const mongoose = require('mongoose');

// const subCategorySchema = new mongoose.Schema({
//   name: String,
//   description: String
// });

// const categorySchema = new mongoose.Schema({
//   categoryName: { type: String, required: true },
//   shortDescription: { type: String, required: true },
//   categoryStatus: { type: Boolean, default: true },
//   showOnHomepage: { type: Boolean, default: false },
//   image: [{ type: String }],
//   keywords: [{ type: String }],
//   subCategories: [subCategorySchema]
// }, { timestamps: true }); // ✅ Enables createdAt and updatedAt

const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  categoryName: { type: String, required: true },
  shortDescription: { type: String, required: true },
  categoryStatus: { type: Boolean, default: true },
  showOnHomepage: { type: Boolean, default: false },
  image: [{ type: String }],
  keywords: [{ type: String }],
  subCategories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'SubCategory' }]
}, { timestamps: true });

module.exports = mongoose.model('Category', categorySchema);
