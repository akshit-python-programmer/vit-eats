// Extends app.json. The web build is served from the site root by default
// (Firebase Hosting). The GitHub Pages workflow sets EXPO_BASE_URL=/vit-eats
// because that site lives under /vit-eats/.
module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...config.experiments,
    baseUrl: process.env.EXPO_BASE_URL || '',
  },
});
