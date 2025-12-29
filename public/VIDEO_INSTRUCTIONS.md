# Instructions pour ajouter vos vidéos de drone

Pour utiliser vos propres vidéos de capture caméra drone dans le tableau de bord :

## Type de vidéos attendu

Les vidéos doivent représenter des **captures réelles de la caméra du drone survolant une parcelle agricole** - vue aérienne montrant les cultures/champs depuis le drone.

## Étapes

1. **Placez vos 3 fichiers vidéo** dans le dossier `public/` à la racine du projet
2. **Nommez les fichiers** exactement comme suit :
   - `drone-video-1.mp4` (première vidéo)
   - `drone-video-2.mp4` (deuxième vidéo)
   - `drone-video-3.mp4` (troisième vidéo)
3. **Format recommandé** : MP4, résolution HD (1920x1080) ou supérieure
4. **Taille** : Essayez de garder chaque vidéo sous 50MB pour de meilleures performances
5. **Contenu** : Vue aérienne de parcelle agricole filmée par drone

## Exemple de structure

```
public/
  ├── drone-video-1.mp4  ← Première vidéo
  ├── drone-video-2.mp4  ← Deuxième vidéo
  └── drone-video-3.mp4  ← Troisième vidéo
```

## Fonctionnement

- Les 3 vidéos seront affichées **successivement** en boucle
- Quand une vidéo se termine, la suivante démarre automatiquement
- Après la 3ème vidéo, le système revient à la première (boucle infinie)

## Formats supportés

- MP4 (recommandé)
- WebM
- OGG

## Note

Assurez-vous que les noms de fichiers sont exactement `drone-video-1.mp4`, `drone-video-2.mp4`, et `drone-video-3.mp4` (respectez la casse et les tirets).

