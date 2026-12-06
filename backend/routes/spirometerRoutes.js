const express = require('express');
const {
  createReading,
  getReadings,
  getLatestReading,
  getAnalysis,
} = require('../controllers/spirometerController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/readings', createReading);
router.get('/readings', getReadings);
router.get('/latest', getLatestReading);
router.get('/analysis', getAnalysis);

module.exports = router;
