/**
 * Configuration settings for Dependency Extractor
 * @module config/settings
 */

module.exports = {
  // Download settings
  downloadDir: process.env.DOWNLOAD_DIR || "./npm_packages",
  maxVersions: parseInt(process.env.MAX_VERSIONS) || 200,

  // API settings
  npmRegistry: process.env.NPM_REGISTRY || "https://registry.npmjs.org",
  searchApiUrl: "https://registry.npmjs.org/-/v1/search",

  // Request settings
  requestTimeout: parseInt(process.env.REQUEST_TIMEOUT) || 30000,
  retryAttempts: parseInt(process.env.RETRY_ATTEMPTS) || 3,
  retryDelay: parseInt(process.env.RETRY_DELAY) || 1000,

  // Search settings
  searchPageSize: 250,
  searchDelay: 100, // Delay between API requests in ms

  // File settings
  defaultInputFile: "packages.txt",
  defaultOutputFile: "dependencies.txt",

  // Logging settings
  logLevel: process.env.LOG_LEVEL || "info",
  enableVerboseLogging: process.env.VERBOSE === "true",

  // Fallback settings
  fallbackDownloadDir: "./npm_packages",

  // Validation settings
  maxPackageNameLength: 214,
  allowedPackageNameChars: /^[a-zA-Z0-9._-]+$/,

  // Performance settings
  concurrentDownloads: parseInt(process.env.CONCURRENT_DOWNLOADS) || 5,
  downloadChunkSize: 64 * 1024, // 64KB chunks
};
