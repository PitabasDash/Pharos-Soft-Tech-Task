// models/VariantItem.js
const mongoose = require("mongoose");

const variantItemSchema = new mongoose.Schema({
  variants_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Variant' },
  name: { type: String, required: true },
  properties: { type: Map, of: mongoose.Schema.Types.Mixed },
  customTypes: { type: Map, of: mongoose.Schema.Types.Mixed },
  sku: { type: String },
  stock: { type: Number },
  mrp: { type: Number },
  price: { type: Number, required: true },
  customerPrice: { type: Number },
  dietaryPreference: {
    type: String,
    enum: ["Veg", "Non-veg", "Egg", "Jain", "None"],
    required: true,
  },
  addons:[ {
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Cat", required: true },
    addonId: { type: mongoose.Schema.Types.ObjectId, ref: "Addon", required: true },
  }],
});



module.exports = mongoose.model("VariantItem", variantItemSchema);
