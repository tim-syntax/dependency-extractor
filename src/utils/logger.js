/**
 * Logging utility for Dependency Extractor
 * @module utils/logger
 */

const config = require("../../config/settings");

/**
 * Log levels
 */
const LOG_LEVELS = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3,
  VERBOSE: 4,
};

/**
 * Current log level
 */
const currentLogLevel =
  LOG_LEVELS[config.logLevel.toUpperCase()] || LOG_LEVELS.INFO;

/**
 * Format timestamp for logging
 * @returns {string} Formatted timestamp
 */
function getTimestamp() {
  return new Date().toISOString();
}

/**
 * Format log message with timestamp and level
 * @param {string} level - Log level
 * @param {string} message - Log message
 * @param {Object} [data] - Additional data to log
 * @returns {string} Formatted log message
 */
function formatMessage(level, message, data = null) {
  const timestamp = getTimestamp();
  const prefix = `[${timestamp}] [${level.toUpperCase()}]`;

  if (data) {
    return `${prefix} ${message} ${JSON.stringify(data, null, 2)}`;
  }

  return `${prefix} ${message}`;
}

/**
 * Logger class with different log levels
 */
class Logger {
  /**
   * Log error message
   * @param {string} message - Error message
   * @param {Error|Object} [error] - Error object or additional data
   */
  static error(message, error = null) {
    if (currentLogLevel >= LOG_LEVELS.ERROR) {
      const formattedMessage = formatMessage("ERROR", message, error);
      console.error(formattedMessage);
    }
  }

  /**
   * Log warning message
   * @param {string} message - Warning message
   * @param {Object} [data] - Additional data
   */
  static warn(message, data = null) {
    if (currentLogLevel >= LOG_LEVELS.WARN) {
      const formattedMessage = formatMessage("WARN", message, data);
      console.warn(formattedMessage);
    }
  }

  /**
   * Log info message
   * @param {string} message - Info message
   * @param {Object} [data] - Additional data
   */
  static info(message, data = null) {
    if (currentLogLevel >= LOG_LEVELS.INFO) {
      const formattedMessage = formatMessage("INFO", message, data);
      console.log(formattedMessage);
    }
  }

  /**
   * Log debug message
   * @param {string} message - Debug message
   * @param {Object} [data] - Additional data
   */
  static debug(message, data = null) {
    if (currentLogLevel >= LOG_LEVELS.DEBUG) {
      const formattedMessage = formatMessage("DEBUG", message, data);
      console.log(formattedMessage);
    }
  }

  /**
   * Log verbose message
   * @param {string} message - Verbose message
   * @param {Object} [data] - Additional data
   */
  static verbose(message, data = null) {
    if (currentLogLevel >= LOG_LEVELS.VERBOSE && config.enableVerboseLogging) {
      const formattedMessage = formatMessage("VERBOSE", message, data);
      console.log(formattedMessage);
    }
  }

  /**
   * Log progress message (always shown)
   * @param {string} message - Progress message
   */
  static progress(message) {
    console.log(`[PROGRESS] ${message}`);
  }

  /**
   * Log success message
   * @param {string} message - Success message
   */
  static success(message) {
    console.log(`[SUCCESS] ${message}`);
  }

  /**
   * Create a progress bar
   * @param {number} total - Total number of items
   * @param {string} description - Description of the progress
   * @returns {Object} Progress bar object with update method
   */
  static createProgressBar(total, description = "Processing") {
    let current = 0;

    return {
      update: (increment = 1) => {
        current += increment;
        const percentage = Math.round((current / total) * 100);
        const bar =
          "█".repeat(Math.floor(percentage / 2)) +
          "░".repeat(50 - Math.floor(percentage / 2));
        process.stdout.write(
          `\r[${bar}] ${percentage}% ${description} (${current}/${total})`
        );

        if (current >= total) {
          process.stdout.write("\n");
        }
      },
      complete: () => {
        process.stdout.write("\n");
      },
    };
  }
}

module.exports = Logger;
