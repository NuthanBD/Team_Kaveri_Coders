const { SEVERITY_VALUES } = require("../utils/constants");

function clampScore(value) {
  const numberValue = Number(value);
  if (!Number.isFinite(numberValue)) {
    return null;
  }
  return Math.min(100, Math.max(0, numberValue));
}

function normalizeSeverity(severity) {
  if (typeof severity === "string") {
    const normalized = severity.trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(SEVERITY_VALUES, normalized)
      ? SEVERITY_VALUES[normalized]
      : null;
  }

  return clampScore(severity);
}

function calculateRiskScore({ severity, frequency = 0, recency = 0, corroboration = 0 }) {
  const normalizedSeverity = normalizeSeverity(severity);
  const normalizedFrequency = clampScore(frequency);
  const normalizedRecency = clampScore(recency);
  const normalizedCorroboration = clampScore(corroboration);

  if (
    normalizedSeverity === null ||
    normalizedFrequency === null ||
    normalizedRecency === null ||
    normalizedCorroboration === null
  ) {
    throw new Error("Risk inputs must be numbers from 0 to 100 or valid severity labels");
  }

  const score = Math.round(
    0.4 * normalizedSeverity +
      0.25 * normalizedFrequency +
      0.2 * normalizedRecency +
      0.15 * normalizedCorroboration
  );

  let level = "high";
  if (score < 40) {
    level = "low";
  } else if (score < 70) {
    level = "medium";
  }

  return { score, level };
}

module.exports = {
  calculateRiskScore,
  normalizeSeverity
};
