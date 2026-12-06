const jwt = require('jsonwebtoken');
const SpirometerReading = require('../models/SpirometerReading');
const User = require('../models/User');
const {
  CHAMBER_TARGETS,
  classifyReading,
  buildAnalysis,
} = require('../services/classificationService');
const {
  emitReadingToUser,
  emitToUser,
  getConnectedUserIds,
} = require('../services/socketService');

function pickTubeValue(body, aliases) {
  if (!body || typeof body !== 'object') return undefined;
  const normalizedMap = new Map();
  Object.keys(body).forEach((key) => {
    normalizedMap.set(key.toLowerCase().replace(/[\s_-]+/g, ''), body[key]);
  });

  for (const alias of aliases) {
    const val = normalizedMap.get(alias.toLowerCase().replace(/[\s_-]+/g, ''));
    if (val !== undefined) return val;
  }
  return undefined;
}

function parseNumericValue(val) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string' && val.trim() !== '') {
    const parsed = Number(val);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

function isFlagTruthy(val) {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'number') return val === 1;
  if (typeof val === 'string') {
    return ['true', '1', 'on', 'yes', 'reached', 'active', 'high'].includes(
      val.trim().toLowerCase()
    );
  }
  return false;
}

function parseSensorPayload(body) {
  if (body?.measuredValue !== undefined && body?.measuredValue !== null && body?.measuredValue !== '') {
    const numeric = Number(body.measuredValue);
    if (!Number.isFinite(numeric) || numeric < 0 || numeric > 3000) {
      return { error: 'measuredValue must be a valid number between 0 and 3000 cc/sec.' };
    }
    const rounded = Math.round(numeric * 10) / 10;
    const classified = classifyReading(rounded);
    return {
      measuredValue: rounded,
      tubeValues: {
        first: classified.chambers.first.reached ? CHAMBER_TARGETS.FIRST : rounded,
        second: classified.chambers.second.reached ? CHAMBER_TARGETS.SECOND : 0,
        third: classified.chambers.third.reached ? CHAMBER_TARGETS.THIRD : 0,
      },
    };
  }

  const firstRaw = pickTubeValue(body, ['First tube', 'firstTube', 'firstChamber', 'tube1']);
  const secondRaw = pickTubeValue(body, ['Second tube', 'secondTube', 'secondChamber', 'tube2']);
  const thirdRaw = pickTubeValue(body, ['Third tube', 'thirdTube', 'thirdChamber', 'tube3']);

  if (firstRaw === undefined && secondRaw === undefined && thirdRaw === undefined) {
    return {
      error:
        'Provide numeric or boolean tube values ("First tube", "Second tube", "Third tube") or "measuredValue" in cc/sec.',
    };
  }

  const firstNum = parseNumericValue(firstRaw);
  const secondNum = parseNumericValue(secondRaw);
  const thirdNum = parseNumericValue(thirdRaw);

  const numericInputs = [firstNum, secondNum, thirdNum].filter((n) => n !== null);
  for (const num of numericInputs) {
    if (num < 0 || num > 3000) {
      return { error: 'Tube numeric values must be between 0 and 3000 cc/sec.' };
    }
  }

  // If any tube has a flow number (> 1), treat inputs as numeric cc/sec measurements
  const hasFlowNumbers = numericInputs.some((n) => n > 1);
  if (hasFlowNumbers) {
    const t1 = firstNum !== null ? Math.round(firstNum * 10) / 10 : 0;
    const t2 = secondNum !== null ? Math.round(secondNum * 10) / 10 : 0;
    const t3 = thirdNum !== null ? Math.round(thirdNum * 10) / 10 : 0;
    const measuredValue = Math.max(t1, t2, t3);

    return {
      measuredValue,
      tubeValues: {
        first: t1,
        second: t2,
        third: t3,
      },
    };
  }

  // Otherwise handle binary (0/1) or boolean (true/false) tube states
  const firstReached = isFlagTruthy(firstRaw);
  const secondReached = isFlagTruthy(secondRaw);
  const thirdReached = isFlagTruthy(thirdRaw);

  const measuredValue = thirdReached
    ? CHAMBER_TARGETS.THIRD
    : secondReached
      ? CHAMBER_TARGETS.SECOND
      : firstReached
        ? CHAMBER_TARGETS.FIRST
        : 0;

  return {
    measuredValue,
    tubeValues: {
      first: firstReached ? CHAMBER_TARGETS.FIRST : 0,
      second: secondReached ? CHAMBER_TARGETS.SECOND : 0,
      third: thirdReached ? CHAMBER_TARGETS.THIRD : 0,
    },
  };
}

async function resolveTargetUser(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const tokenUser = await User.findById(decoded.id).select('-password');
      if (tokenUser) return tokenUser;
    } catch {
      // Fallback to email or active account if token is absent/not used by sensor
    }
  }

  const emailCandidate = req.body?.email || req.query?.email;
  if (emailCandidate) {
    const byEmail = await User.findOne({
      email: String(emailCandidate).trim().toLowerCase(),
    }).select('-password');
    if (byEmail) return byEmail;
  }

  // Prefer a user who is currently connected to the dashboard via Socket.IO
  const connectedIds = getConnectedUserIds();
  if (connectedIds.length > 0) {
    const connectedUser = await User.findOne({ _id: { $in: connectedIds } })
      .sort({ updatedAt: -1 })
      .select('-password');
    if (connectedUser) return connectedUser;
  }

  return User.findOne().sort({ updatedAt: -1, createdAt: -1 }).select('-password');
}

function formatSensorReadingView(reading) {
  if (!reading) return null;
  const hasStoredTubeValues =
    reading.tubeValues &&
    (reading.tubeValues.first > 0 ||
      reading.tubeValues.second > 0 ||
      reading.tubeValues.third > 0 ||
      reading.measuredValue === 0);

  const firstTubeVal = hasStoredTubeValues
    ? reading.tubeValues.first || 0
    : reading.chambers?.first?.reached
      ? CHAMBER_TARGETS.FIRST
      : 0;
  const secondTubeVal = hasStoredTubeValues
    ? reading.tubeValues.second || 0
    : reading.chambers?.second?.reached
      ? CHAMBER_TARGETS.SECOND
      : 0;
  const thirdTubeVal = hasStoredTubeValues
    ? reading.tubeValues.third || 0
    : reading.chambers?.third?.reached
      ? CHAMBER_TARGETS.THIRD
      : 0;

  return {
    id: reading._id,
    readingNumber: reading.readingNumber,
    'First tube': firstTubeVal,
    'Second tube': secondTubeVal,
    'Third tube': thirdTubeVal,
    recordedAt: reading.recordedAt,
  };
}

const getSensorData = async (req, res, next) => {
  try {
    const targetUser = await resolveTargetUser(req);
    if (!targetUser) {
      return res.status(200).json({
        status: 'ready',
        monitoringActive: true,
        message: 'No registered user found yet. Register on the dashboard to record readings.',
        latestReading: null,
        readings: [],
      });
    }

    const recentReadings = await SpirometerReading.find({ user: targetUser._id })
      .sort({ recordedAt: -1, readingNumber: -1 })
      .limit(15)
      .lean();

    const formatted = recentReadings.map(formatSensorReadingView);

    return res.status(200).json({
      status: 'ok',
      monitoringActive: targetUser.monitoringActive !== false,
      totalReturned: formatted.length,
      latestReading: formatted[0] || null,
      readings: formatted,
    });
  } catch (error) {
    return next(error);
  }
};

const receiveSensorReading = async (req, res, next) => {
  try {
    const targetUser = await resolveTargetUser(req);
    if (!targetUser) {
      return res.status(404).json({
        message: 'No registered user found in database. Please create an account on the dashboard first.',
      });
    }

    if (targetUser.monitoringActive === false) {
      return res.status(409).json({
        message:
          'Spirometer monitoring is currently OFF. Click Start on the dashboard before sending sensor readings.',
        monitoringActive: false,
      });
    }

    const parsed = parseSensorPayload(req.body);
    if (parsed.error) {
      return res.status(400).json({
        message: parsed.error,
        examplePayload: {
          'First tube': 600,
          'Second tube': 900,
          'Third tube': 0,
        },
      });
    }

    const latestForNumber = await SpirometerReading.findOne({ user: targetUser._id })
      .sort({ readingNumber: -1 })
      .select('readingNumber')
      .lean();

    const nextReadingNumber = latestForNumber ? latestForNumber.readingNumber + 1 : 1;
    const classified = classifyReading(parsed.measuredValue);

    const reading = await SpirometerReading.create({
      user: targetUser._id,
      readingNumber: nextReadingNumber,
      ...classified,
      tubeValues: parsed.tubeValues,
      source: 'sensor',
      deviceId: req.body?.deviceId ? String(req.body.deviceId).trim() : 'postman-sensor',
      notes: req.body?.notes ? String(req.body.notes).trim() : '',
      recordedAt: req.body?.recordedAt ? new Date(req.body.recordedAt) : new Date(),
    });

    const orderedReadings = await SpirometerReading.find({ user: targetUser._id })
      .sort({ recordedAt: -1, readingNumber: -1 })
      .lean();

    const plainReading = reading.toObject();
    const analysis = buildAnalysis(plainReading, orderedReadings);

    emitReadingToUser(targetUser._id.toString(), {
      reading: plainReading,
      analysis,
    });

    return res.status(201).json({
      message: 'Sensor reading recorded successfully.',
      reading: plainReading,
      sensorView: formatSensorReadingView(plainReading),
      analysis,
    });
  } catch (error) {
    return next(error);
  }
};

const getSensorStatus = async (req, res) => {
  return res.status(200).json({
    monitoringActive: req.user.monitoringActive !== false,
  });
};

const setSensorStatus = async (req, res, next) => {
  try {
    const { active, status } = req.body;
    let nextState;

    if (typeof active === 'boolean') {
      nextState = active;
    } else if (typeof status === 'string') {
      const normalized = status.trim().toLowerCase();
      if (['start', 'on', 'active', 'true'].includes(normalized)) nextState = true;
      if (['off', 'stop', 'stopped', 'false'].includes(normalized)) nextState = false;
    }

    if (typeof nextState !== 'boolean') {
      return res.status(400).json({
        message: 'Provide active (boolean) or status ("start" | "off").',
      });
    }

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { monitoringActive: nextState },
      { new: true }
    ).select('monitoringActive');

    const monitoringActive = updated.monitoringActive !== false;
    emitToUser(req.user._id.toString(), 'spirometer:monitoringStatus', {
      monitoringActive,
    });

    return res.status(200).json({
      monitoringActive,
      message: monitoringActive
        ? 'Spirometer sensor monitoring started.'
        : 'Spirometer sensor monitoring turned off.',
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  parseSensorPayload,
  getSensorData,
  receiveSensorReading,
  getSensorStatus,
  setSensorStatus,
};
