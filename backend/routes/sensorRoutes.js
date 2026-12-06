const express = require('express');
const {
  getSensorData,
  receiveSensorReading,
  getSensorStatus,
  setSensorStatus,
} = require('../controllers/sensorController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Open external sensor / Postman & browser data inspection endpoints
router.get('/', getSensorData);
router.post('/', receiveSensorReading);

// Dashboard Start / Off control endpoints (authenticated)
router.get('/status', protect, getSensorStatus);
router.post('/status', protect, setSensorStatus);

module.exports = router;
