const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema(
  {
    productName: { type: String, required: true },
    shortDescription: { type: String, required: true },
    isActive: { type: Boolean, default: false },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    subCategories: { type: mongoose.Schema.Types.ObjectId, ref: 'SubCategory', required: true },
    productType: { type: String, enum: ["Veg", "Non-veg", "Egg", "Jain", "None"], required: true },
    productWeight: { type: Number, default: 0 },
    sellingPrice: { type: Number, required: true },
    productMRP: { type: Number, required: true },
    packagingCharge: { type: Number, required: true },
    actualCost: { type: Number, required: true },
    taxRate: { type: mongoose.Schema.Types.ObjectId, ref: 'Tax', required: true },
    sku: { type: String, required: true },
    allowOrdering: { type: Boolean, default: false },
    stock: { type: Number, default: 0 },
    barcode: { type: String, default: "" },
    productImages: [{ type: String }],
    commissionCalculated: { type: Number, default: 0 },
    taxCalculated: { type: Number, default: 0 },
    customerPrice: { type: Number, default: 0 },
    dropdown: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Dropdown' }],
    keyword: [{ type: String }],
    
    hasVariants: { type: Boolean, default: false },
    hasAddons: { type: Boolean, default: false },
    allowScheduling: { type: Boolean, default: false },
    minDuration: { type: Number, default: 1 },
    maxDuration: { type: Number, default: 24 },
    slotHoursGap: { type: Number, default: 1 },
    addons: [
      {
        categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Cat" },
        addonId: { type: mongoose.Schema.Types.ObjectId, ref: "Addon" }
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Variant", variantSchema);
