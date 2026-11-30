/*
 * Produits — PROVISOIRE : données factices en attendant l'admin (Payload).
 * Photos libres de droits (licence Unsplash), à remplacer par celles de la créatrice.
 * La créatrice ne connaît pas le stock exact (dépend du coupon de tissu) : un produit est juste disponible ou non.
 */

export type Product = {
  slug: string;
  name: string;
  /** Le tissu fait la rareté : on l'affiche sous le nom */
  fabric: string;
  /** Prix en euros */
  price: number;
  /** Disponible à la vente. Sinon, il n'apparaît plus sur l'accueil */
  available: boolean;
  /** 1re photo = principale, 2e (facultative) = affichée au survol */
  images: { src: string; alt: string }[];
  /** Date d'ajout (ISO), pour trier les nouveautés */
  addedAt: string;
};

const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}`;

export const PRODUCTS: Product[] = [
  {
    slug: "tote-bag-lin-naturel",
    name: "Tote bag",
    fabric: "Lin naturel",
    price: 28,
    available: true,
    images: [
      { src: unsplash("1544816155-12df9643f363"), alt: "Tote bag en lin beige" },
      { src: unsplash("1617713211981-4e64ca81bdad"), alt: "Tote bag clair suspendu à une branche" },
    ],
    addedAt: "2026-11-27",
  },
  {
    slug: "tote-bag-fleurs-roses",
    name: "Tote bag fleuri",
    fabric: "Coton imprimé fleurs roses",
    price: 32,
    available: true,
    images: [{ src: unsplash("1660484858041-006fd83bcdd1"), alt: "Sac blanc à fleurs roses" }],
    addedAt: "2026-11-25",
  },
  {
    slug: "pochette-jardin-fleuri",
    name: "Pochette",
    fabric: "Coton jardin fleuri",
    price: 18,
    available: true,
    images: [
      { src: unsplash("1629804190724-ece12511fc74"), alt: "Pochette en tissu à fleurs blanches, vertes et jaunes" },
      { src: unsplash("1629804067153-230d04768846"), alt: "Détail du tissu fleuri blanc et vert" },
    ],
    addedAt: "2026-11-24",
  },
  {
    slug: "porte-cartes-jean",
    name: "Porte-cartes",
    fabric: "Jean recyclé, biais rouge",
    price: 14,
    available: true,
    images: [{ src: unsplash("1765384313799-38849bb19d7a"), alt: "Porte-cartes en jean bordé de rouge avec boutons" }],
    addedAt: "2026-11-22",
  },
  {
    slug: "coussin-lin-rouille",
    name: "Coussin",
    fabric: "Lin blanc et rouille",
    price: 35,
    available: true,
    images: [
      { src: unsplash("1611489704164-6f73c62bd810"), alt: "Coussins en lin blanc et rouille" },
      { src: unsplash("1611490135455-3a02bb9eb653"), alt: "Coussin blanc sur une table en bois" },
    ],
    addedAt: "2026-11-20",
  },
  {
    slug: "chouchou-satin-pastel",
    name: "Chouchou",
    fabric: "Satin pastel",
    price: 8,
    available: true,
    images: [{ src: unsplash("1606772016409-d4a55e32be6e"), alt: "Chouchous en satin rose, vert d’eau et lilas" }],
    addedAt: "2026-11-18",
  },
  {
    slug: "sac-cabas-vert-d-eau",
    name: "Sac cabas",
    fabric: "Toile vert d’eau",
    price: 39,
    available: true,
    images: [{ src: unsplash("1683148754073-cfa906017a10"), alt: "Sac cabas vert d’eau posé sur une chaise" }],
    addedAt: "2026-11-15",
  },
  {
    slug: "chouchou-satin-dore",
    name: "Chouchou",
    fabric: "Satin doré et chocolat",
    price: 8,
    available: true,
    images: [{ src: unsplash("1630081757603-a46d414be089"), alt: "Chouchous en satin doré, chocolat et ivoire" }],
    addedAt: "2026-11-12",
  },
  {
    // Épuisé : ne doit PAS apparaître sur l'accueil
    slug: "pochette-coeurs",
    name: "Pochette cœurs",
    fabric: "Coton imprimé cœurs",
    price: 18,
    available: false,
    images: [{ src: unsplash("1584684630046-119f805da2a5"), alt: "Pochette imprimée de cœurs noirs et blancs" }],
    addedAt: "2026-11-28",
  },
];

/** Produits en vente, du plus récent au plus ancien */
export function getAvailableProducts(limit?: number): Product[] {
  const available = PRODUCTS.filter((p) => p.available).sort((a, b) => b.addedAt.localeCompare(a.addedAt));
  return limit ? available.slice(0, limit) : available;
}

export const formatPrice = (price: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: price % 1 ? 2 : 0 }).format(price);
