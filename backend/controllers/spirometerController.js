const SpirometerReading = require('../models/SpirometerReading');
const { classifyReading, buildAnalysis } = require('../services/classificationService');
const { emitReadingToUser } = require('../services/socketService');

const createReading = async (req, res, next) => {
  try {
    const { measuredValue, source, deviceId, notes, recordedAt } = req.body;

    if (measuredValue === undefined || measuredValue === null || measuredValue === '') {
      return res.status(400).json({ message: 'Measured reading (cc/sec) is required.' });
    }

    const numericValue = Number(measuredValue);
    if (!Number.isFinite(numericValue) || numericValue < 0 || numericValue > 3000) {
      return res.status(400).json({
        message: 'Measured reading must be a valid number between 0 and 3000 cc/sec.',
      });
    }

    const latestForNumber = await SpirometerReading.findOne({ user: req.user._id })
      .sort({ readingNumber: -1 })
      .select('readingNumber')
      .lean();

    const nextReadingNumber = latestForNumber ? latestForNumber.readingNumber + 1 : 1;
    const classified = classifyReading(Math.round(numericValue * 10) / 10);

    const reading = await SpirometerReading.create({
      user: req.user._id,
      readingNumber: nextReadingNumber,
      ...classified,
      source: source === 'sensor' ? 'sensor' : 'manual',
      deviceId: deviceId ? String(deviceId).trim() : 'three-chamber-spirometer',
      notes: notes ? String(notes).trim() : '',
      recordedAt: recordedAt ? new Date(recordedAt) : new Date(),
    });

    const orderedReadings = await SpirometerReading.find({ user: req.user._id })
      .sort({ recordedAt: -1, readingNumber: -1 })
      .lean();

    const analysis = buildAnalysis(reading.toObject(), orderedReadings);

    emitReadingToUser(req.user._id.toString(), {
      reading,
      analysis,
    });

    return res.status(201).json({
      reading,
      analysis,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstMsg = Object.values(error.errors)[0]?.message || 'Invalid reading data.';
      return res.status(400).json({ message: firstMsg });
    }
    return next(error);
  }
};

const getReadings = async (req, res, next) => {
  try {
    const { search = '', status = '', limit } = req.query;
    const query = { user: req.user._id };

    if (status && ['Very Poor', 'Average', 'Good', 'Very Good'].includes(status)) {
      query.performanceStatus = status;
    }

    if (search && String(search).trim()) {
      const term = String(search).trim();
      const numericSearch = Number(term);
      const orConditions = [
        { performanceStatus: { $regex: term, $options: 'i' } },
        { highestReachedChamber: { $regex: term, $options: 'i' } },
        { source: { $regex: term, $options: 'i' } },
        { notes: { $regex: term, $options: 'i' } },
      ];
      if (Number.isFinite(numericSearch)) {
        orConditions.push({ readingNumber: numericSearch });
        orConditions.push({ measuredValue: numericSearch });
      }
      query.$or = orConditions;
    }

    let dbQuery = SpirometerReading.find(query).sort({ recordedAt: -1, readingNumber: -1 });
    if (limit && Number.isFinite(Number(limit)) && Number(limit) > 0) {
      dbQuery = dbQuery.limit(Math.min(Number(limit), 500));
    }

    const readings = await dbQuery.lean();
    const total = await SpirometerReading.countDocuments({ user: req.user._id });

    return res.status(200).json({
      readings,
      total,
    });
  } catch (error) {
    return next(error);
  }
};

const getLatestReading = async (req, res, next) => {
  try {
    const latest = await SpirometerReading.findOne({ user: req.user._id })
      .sort({ recordedAt: -1, readingNumber: -1 })
      .lean();

    return res.status(200).json({
      reading: latest || null,
    });
  } catch (error) {
    return next(error);
  }
};

const getAnalysis = async (req, res, next) => {
  try {
    const orderedReadings = await SpirometerReading.find({ user: req.user._id })
      .sort({ recordedAt: -1, readingNumber: -1 })
      .lean();

    const latestReading = orderedReadings[0] || null;
    const analysis = buildAnalysis(latestReading, orderedReadings);

    return res.status(200).json({ analysis });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createReading,
  getReadings,
  getLatestReading,
  getAnalysis,
};
