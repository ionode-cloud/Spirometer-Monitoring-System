const mongoose = require('mongoose');

const chamberResultSchema = new mongoose.Schema(
  {
    target: { type: Number, required: true },
    ballColor: { type: String, required: true },
    reached: { type: Boolean, required: true },
  },
  { _id: false }
);

const spirometerReadingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
      index: true,
    },
    readingNumber: {
      type: Number,
      required: true,
      min: 1,
    },
    measuredValue: {
      type: Number,
      required: [true, 'Measured reading in cc/sec is required'],
      min: [0, 'Measured reading cannot be negative'],
      max: [3000, 'Measured reading exceeds sensor range (3000 cc/sec)'],
    },
    chambers: {
      first: { type: chamberResultSchema, required: true },
      second: { type: chamberResultSchema, required: true },
      third: { type: chamberResultSchema, required: true },
    },
    tubeValues: {
      first: { type: Number, default: 0 },
      second: { type: Number, default: 0 },
      third: { type: Number, default: 0 },
    },
    highestReachedChamber: {
      type: String,
      enum: [
        'None',
        'First Chamber (600 cc/sec)',
        'Second Chamber (900 cc/sec)',
        'Third Chamber (1200 cc/sec)',
      ],
      required: true,
    },
    highestThreshold: {
      type: Number,
      enum: [0, 600, 900, 1200],
      required: true,
    },
    performanceStatus: {
      type: String,
      enum: ['Very Poor', 'Average', 'Good', 'Very Good'],
      required: true,
    },
    statusColor: {
      type: String,
      enum: ['red', 'orange', 'blue', 'green'],
      required: true,
    },
    source: {
      type: String,
      enum: ['manual', 'sensor'],
      default: 'manual',
    },
    deviceId: {
      type: String,
      trim: true,
      default: 'three-chamber-spirometer',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [300, 'Notes cannot exceed 300 characters'],
      default: '',
    },
    recordedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

spirometerReadingSchema.index({ user: 1, readingNumber: -1 });

module.exports = mongoose.model('SpirometerReading', spirometerReadingSchema);
