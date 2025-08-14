const mongoose = require('mongoose');

const taxSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
     type: String
     },
  isActive: { 
     type: Boolean,
     default: true
     },
     taxRate: {
      type: Number,
      required: [true],
      min: [0],
      max: [100]
    }
    
}, { timestamps: true });

const Tax = mongoose.model('Tax', taxSchema);
module.exports = Tax;
