# Atlas du Monde — Pays, Drapeaux et Capitales

Site web interactif présentant une **carte du monde complète** avec tous les pays, leur **drapeau**, le nom de leur **capitale** et le **nom du pays** en français.

## Fonctionnalités

- **Carte du monde interactive** (projection Natural Earth via D3.js & TopoJSON) avec zoom et déplacement fluides.
- **Survol et sélection** : passez la souris ou cliquez sur n'importe quel pays (y compris les micro-États et îles) pour afficher son **drapeau**, sa **capitale** et son **nom**.
- **Recherche instantanée** par nom de pays ou par capitale (sans tenir compte des accents).
- **Filtrage par continent** (Afrique, Amérique du Nord, Amérique du Sud, Asie, Europe, Océanie).
- **Répertoire complet** de plus de 200 pays et territoires avec drapeau, capitale et nom du pays — cliquer sur un pays centre automatiquement la carte dessus.
- **Mode Quiz interactif** pour apprendre en s'amusant :
  - **5 types de quiz** : Drapeaux, Capitales, Position sur la carte (cliquer directement sur le pays), Pays sur la carte (deviner le pays en surbrillance) et Mixte.
  - **3 niveaux de difficulté** : Facile (pays les plus connus + indices), Moyen, Difficile (tous les 202 pays + 6 choix).
  - **Réglages personnalisés** : choix du continent, nombre de questions (10, 20, 30), format QCM ou saisie libre, suivi des meilleurs scores et révision des erreurs en fin de partie.

## Utilisation locale

Ouvrez simplement le dossier avec un serveur HTTP statique, par exemple :

```bash
npx serve .
```

ou

```bash
python -m http.server 8000
```

Puis ouvrez `http://localhost:8000` dans votre navigateur.
