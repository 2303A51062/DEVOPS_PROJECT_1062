const express = require('express');
const router = express.Router();
const Channel = require('../models/Channel');

// GET all channels
router.get('/', async (req, res) => {
  try {
    const channels = await Channel.find().sort({ channelNumber: 1 });
    res.json(channels);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create channel
router.post('/', async (req, res) => {
  const channel = new Channel({
    channelNumber: req.body.channelNumber,
    channelName: req.body.channelName,
    category: req.body.category,
    irCode: req.body.irCode
  });
  try {
    const newChannel = await channel.save();
    res.status(201).json(newChannel);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE channel
router.delete('/:id', async (req, res) => {
  try {
    await Channel.findByIdAndDelete(req.params.id);
    res.json({ message: 'Channel deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;