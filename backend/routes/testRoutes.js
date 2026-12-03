const express = require('express');
const router = express.Router();

router.get('/test', (req, res) => {
  res.status(200).json({
    message: 'DriveSmart backend is up and running',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;