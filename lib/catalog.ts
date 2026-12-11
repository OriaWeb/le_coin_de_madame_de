import { getPayload } from "payload";
import config from "@payload-config";
import type { Font, Media, Motif, Product, ThreadColor } from "@/payload-types";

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
  /** Pièces restantes ; à 0 le tissu reste affiché « épuisé, peut revenir » */
  stock: number;
  available: boolean;
  price: number;
  photos: { card: Photo; large: Photo; thumb: Photo }[];
};

export type FontOption = { id: number; name: string; family: string };
export type ColorOption = { id: number; name: string; hex: string };
export type MotifOption = { id: number; name: string; description: string | null; image: Photo | null };
/** Broderie proposée à l'achat : un motif, une écriture, ou les deux */
export type Personalization = {
  /** Motifs prédéfinis (vide = pas de motif possible) */
  motifs: MotifOption[];
  /** Le client peut écrire un texte */
  allowText: boolean;
  /** Question posée pour le texte (ex. « Prénom à broder ») */
  textLabel: string;
  maxLength: number;
  fonts: FontOption[];
  colors: ColorOption[];
};

export type ProductView = {
  id: number;
  slug: string;
  name: string;
  /** Prix « à partir de » parmi les tissus en stock (ou tous si tout est épuisé) */
  price: number;
  hasPriceRange: boolean;
  category: string | null;
  themes: string[];
  description: Product["description"];
  dimensions: string | null;
  care: string | null;
  /** Tissus qui ont au moins une photo (en stock ou non) */
  fabrics: FabricView[];
  /** Tissus encore en stock */
  availableFabrics: FabricView[];
  /** Plus aucun tissu en stock : la création reste visible, « peut revenir » */
  soldOut: boolean;
  personalization: Personalization | null;
};

const isObj = <T,>(v: number | T | null | undefined): v is T => typeof v === "object" && v !== null;

function toView(p: Product): ProductView {
  const fabrics: FabricView[] = (p.fabrics ?? [])
    .map((f, i) => {
      const alt = `${p.name} — ${f.name}`;
      // Anciennes fiches sans stock : on se fie à « disponible »
      const stock = typeof f.stock === "number" ? Math.max(0, f.stock) : f.available === false ? 0 : 1;
      return {
        id: f.id ?? String(i),
        name: f.name,
        stock,
        available: stock > 0,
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
    })
    .filter((f) => f.photos.length > 0);
  const availableFabrics = fabrics.filter((f) => f.available);
  const prices = (availableFabrics.length ? availableFabrics : fabrics).map((f) => f.price);

  return {
    id: p.id,
    slug: p.slug ?? String(p.id),
    name: p.name,
    price: prices.length ? Math.min(...prices) : p.price,
    hasPriceRange: new Set(prices).size > 1,
    category: isObj(p.category) ? p.category.name : null,
    themes: (p.themes ?? []).filter(isObj).map((t) => t.name),
    description: p.description,
    dimensions: p.dimensions ?? null,
    care: p.care ?? null,
    fabrics,
    availableFabrics,
    soldOut: fabrics.length > 0 && availableFabrics.length === 0,
    personalization: null,
  };
}

/**
 * Broderie proposée : les réglages de la fiche si la créatrice l'a personnalisée,
 * sinon ceux de la page « Broderie par défaut ». Motifs, écritures et couleurs
 * non choisis = tous les actifs.
 */
async function loadPersonalization(p: Product): Promise<Personalization | null> {
  if (!p.personalization?.enabled) return null;
  const payload = await getPayloadClient();
  const perso = p.personalization.custom
    ? p.personalization
    : await payload.findGlobal({ slug: "broderie", depth: 2 }).catch(() => null);
  if (!perso) return null;
  const allowMotif = perso.allowMotif !== false;
  const allowText = perso.allowText !== false;
  if (!allowMotif && !allowText) return null;

  const activeOr = async <T extends { active?: boolean | null }>(
    chosen: (number | T)[] | null | undefined,
    collection: "fonts" | "thread-colors" | "motifs",
  ): Promise<T[]> => {
    const picked = (chosen ?? []).filter(isObj).filter((d) => d.active !== false);
    if (picked.length) return picked;
    const { docs } = await payload.find({ collection, where: { active: { equals: true } }, sort: "name", limit: 100, depth: 1 });
    return docs as unknown as T[];
  };

  const motifs = allowMotif ? await activeOr<Motif>(perso.motifs, "motifs") : [];
  const fonts = allowText ? await activeOr<Font>(perso.fonts, "fonts") : [];
  const colors = await activeOr<ThreadColor>(perso.colors, "thread-colors");
  if (!motifs.length && !allowText) return null;

  return {
    motifs: motifs.map((m) => ({
      id: m.id,
      name: m.name,
      description: m.description?.trim() || null,
      image: toPhoto(m.image, m.name, "thumbnail"),
    })),
    allowText,
    textLabel: perso.textLabel?.trim() || "Texte à broder",
    maxLength: perso.maxLength && perso.maxLength > 0 ? perso.maxLength : 20,
    fonts: fonts.map((f) => ({ id: f.id, name: f.name, family: f.family })),
    colors: colors.map((c) => ({ id: c.id, name: c.name, hex: c.hex })),
  };
}

/**
 * Créations publiées pour la vitrine, les plus récentes d'abord ;
 * celles entièrement épuisées passent après (elles restent visibles : « peut revenir »).
 */
export async function getShopProducts(limit?: number): Promise<ProductView[]> {
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "products",
    where: { _status: { equals: "published" } },
    sort: "-createdAt",
    depth: 2,
    joins: false,
    limit: 100,
  });
  const products = docs.map(toView).filter((p) => p.fabrics.length > 0);
  const ordered = [...products.filter((p) => !p.soldOut), ...products.filter((p) => p.soldOut)];
  return limit ? ordered.slice(0, limit) : ordered;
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
    joins: false,
    limit: 1,
  });
  const doc = docs[0];
  if (!doc) return null;
  return { ...toView(doc), personalization: await loadPersonalization(doc) };
}

/* ---------- Événements (collection « markets ») ---------- */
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
