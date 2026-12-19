# ◎ Cyber Sniper

Jeu mobile (React Native / Expo) pour développeurs : une ligne de code vulnérable apparaît, tu **tires** dessus, puis tu choisis le **bon correctif**. Contenu 100 % défensif (OWASP) : aucune technique d'attaque n'est enseignée, seulement comment repérer et corriger.

## Lancer

```bash
npm install
npx expo install --fix   # aligne les versions sur ton SDK Expo
npx expo start           # puis scanne le QR code avec Expo Go
```

## Principes d'apprentissage

- **Rappel actif** : tu dois trouver la faille avant de voir la réponse.
- **Feedback immédiat** : explication courte après chaque tir.
- **Répétition espacée** (`src/leitner.js`) : boîtes de Leitner, les erreurs reviennent plus vite.
- **Alternance des thèmes** : jamais deux failles du même type d'affilée.
- **Distracteurs réalistes** : les mauvais correctifs sont ceux que les développeurs écrivent vraiment.

## Ajouter une mission

Ajoute un objet dans `src/missions.js` : `lines`, l'index `vuln`, `why`, `fixes` (un seul `ok: true`) et `tip`.

## Idées pour la suite

Niveaux, mode chrono, missions Python/Kotlin/Swift, classement entre amis, thèmes mobiles (stockage non chiffré, deep links).
