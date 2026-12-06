/**
 * Polices Google proposées pour la personnalisation (broderie / flocage).
 * La créatrice choisit dans cette liste celles qu'elle sait réaliser,
 * et leur donne le nom qu'elle veut afficher aux clients.
 */
export const FONT_FAMILIES = [
  { family: "Dancing Script", style: "Manuscrite" },
  { family: "Great Vibes", style: "Calligraphie" },
  { family: "Parisienne", style: "Calligraphie" },
  { family: "Allura", style: "Calligraphie fine" },
  { family: "Sacramento", style: "Monoligne attachée" },
  { family: "Satisfy", style: "Manuscrite" },
  { family: "Pacifico", style: "Rétro arrondie" },
  { family: "Lobster", style: "Rétro" },
  { family: "Cookie", style: "Rétro" },
  { family: "Kaushan Script", style: "Pinceau" },
  { family: "Caveat", style: "Écriture à la main" },
  { family: "Amatic SC", style: "Majuscules dessinées" },
  { family: "Fredoka", style: "Ronde (enfant)" },
  { family: "Comfortaa", style: "Ronde moderne" },
  { family: "Quicksand", style: "Simple arrondie" },
  { family: "Nunito", style: "Simple" },
  { family: "Montserrat", style: "Bâton moderne" },
  { family: "Bebas Neue", style: "Capitales hautes" },
  { family: "Playfair Display", style: "Élégante à empattements" },
  { family: "Lora", style: "Classique" },
] as const;

export type FontFamily = (typeof FONT_FAMILIES)[number]["family"];

/** Feuille de style Google Fonts pour une liste de familles */
export const googleFontsHref = (families: string[]) =>
  families.length
    ? `https://fonts.googleapis.com/css2?${[...new Set(families)]
        .map((f) => `family=${encodeURIComponent(f).replace(/%20/g, "+")}`)
        .join("&")}&display=swap`
    : null;
