const mongoose = require('mongoose');

const viewingSchema = new mongoose.Schema({
  deviceId: {
    type: String,
    required: true
  },
  channelNumber: {
    type: Number,
    required: true
  },
  channelName: {
    type: String,
    required: true
  },
  startTime: {
    type: Date,
    required: true
  },
  endTime: {
    type: Date,
    default: null
  },
  durationSeconds: {
    type: Number,
    default: 0
  },
  location: {
    type: String,
    default: ''
  }
}, { timestamps: true });

// Auto-calculate duration before saving
viewingSchema.pre('save', function (next) {
  if (this.startTime && this.endTime) {
    this.durationSeconds = Math.round(
      (new Date(this.endTime) - new Date(this.startTime)) / 1000
    );
  }
  next();
});

module.exports = mongoose.model('Viewing', viewingSchema);