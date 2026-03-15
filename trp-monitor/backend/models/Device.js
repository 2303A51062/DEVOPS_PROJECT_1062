const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
  deviceId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  area: {
    type: String,
    enum: ['urban', 'rural'],
    default: 'urban'
  },
  connectionType: {
    type: String,
    enum: ['wifi', 'rs485'],
    default: 'wifi'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  installedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.model('Device', deviceSchema);