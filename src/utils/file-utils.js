/**
 * File utility functions for Dependency Extractor
 * @module utils/file-utils
 */

const fs = require("fs");
const path = require("path");
const Logger = require("./logger");
const config = require("../../config/settings");

/**
 * Safely create directory with retry logic
 * @param {string} dirPath - Directory path to create
 * @param {number} maxRetries - Maximum number of retry attempts
 * @returns {boolean} True if directory was created successfully
 * @throws {Error} If directory creation fails after all retries
 */
function safeMkdirSync(dirPath, maxRetries = config.retryAttempts) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
        Logger.debug(`Created directory: ${dirPath}`);
      }
      return true;
    } catch (error) {
      if (attempt === maxRetries) {
        Logger.error(
          `Failed to create directory after ${maxRetries} attempts`,
          { dirPath, error: error.message }
        );
        throw error;
      }

      Logger.warn(`Attempt ${attempt} failed to create directory`, {
        dirPath,
        error: error.message,
      });

      // Wait before retrying with exponential backoff
      const waitTime = Math.min(config.retryDelay * attempt, 5000);
      Logger.debug(`Retrying in ${waitTime}ms...`);

      // Synchronous wait (not ideal but maintains compatibility)
      const start = Date.now();
      while (Date.now() - start < waitTime) {
        // Busy wait
      }
    }
  }
}

/**
 * Read packages from file with validation
 * @param {string} filePath - Path to the file containing package names
 * @returns {string[]} Array of package names
 * @throws {Error} If file cannot be read or is empty
 */
function readPackagesFromFile(filePath) {
  try {
    Logger.info(`Reading packages from file: ${filePath}`);

    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found: ${filePath}`);
    }

    const content = fs.readFileSync(filePath, "utf-8");
    const packages = content
      .split("\n")
      .map((line) => line.trim())
      .filter(
        (line) => line && !line.startsWith("#") && !line.startsWith("//")
      );

    if (packages.length === 0) {
      throw new Error(`No valid packages found in file: ${filePath}`);
    }

    Logger.info(`Found ${packages.length} packages in file`);
    return packages;
  } catch (error) {
    Logger.error(`Error reading packages from file`, {
      filePath,
      error: error.message,
    });
    throw error;
  }
}

/**
 * Write data to file with error handling
 * @param {string} filePath - Path to the output file
 * @param {string|Object} data - Data to write
 * @param {boolean} [prettyPrint=false] - Whether to pretty print JSON
 * @throws {Error} If file cannot be written
 */
function writeToFile(filePath, data, prettyPrint = false) {
  try {
    // Ensure directory exists
    const dir = path.dirname(filePath);
    safeMkdirSync(dir);

    let content;
    if (typeof data === "object") {
      content = prettyPrint
        ? JSON.stringify(data, null, 2)
        : JSON.stringify(data);
    } else {
      content = data;
    }

    fs.writeFileSync(filePath, content, "utf-8");
    Logger.info(`Data written to file: ${filePath}`);
  } catch (error) {
    Logger.error(`Error writing to file`, { filePath, error: error.message });
    throw error;
  }
}

/**
 * Validate package name format
 * @param {string} packageName - Package name to validate
 * @returns {boolean} True if package name is valid
 */
function validatePackageName(packageName) {
  if (!packageName || typeof packageName !== "string") {
    return false;
  }

  if (packageName.length > config.maxPackageNameLength) {
    return false;
  }

  // Check for valid characters
  if (!config.allowedPackageNameChars.test(packageName)) {
    return false;
  }

  // Check for reserved names
  const reservedNames = ["node_modules", "favicon.ico"];
  if (reservedNames.includes(packageName.toLowerCase())) {
    return false;
  }

  return true;
}

/**
 * Clean package name by removing URL parts and normalizing
 * @param {string} packageName - Package name or URL to clean
 * @returns {string} Cleaned package name
 */
function cleanPackageName(packageName) {
  if (!packageName) {
    return "";
  }

  // Remove URL parts if provided
  let cleaned = packageName
    .replace(/^https?:\/\/www\.npmjs\.com\/package\//, "")
    .replace(/^npmjs\.com\/package\//, "")
    .trim();

  // Remove version specifiers
  cleaned = cleaned.replace(/@[^@]+$/, "");

  return cleaned;
}

/**
 * Check if file exists and is readable
 * @param {string} filePath - Path to check
 * @returns {boolean} True if file exists and is readable
 */
function fileExists(filePath) {
  try {
    return fs.existsSync(filePath) && fs.statSync(filePath).isFile();
  } catch (error) {
    Logger.debug(`Error checking file existence`, {
      filePath,
      error: error.message,
    });
    return false;
  }
}

/**
 * Get file size in bytes
 * @param {string} filePath - Path to the file
 * @returns {number} File size in bytes, or -1 if error
 */
function getFileSize(filePath) {
  try {
    const stats = fs.statSync(filePath);
    return stats.size;
  } catch (error) {
    Logger.debug(`Error getting file size`, { filePath, error: error.message });
    return -1;
  }
}

/**
 * Format file size for display
 * @param {number} bytes - Size in bytes
 * @returns {string} Formatted size string
 */
function formatFileSize(bytes) {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

module.exports = {
  safeMkdirSync,
  readPackagesFromFile,
  writeToFile,
  validatePackageName,
  cleanPackageName,
  fileExists,
  getFileSize,
  formatFileSize,
};
