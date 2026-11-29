# Le coin de Madame de

Site de la boutique — Next.js 16 (App Router), React 19, TypeScript, CSS Modules.

## Démarrer

```bash
npm install
npm run dev      # http://localhost:3000
```

```bash
npm run build    # build de production
npm start        # sert le build
```

## Organisation

```
app/
  layout.tsx        # polices (Lora, Nunito Sans), métadonnées, Header commun
  globals.css       # palette (variables CSS) et styles de base
  page.tsx          # accueil
  icon.png          # favicon
components/
  Header/           # bandeau de navigation (+ menu mobile)
public/
  logo.png          # logo détouré
```

## Palette

| Variable      | Couleur   | Usage                          |
|---------------|-----------|--------------------------------|
| `--ardoise`   | `#1F5C5C` | Titres, textes, boutons        |
| `--sarcelle`  | `#33777A` | Liens, accroches, survols      |
| `--cadet`     | `#549CA3` | Illustrations, motifs, fil brodé |
| `--poudre`    | `#ACD4D4` | Fonds de sections              |
| `--bois`      | `#E2C194` | Accents chauds, filets         |
| `--ble`       | `#E7D1B3` | Cartes produits, encarts       |
| `--blanc`     | `#F7F8F2` | Fond principal                 |
