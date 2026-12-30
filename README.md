# Séances

Application mobile pour suivre ses séances de sport et son poids. Les données restent sur le téléphone : pas de compte, pas de serveur.

« Séances » est un nom provisoire.

![Les écrans Accueil, Salle et Poids, avec des données d'exemple](docs/apercu.png)

## Fonctions

- **Accueil** : anneau de la semaine, objectif réglable (1 à 7 séances), semaines réussies d'affilée, prochaine séance et dernier poids.
- **Salle** : calendrier des séances faites, prévues et manquées, avec l'historique du mois.
- **Poids** : ajout d'une pesée à n'importe quelle date passée, courbe d'évolution, modification et suppression.

## Technologies

| Rôle | Outil |
|---|---|
| Base | Expo SDK 58, React Native, TypeScript |
| Navigation | Expo Router |
| Données | Zustand, enregistré avec AsyncStorage |
| Animations | Reanimated |
| Courbes et anneau | react-native-svg |
| Calendrier | react-native-calendars |

## Lancer le projet

Il faut Node.js 22.13 ou plus, 24.3 ou plus, ou 26 et au-delà.

```bash
npm install
npx expo start
```

Scanne ensuite le QR code avec Expo Go. Le téléphone et l'ordinateur doivent être sur le même réseau Wi-Fi.

Vérifier les types :

```bash
npx tsc --noEmit
```

Ajouter une bibliothèque, dans une version compatible avec Expo :

```bash
npx expo install nom-du-paquet
```

## Organisation du code

```
src/
  app/          Les écrans : index (Accueil), gym (Salle), weight (Poids)
  components/   Les éléments d'interface
  hooks/        useToday : la date du jour, toujours à jour
  lib/          Dates, couleurs, vibrations, calculs
  stores/       Les données : séances, poids, réglages
```

- Le code est en anglais, les textes affichés sont en français.
- Toutes les couleurs sont dans `src/lib/theme.ts`. L'indigo sert aux actions et aux séances, le corail aux données de poids.

## Données

Trois stores sont enregistrés sur le téléphone. Les dates sont des clés au format `AAAA-MM-JJ`, à l'heure locale.

| Store | Contenu |
|---|---|
| `sessions` | `{ "2026-12-29": "done" }`, ou `"planned"` pour une séance prévue |
| `weights` | `{ "2026-12-29": 75.4 }`, en kilos |
| `settings` | L'objectif par semaine et son historique |

Une séance « manquée » n'est pas enregistrée : c'est une séance prévue dont la date est passée.

**Désinstaller l'app efface toutes les données.** Il n'y a pas encore d'export.

## Construire l'APK Android

L'APK est construit par GitHub Actions, uniquement à la demande :

1. Ouvrir l'onglet **Actions**, puis **APK Android**.
2. Choisir **Run workflow** sur la branche `main`.
3. Au bout d'environ 25 minutes, télécharger `suivi-sport.apk` dans la release **Version de test Android**.

Pousser sur la branche `build-apk` lance aussi une construction. Chaque nouvel APK remplace le précédent, et s'installe par-dessus l'ancien sans perdre les données.

Cet APK est une version de test, pour les téléphones Android 64 bits. Il est signé avec une clé de développement et ne convient pas au Play Store.

## Idées pour la suite

- Export et import des données
- Rappels les jours de séance prévue
- Mode sombre
- Choix de la période sur la courbe de poids
- Détail des exercices : séries, répétitions, charges
