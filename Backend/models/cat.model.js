const mongoose = require('mongoose');

const catSchema = new mongoose.Schema({
  categoryName: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  addons: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Addon'
    }
  ]
}, {
  timestamps: true
});

module.exports = mongoose.model('Cat', catSchema);
