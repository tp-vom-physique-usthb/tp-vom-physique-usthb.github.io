# TP de VOM, Faculté de Physique, USTHB

Paillasse virtuelle pour les TP de vibrations et oscillations (Physique 3) : les étudiants câblent eux-mêmes le montage, règlent le GBF et mesurent à l'oscilloscope. Site en français et en anglais, sans installation, sans compte et sans publicité.

*English summary below.*

## Mettre le site en ligne

1. Dans l'organisation GitHub `tp-vom-physique-usthb`, créez un dépôt **public** nommé exactement `tp-vom-physique-usthb.github.io`.
2. Ouvrez-le, puis **Add file > Upload files**. Glissez-y le *contenu* de ce dossier (`index.html`, `paillasse.html`, `assets`, etc.), pas le dossier lui-même. Validez avec **Commit changes**.
3. Dans **Settings > Pages**, vérifiez : *Deploy from a branch*, branche `main`, dossier `/ (root)`.
4. Après une ou deux minutes, le site répond à https://tp-vom-physique-usthb.github.io

Pour essayer sans internet, double-cliquez sur `index.html`.

## Liens à donner aux étudiants

| Lien | Ce qu'il ouvre |
| --- | --- |
| `/` | l'accueil |
| `/paillasse.html?tp=tp0` à `?tp=tp4` | la paillasse, sur le TP choisi, montage à câbler |
| `/paillasse.html?tp=tp1&etape=5` | une étape précise d'un TP |
| `/guide.html` | le mode d'emploi de l'oscilloscope et du GBF |
| `/guide.html#xy` | une leçon précise : `ecran`, `volts`, `temps`, `position`, `couplage`, `synchro`, `curseurs`, `math`, `xy`, `gbf` |
| `/exercices.html` | les 24 exercices corrigés |
| `?lang=en` ou `?lang=fr` | impose la langue, par exemple `/paillasse.html?tp=tp3&lang=en` |

## Modifier le site

| Fichier | Contenu |
| --- | --- |
| `index.html`, `guide.html`, `exercices.html` | les pages ; chaque texte y est écrit deux fois, avec `lang="fr"` puis `lang="en"` |
| `assets/js/textes.js` | tous les textes de la paillasse : consignes des TP, aide, exercices |
| `assets/js/paillasse.js` | le simulateur : circuits, oscilloscope, GBF, câblage |
| `assets/js/signaux.js` | les petits écrans de l'accueil et du mode d'emploi |
| `assets/css/site.css` | les couleurs et les polices communes |
| `assets/img/logo-usthb.png` | le logo de l'en-tête et du bas de page |
| `assets/img/filigrane.svg` | le filigrane « USTHB Faculty of Physics » |

**Valeurs des composants.** Elles sont volontairement différentes de celles du labo et n'apparaissent jamais à l'écran. Pour les changer, cherchez `Composants d'entraînement` dans `assets/js/paillasse.js` : les réponses attendues se recalculent toutes seules. Attention, une personne qui ouvre le code source peut les y lire.

## Ce que calcule le simulateur

Le circuit réellement câblé est résolu par analyse nodale, harmonique par harmonique, erreurs de câblage comprises. Hypothèses : fils parfaits, entrées de l'oscilloscope de 1 MΩ, masses du GBF et de l'oscilloscope reliées par la terre, résistance de 3 Ω pour une bobine et ses fils. Avec le pont diviseur (100 Ω en série, 12 Ω en parallèle), les 50 Ω du GBF deviennent 11,1 Ω.

## Appareils, données et licences

- Le GBF et l'oscilloscope ont été dessinés pour ce site. Ils ne portent aucune marque et ne reproduisent la façade d'aucun modèle du commerce.
- La progression de l'étudiant reste dans son navigateur. Le site n'envoie rien et ne charge rien depuis un autre serveur.
- Couleurs, traits et typographie suivent la charte « encre bleue, stylo rouge » des TP de la faculté. Le papier millimétré y est remplacé par l'écran de l'oscilloscope et son réticule.
- Le logo de l'USTHB (`assets/img/logo-usthb.png`) appartient à l'université.
- Polices Zilla Slab, B612 et STIX Two (SIL OFL) et Roboto Slab (Apache 2.0) : voir `assets/fonts/LICENCES.txt`.

---

## English summary

Virtual bench for the vibrations and oscillations labs (Physics 3), Faculty of Physics, USTHB. Students wire the circuit themselves, set the function generator and measure on the oscilloscope. To publish: create a **public** repository named `tp-vom-physique-usthb.github.io` in the `tp-vom-physique-usthb` organisation, upload the content of this folder, then check **Settings > Pages** (*Deploy from a branch*, `main`, `/ (root)`). Component values are deliberately different from those of the lab and are never displayed.
