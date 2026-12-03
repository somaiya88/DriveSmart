const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { saveProgress, getProgress } = require('../controllers/learningController');

router.post('/', protect, saveProgress);
router.get('/', protect, getProgress);

module.exports = router;
