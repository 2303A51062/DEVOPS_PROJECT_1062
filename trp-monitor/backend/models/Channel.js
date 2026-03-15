const mongoose = require('mongoose');

const channelSchema = new mongoose.Schema({
  channelNumber: {
    type: Number,
    required: true,
    unique: true
  },
  channelName: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    enum: ['news', 'entertainment', 'sports', 'kids', 'music', 'general'],
    default: 'general'
  },
  irCode: {
    type: String,
    trim: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Channel', channelSchema);