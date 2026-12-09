const CHAMBER_TARGETS = {
  FIRST: 600,
  SECOND: 900,
  THIRD: 1200,
};

const MEDICAL_DISCLAIMER =
  'Device performance categories reflect spirometer ball lift thresholds only and are not validated medical lung-health classifications or a substitute for clinical spirometry or medical evaluation. This system does not diagnose lung diseases, prescribe medications, or claim to treat respiratory conditions. Seek urgent medical attention immediately if you experience severe breathlessness, chest pain, dizziness, or bluish lips.';

const PULMONARY_FIBROSIS_CONDITION = {
  name: 'Pulmonary fibrosis',
  rangeLabel: '300 to 600 cc/sec',
  note:
    'Readings between 300 and 600 cc/sec may be associated with restrictive respiratory conditions such as Pulmonary fibrosis (informational reference only — not a diagnosis; clinical evaluation is required).',
};

const RECOMMENDATIONS_BY_STATUS = {
  'Very Poor': {
    headline: 'Below First Chamber Target (600 cc/sec)',
    summary:
      'Your latest measured reading did not reach the First Chamber target of 600 cc/sec (Red ball).',
    guidance: [
      'Check that the spirometer is held upright at eye level and form a tight seal around the mouthpiece before inhaling.',
      'Inhale slowly and steadily rather than taking a sudden sharp breath so the chamber ball can rise smoothly.',
      'Follow breathing exercises and target schedules prescribed by your healthcare professional.',
      'If subsequent readings remain below 600 cc/sec or feel more difficult than usual, consult a healthcare professional for medical evaluation.',
    ],
  },
  Average: {
    headline: 'First Chamber Target Reached (600 cc/sec)',
    summary:
      'Your latest measured reading reached the First Chamber target of 600 cc/sec (Red ball), but remained below 900 cc/sec.',
    guidance: [
      'You successfully lifted the Red ball threshold (600 cc/sec).',
      'Practice consistent, controlled inhalations according to instructions provided by your healthcare professional.',
      'Rest briefly between attempts and maintain upright posture to support steady inspiratory effort toward the 900 cc/sec Yellow chamber.',
    ],
  },
  Good: {
    headline: 'Second Chamber Target Reached (900 cc/sec)',
    summary:
      'Your latest measured reading reached the Second Chamber target of 900 cc/sec (Yellow ball), while staying below 1200 cc/sec.',
    guidance: [
      'You successfully reached both the First (600 cc/sec) and Second (900 cc/sec) chamber thresholds.',
      'Maintain proper upright breathing technique, smooth inhalation pacing, and controlled breath-holds if instructed by your care team.',
      'Continue regular practice as guided by your healthcare professional to sustain consistent device performance.',
    ],
  },
  'Very Good': {
    headline: 'Third Chamber Target Reached (1200 cc/sec)',
    summary:
      'Your latest measured reading reached the Third Chamber target of 1200 cc/sec or above (Green ball).',
    guidance: [
      'Strong measured device performance: all three chamber targets (600, 900, and 1200 cc/sec) were reached.',
      'Continue using smooth, controlled inhalation technique and clean the mouthpiece after sessions per device instructions.',
      'Even with high device readings, follow any clinical monitoring plan recommended by your healthcare provider.',
    ],
  },
};

function classifyReading(rawValue) {
  const measuredValue = Number(rawValue);

  const firstReached = measuredValue >= CHAMBER_TARGETS.FIRST;
  const secondReached = measuredValue >= CHAMBER_TARGETS.SECOND;
  const thirdReached = measuredValue >= CHAMBER_TARGETS.THIRD;

  let highestReachedChamber = 'None';
  let highestThreshold = 0;
  let performanceStatus = 'Very Poor';
  let statusColor = 'red';

  if (thirdReached) {
    highestReachedChamber = 'Third Chamber (1200 cc/sec)';
    highestThreshold = 1200;
    performanceStatus = 'Very Good';
    statusColor = 'green';
  } else if (secondReached) {
    highestReachedChamber = 'Second Chamber (900 cc/sec)';
    highestThreshold = 900;
    performanceStatus = 'Good';
    statusColor = 'blue';
  } else if (firstReached) {
    highestReachedChamber = 'First Chamber (600 cc/sec)';
    highestThreshold = 600;
    performanceStatus = 'Average';
    statusColor = 'orange';
  }

  return {
    measuredValue,
    chambers: {
      first: {
        target: CHAMBER_TARGETS.FIRST,
        ballColor: 'Red',
        reached: firstReached,
      },
      second: {
        target: CHAMBER_TARGETS.SECOND,
        ballColor: 'Yellow',
        reached: secondReached,
      },
      third: {
        target: CHAMBER_TARGETS.THIRD,
        ballColor: 'Green',
        reached: thirdReached,
      },
    },
    highestReachedChamber,
    highestThreshold,
    performanceStatus,
    statusColor,
  };
}

function buildAnalysis(latestReading, orderedReadings = []) {
  if (!latestReading) {
    return {
      hasData: false,
      latestReading: null,
      comparison: null,
      recommendations: null,
      medicalDisclaimer: MEDICAL_DISCLAIMER,
      urgentWarning: null,
    };
  }

  const values = orderedReadings.map((r) => r.measuredValue);
  const previousReading = orderedReadings.length > 1 ? orderedReadings[1] : null;
  const averageValue =
    values.length > 0
      ? Math.round((values.reduce((sum, val) => sum + val, 0) / values.length) * 10) / 10
      : latestReading.measuredValue;
  const bestValue = values.length > 0 ? Math.max(...values) : latestReading.measuredValue;
  const deltaFromPrevious = previousReading
    ? Math.round((latestReading.measuredValue - previousReading.measuredValue) * 10) / 10
    : null;
  const deltaFromAverage =
    Math.round((latestReading.measuredValue - averageValue) * 10) / 10;

  let nextTarget = null;
  let gapToNextTarget = 0;
  if (latestReading.measuredValue < CHAMBER_TARGETS.FIRST) {
    nextTarget = CHAMBER_TARGETS.FIRST;
    gapToNextTarget = CHAMBER_TARGETS.FIRST - latestReading.measuredValue;
  } else if (latestReading.measuredValue < CHAMBER_TARGETS.SECOND) {
    nextTarget = CHAMBER_TARGETS.SECOND;
    gapToNextTarget = CHAMBER_TARGETS.SECOND - latestReading.measuredValue;
  } else if (latestReading.measuredValue < CHAMBER_TARGETS.THIRD) {
    nextTarget = CHAMBER_TARGETS.THIRD;
    gapToNextTarget = CHAMBER_TARGETS.THIRD - latestReading.measuredValue;
  }

  const statusMeta = RECOMMENDATIONS_BY_STATUS[latestReading.performanceStatus];
  const isPulmonaryFibrosisRange =
    latestReading.measuredValue >= 300 && latestReading.measuredValue <= 600;

  return {
    hasData: true,
    latestReading,
    measuredPerformance: `${latestReading.measuredValue} cc/sec`,
    reachedChamberThreshold: latestReading.highestReachedChamber,
    performanceCategory: latestReading.performanceStatus,
    statusColor: latestReading.statusColor,
    comparison: {
      totalReadings: orderedReadings.length,
      previousValue: previousReading ? previousReading.measuredValue : null,
      deltaFromPrevious,
      averageValue,
      deltaFromAverage,
      bestValue,
      nextTarget,
      gapToNextTarget: Math.round(gapToNextTarget * 10) / 10,
    },
    recommendations: {
      headline: statusMeta.headline,
      summary: statusMeta.summary,
      guidance: statusMeta.guidance,
      associatedCondition: isPulmonaryFibrosisRange ? PULMONARY_FIBROSIS_CONDITION : null,
      isWarning: latestReading.performanceStatus === 'Very Poor',
    },
    medicalDisclaimer: MEDICAL_DISCLAIMER,
    urgentWarning:
      latestReading.performanceStatus === 'Very Poor'
        ? 'Seek urgent medical attention for severe breathlessness, chest pain, or blue lips.'
        : null,
  };
}

module.exports = {
  CHAMBER_TARGETS,
  MEDICAL_DISCLAIMER,
  classifyReading,
  buildAnalysis,
};
