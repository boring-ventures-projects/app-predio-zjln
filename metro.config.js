const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Exclude Prisma generated files from the bundle
config.resolver.blockList = [
  /prisma\/generated\/.*/,
];

// Ensure .ttf files are treated as assets
config.resolver.assetExts.push('ttf');

// Remove ttf from source extensions to avoid conflicts
config.resolver.sourceExts = config.resolver.sourceExts.filter(ext => ext !== 'ttf');

module.exports = config;
