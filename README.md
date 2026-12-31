# Séances

Application mobile pour suivre ses séances de sport et son poids. Les données sont enregistrées sur le téléphone. Un compte facultatif permet de les sauvegarder en ligne.

« Séances » est un nom provisoire.

![Les écrans Accueil, Calendrier, Séances et Poids, avec des données d'exemple](docs/apercu.png)

## Fonctions

- **Accueil** : anneau de la semaine, objectif réglable (1 à 7 séances), semaines réussies d'affilée, prochaine séance et dernier poids.
- **Calendrier** : séances faites, prévues et manquées, avec l'historique du mois. Une vue Année montre le total et les 12 mois en un coup d'œil.
- **Séances** : des séances personnalisées (« Séance 1 : pecs, triceps »), à choisir quand on note ou prévoit un jour, depuis l'Accueil ou le Calendrier.
- **Poids** : ajout d'une pesée à n'importe quelle date passée, courbe d'évolution, modification et suppression.
- **Bilan du mois** : séances, objectif, moyenne et évolution du poids. Il s'ouvre depuis le Calendrier, et depuis l'Accueil la première semaine du mois.
- **Compte** (facultatif) : connexion par code reçu par e-mail, sauvegarde et synchronisation entre appareils.

## Technologies

| Rôle | Outil |
|---|---|
| Base | Expo SDK 58, React Native, TypeScript |
| Navigation | Expo Router |
| Données | Zustand, enregistré avec AsyncStorage |
| Compte et sauvegarde | Appwrite Cloud (Francfort) |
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
  app/          Les écrans : (tabs)/index (Accueil), calendar (Calendrier), workouts (Séances), weight (Poids), recap (Bilan) et account (Compte)
  components/   Les éléments d'interface
  hooks/        useToday (date du jour), useAutoSync (synchronisation automatique)
  lib/          Dates, couleurs, vibrations, calculs, Appwrite
  stores/       Les données : séances, poids, réglages, séances personnalisées, compte
```

- Le code est en anglais, les textes affichés sont en français.
- Toutes les couleurs sont dans `src/lib/theme.ts`. L'indigo sert aux actions et aux séances, le corail aux données de poids.

## Données

Les données sont dans quatre stores, enregistrés sur le téléphone. Un cinquième, `account`, garde la connexion. Les dates sont des clés au format `AAAA-MM-JJ`, à l'heure locale.

| Store | Contenu |
|---|---|
| `sessions` | `{ "2026-12-29": "done" }`, ou `"planned"` pour une séance prévue. `workoutIds` donne la séance choisie pour chaque date |
| `weights` | `{ "2026-12-29": 75.4 }`, en kilos |
| `settings` | L'objectif par semaine et son historique |
| `workouts` | Les séances personnalisées : nom et contenu. Une séance supprimée est gardée pour l'historique |

Une séance « manquée » n'est pas enregistrée : c'est une séance prévue dont la date est passée.

**Sans compte, désinstaller l'app efface toutes les données.** Il n'y a pas encore d'export.

## Sauvegarde en ligne

Le téléphone reste la copie principale : l'app marche sans compte et sans réseau. Une fois connecté, elle se synchronise à l'ouverture et après chaque modification. Si la même date a été modifiée sur deux appareils, la modification la plus récente gagne.

Réglages du projet Appwrite :

- Adresse et identifiant du projet dans `.env`. Ces valeurs sont publiques. **Ne jamais y mettre de clé API.**
- App React Native enregistrée avec l'identifiant `com.maximelopez.suivisport`.
- Base `seances`, avec deux tables. Sur chacune : permission **Create** seule pour **All users**, et **Row level security** activé.

| Table | Colonnes |
|---|---|
| `sessions` | `date` varchar(10), `status` varchar(10), `updatedAt` datetime, obligatoires, et `workoutId` varchar(36) facultatif |
| `weights` | `date` varchar(10), `kg` float facultatif entre 20 et 400, `updatedAt` datetime |

- Une ligne supprimée est gardée avec le statut `deleted`, ou sans poids : c'est ce qui permet de la supprimer sur les autres appareils.
- L'objectif par semaine et les séances personnalisées sont rangés dans les préférences du compte.
- En offre gratuite, le projet est mis en pause si la console n'est pas ouverte pendant 7 jours. L'app continue de marcher, et la synchronisation reprend une fois le projet réactivé.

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
