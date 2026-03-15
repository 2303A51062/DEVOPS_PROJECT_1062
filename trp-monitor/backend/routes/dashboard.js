const express = require('express');
const router = express.Router();
const Viewing = require('../models/Viewing');
const Device  = require('../models/Device');

// GET /api/dashboard/stats  — summary numbers
router.get('/stats', async (req, res) => {
  try {
    const totalDevices  = await Device.countDocuments();
    const totalViewings = await Viewing.countDocuments();

    const aggResult = await Viewing.aggregate([
      { $group: { _id: null, totalDuration: { $sum: '$durationSeconds' } } }
    ]);
    const totalDuration = aggResult[0]?.totalDuration || 0;

    const uniqueChannels = await Viewing.distinct('channelNumber');

    res.json({
      totalDevices,
      totalViewings,
      totalWatchHours: Math.round(totalDuration / 3600),
      activeChannels: uniqueChannels.length
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/dashboard/trp  — TRP per channel
router.get('/trp', async (req, res) => {
  try {
    const totalDevices = await Device.countDocuments() || 5;

    const result = await Viewing.aggregate([
      {
        $group: {
          _id: { channelNumber: '$channelNumber', channelName: '$channelName' },
          totalDuration: { $sum: '$durationSeconds' },
          viewingCount:  { $sum: 1 }
        }
      },
      { $sort: { totalDuration: -1 } }
    ]);

    const totalAllDuration = result.reduce((s, r) => s + r.totalDuration, 0) || 1;

    const trpData = result.map(r => ({
      channelNumber: r._id.channelNumber,
      channelName:   r._id.channelName,
      totalDuration: r.totalDuration,
      viewingCount:  r.viewingCount,
      trp: parseFloat(((r.viewingCount / totalDevices) * 100).toFixed(2)),
      share: parseFloat(((r.totalDuration / totalAllDuration) * 100).toFixed(2))
    }));

    res.json(trpData);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/dashboard/hourly  — viewings per hour (last 24h)
router.get('/hourly', async (req, res) => {
  try {
    const since = new Date(Date.now() - 24 * 3600000);
    const result = await Viewing.aggregate([
      { $match: { startTime: { $gte: since } } },
      { $group: { _id: { $hour: '$startTime' }, count: { $sum: 1 } } },
      { $sort: { '_id': 1 } }
    ]);

    const hourly = Array.from({ length: 24 }, (_, h) => {
      const found = result.find(r => r._id === h);
      return { hour: h, count: found ? found.count : 0 };
    });

    res.json(hourly);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/dashboard/locations  — viewings by location
router.get('/locations', async (req, res) => {
  try {
    const result = await Viewing.aggregate([
      { $match: { location: { $ne: '' } } },
      { $group: { _id: '$location', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    res.json(result.map(r => ({ location: r._id, count: r.count })));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;