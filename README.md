# Le coin de Madame de

Site de la boutique — Next.js 16 (App Router), React 19, TypeScript, CSS Modules,
et **Payload CMS 3** pour l'espace de la créatrice (« Mon atelier »), base **SQLite**.

## Démarrer

Node.js **24.22 ou plus** (exigé par Payload).

```bash
npm install
cp .env.example .env   # puis remplir PAYLOAD_SECRET et les mots de passe SEED_*
npm run seed           # comptes de test + données de démo (provisoires)
npm run dev            # site : http://localhost:3000 · atelier : http://localhost:3000/atelier
```

```bash
npm run build    # build de production
npm start        # sert le build
```

Après une modification des collections Payload :

```bash
npm run generate:types       # met à jour payload-types.ts
npm run generate:importmap   # si un composant de l'atelier est ajouté/renommé
```

> Les scripts Payload tournent avec `--disable-transpile` (TypeScript lu nativement par Node).
> D'où les imports en `.ts` explicites dans `payload.config.ts` et `payload/`.

## L'atelier (admin)

- Adresse : `/atelier`. Connexion par e-mail + mot de passe, session de 30 jours.
- **Rôles** :
  - `creatrice` : créations, marchés, catégories, photos. Ne voit pas les comptes.
  - `superadmin` (Oria) : tout, dont les comptes. Le tout premier compte créé est forcément super admin.
- **Création** = un modèle + un ou plusieurs **tissus** (photos, disponible oui/non, prix optionnel).
  Un tissu décoché disparaît du site ; une création sans tissu disponible n'est plus affichée.
- Brouillon / Publier : rien n'apparaît sur le site avant « Publier ». Bouton Aperçu → `/boutique/<slug>?apercu=1`.
- Connectée, la créatrice voit sur le site une barre « Mon atelier · Modifier cette création · Ajouter une création ».

## Organisation

```
app/
  (frontend)/            # le site public
    layout.tsx           # polices, métadonnées, Header, barre de l'atelier
    page.tsx             # accueil
    boutique/[slug]/     # fiche produit
  (payload)/             # l'atelier Payload (/atelier) et son API (/api)
    custom.css           # thème de l'atelier aux couleurs du site
components/              # Header, Hero, ProductsShowcase, ProductCard, ProductView, AdminBar
lib/
  catalog.ts             # lecture des créations / marchés depuis Payload
payload/
  collections/           # Products, Markets, Categories, Media, Users
  admin/                 # logo, accueil, titres des tissus… de l'atelier
payload.config.ts
scripts/seed.ts          # données de démonstration
data/                    # base SQLite (non versionnée)
media/                   # photos envoyées (non versionnées)
public/logo.png
```

## Hébergement (o2switch)

Prévu sur o2switch (cPanel, « Setup Node.js App »). SQLite = un simple fichier, rien à installer ;
**sauvegarder `data/` et `media/`**. Le build se fait avant l'envoi (mémoire limitée sur le mutualisé).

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
