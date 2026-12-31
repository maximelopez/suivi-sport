// Le code natif d'Appwrite ne sert qu'à ses notifications push, que l'app n'utilise pas.
// Sans lui, l'APK est plus léger et rien ne tourne en arrière-plan.
module.exports = {
  dependencies: {
    'react-native-appwrite': { platforms: { android: null, ios: null } },
  },
};
