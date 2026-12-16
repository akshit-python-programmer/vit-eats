// Extends app.json. The web build is served from the site root by default
// (Firebase Hosting). The GitHub Pages workflow sets EXPO_BASE_URL=/vit-eats
// because that site lives under /vit-eats/.
const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

module.exports = ({ config }) => ({
  ...config,
  plugins: [
    ...(config.plugins || []),
    ...(iosClientId ? [['@react-native-google-signin/google-signin', {
      iosUrlScheme: iosClientId.split('.').reverse().join('.'),
    }]] : []),
  ],
  experiments: {
    ...config.experiments,
    baseUrl: process.env.EXPO_BASE_URL || '',
  },
});
