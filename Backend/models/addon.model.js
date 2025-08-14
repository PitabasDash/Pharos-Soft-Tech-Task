

const mongoose = require('mongoose');

const addonSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  tax: { type: Number, default: 0 }
});

module.exports = mongoose.model('Addon', addonSchema);
