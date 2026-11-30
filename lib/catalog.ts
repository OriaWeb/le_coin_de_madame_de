import { getPayload } from "payload";
import config from "@payload-config";
import type { Media, Product } from "@/payload-types";

export const getPayloadClient = () => getPayload({ config });

/* ---------- Photos ---------- */
export type Photo = { src: string; alt: string };

/** URL relative d'une photo (taille demandée si elle existe), utilisable par next/image */
function toPhoto(media: number | Media | null | undefined, fallbackAlt: string, size?: "thumbnail" | "card" | "large"): Photo | null {
  if (!media || typeof media === "number") return null;
  const url = (size && media.sizes?.[size]?.url) || media.url;
  if (!url) return null;
  // Payload renvoie une URL absolue quand serverURL est défini : on garde le chemin
  const src = url.startsWith("http") ? new URL(url).pathname : url;
  return { src, alt: media.alt || fallbackAlt };
}

/* ---------- Ce dont le site a besoin ---------- */
export type FabricView = {
  id: string;
  name: string;
  available: boolean;
  price: number;
  photos: { card: Photo; large: Photo; thumb: Photo }[];
};

export type ProductView = {
  id: number;
  slug: string;
  name: string;
  /** Prix « à partir de » parmi les tissus disponibles */
  price: number;
  hasPriceRange: boolean;
  category: string | null;
  description: Product["description"];
  dimensions: string | null;
  care: string | null;
  fabrics: FabricView[];
  /** Tissus encore en vente */
  availableFabrics: FabricView[];
};

function toView(p: Product): ProductView {
  const fabrics: FabricView[] = (p.fabrics ?? []).map((f, i) => {
    const alt = `${p.name} — ${f.name}`;
    return {
      id: f.id ?? String(i),
      name: f.name,
      available: f.available !== false,
      price: f.price ?? p.price,
      photos: (f.photos ?? [])
        .map((m) => {
          const card = toPhoto(m, alt, "card");
          const large = toPhoto(m, alt, "large") ?? card;
          const thumb = toPhoto(m, alt, "thumbnail") ?? card;
          return card && large && thumb ? { card, large, thumb } : null;
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    };
  });
  const availableFabrics = fabrics.filter((f) => f.available && f.photos.length > 0);
  const prices = (availableFabrics.length ? availableFabrics : fabrics).map((f) => f.price);

  return {
    id: p.id,
    slug: p.slug ?? String(p.id),
    name: p.name,
    price: prices.length ? Math.min(...prices) : p.price,
    hasPriceRange: new Set(prices).size > 1,
    category: typeof p.category === "object" && p.category ? p.category.name : null,
    description: p.description,
    dimensions: p.dimensions ?? null,
    care: p.care ?? null,
    fabrics,
    availableFabrics,
  };
}

/** Créations publiées avec au moins un tissu disponible, les plus récentes d'abord */
export async function getAvailableProducts(limit?: number): Promise<ProductView[]> {
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "products",
    where: { _status: { equals: "published" } },
    sort: "-createdAt",
    depth: 2,
    limit: 100,
  });
  const available = docs.map(toView).filter((p) => p.availableFabrics.length > 0);
  return limit ? available.slice(0, limit) : available;
}

/**
 * Une création par son adresse.
 * `draft` (aperçu depuis l'atelier) : renvoie la dernière version enregistrée, même non publiée.
 */
export async function getProductBySlug(slug: string, { draft = false } = {}): Promise<ProductView | null> {
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "products",
    where: draft ? { slug: { equals: slug } } : { and: [{ slug: { equals: slug } }, { _status: { equals: "published" } }] },
    draft,
    overrideAccess: draft, // l'appelant a déjà vérifié que la personne est connectée
    depth: 2,
    limit: 1,
  });
  return docs[0] ? toView(docs[0]) : null;
}

/* ---------- Marchés ---------- */
export type MarketView = { day: string; name: string; place: string | null; hours: string | null };

/** Prochain marché à venir (aujourd'hui inclus) */
export async function getNextMarket(): Promise<MarketView | null> {
  const payload = await getPayloadClient();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const { docs } = await payload.find({
    collection: "markets",
    where: { date: { greater_than_equal: today.toISOString() } },
    sort: "date",
    limit: 1,
    depth: 0,
  });
  const m = docs[0];
  if (!m) return null;
  const day = new Date(m.date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Paris" });
  return { day: day.charAt(0).toUpperCase() + day.slice(1), name: m.name, place: m.place ?? null, hours: m.hours ?? null };
}
