const express = require('express');
const router = express.Router();
const Viewing = require('../models/Viewing');

// GET all viewings (with optional filters)
router.get('/', async (req, res) => {
  try {
    const { deviceId, channelNumber, date } = req.query;
    let filter = {};
    if (deviceId)      filter.deviceId = deviceId;
    if (channelNumber) filter.channelNumber = Number(channelNumber);
    if (date) {
      const start = new Date(date);
      const end   = new Date(date);
      end.setDate(end.getDate() + 1);
      filter.startTime = { $gte: start, $lt: end };
    }
    const viewings = await Viewing.find(filter).sort({ startTime: -1 }).limit(200);
    res.json(viewings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST log a new viewing session (device sends this)
router.post('/', async (req, res) => {
  const viewing = new Viewing({
    deviceId:      req.body.deviceId,
    channelNumber: req.body.channelNumber,
    channelName:   req.body.channelName,
    startTime:     req.body.startTime,
    endTime:       req.body.endTime,
    location:      req.body.location
  });
  try {
    const newViewing = await viewing.save();
    res.status(201).json(newViewing);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// POST seed dummy data for demo purposes
router.post('/seed', async (req, res) => {
  try {
    await Viewing.deleteMany({});

    const channels = [
      { num: 1,  name: 'BTV'          },
      { num: 2,  name: 'Channel i'    },
      { num: 3,  name: 'ATN Bangla'   },
      { num: 4,  name: 'Ekushey TV'   },
      { num: 5,  name: 'Deepto TV'    },
      { num: 6,  name: 'NTV'          },
      { num: 7,  name: 'RTV'          },
      { num: 8,  name: 'Maasranga'    },
      { num: 9,  name: 'Banglavision'  },
      { num: 10, name: 'Independent'  },
    ];
    const devices = ['DEV-001','DEV-002','DEV-003','DEV-004','DEV-005'];
    const locations = ['Dhaka','Chittagong','Sylhet','Rangpur','Khulna'];
    const viewings = [];
    const now = new Date();

    for (let i = 0; i < 500; i++) {
      const ch  = channels[Math.floor(Math.random() * channels.length)];
      const dev = devices[Math.floor(Math.random() * devices.length)];
      const loc = locations[Math.floor(Math.random() * locations.length)];
      const hoursAgo  = Math.random() * 24;
      const start     = new Date(now.getTime() - hoursAgo * 3600000);
      const durSec    = Math.floor(Math.random() * 3600) + 60;
      const end       = new Date(start.getTime() + durSec * 1000);
      viewings.push({ deviceId: dev, channelNumber: ch.num, channelName: ch.name,
                      startTime: start, endTime: end, durationSeconds: durSec, location: loc });
    }
    await Viewing.insertMany(viewings);
    res.json({ message: '✅ Seeded 500 dummy viewing records!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;