const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');

router.get('/me', protect, (req, res) => {
  res.status(200).json({
    message: 'Token is valid — here is your user info',
    user: req.user,
  });
});

module.exports = router;