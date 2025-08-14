const mongoose = require('mongoose');

const dropdownSchema = new mongoose.Schema({
  name: { type: String, required: true }, 
  price: { type: Number, required: true },
  description: { type: String, default: '' }
});

module.exports = mongoose.model('Dropdown', dropdownSchema);
