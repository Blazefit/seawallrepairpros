const fs = require('fs');
const path = require('path');

module.exports = function() {
  try {
    const dataFile = path.join(__dirname, '..', 'listings-data.json');
    if (fs.existsSync(dataFile)) {
      return JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    }
  } catch (error) {
    console.warn('Could not load listings data:', error.message);
  }
  
  return {
    listings: [],
    listingsByState: {},
    listingsByCity: {},
    services: [],
    config: {}
  };
};
