/*
 * Remplit la base locale avec des données de démonstration (PROVISOIRE) :
 * comptes de test, catégories, créations factices avec photos Unsplash, prochain marché.
 *
 *   npm run seed
 *
 * Sans danger si relancé : ne crée que ce qui manque.
 */
import { getPayload } from "payload";
import config from "../payload.config.ts";

const payload = await getPayload({ config });
const log = (msg: string) => payload.logger.info(`[seed] ${msg}`);

/* ---------- Comptes ---------- */
async function ensureUser(email: string | undefined, password: string | undefined, name: string, role: "superadmin" | "creatrice") {
  if (!email || !password) return log(`compte ${role} ignoré (variables SEED_* absentes du .env)`);
  const { totalDocs } = await payload.count({ collection: "users", where: { email: { equals: email } } });
  if (totalDocs) return log(`compte ${email} déjà présent`);
  await payload.create({ collection: "users", data: { email, password, name, role } });
  log(`compte ${role} créé : ${email}`);
}
// Le premier compte devient super admin quoi qu'il arrive (hook) : on crée Oria d'abord
await ensureUser(process.env.SEED_ADMIN_EMAIL, process.env.SEED_ADMIN_PASSWORD, "Oria", "superadmin");
await ensureUser(process.env.SEED_CREATRICE_EMAIL, process.env.SEED_CREATRICE_PASSWORD, "Lorem", "creatrice");

/* ---------- Catégories ---------- */
const categoryIds: Record<string, number> = {};
for (const name of ["Broderie", "Flocage", "Couture"]) {
  const found = await payload.find({ collection: "categories", where: { name: { equals: name } }, limit: 1 });
  categoryIds[name] = found.docs[0]?.id ?? (await payload.create({ collection: "categories", data: { name } })).id;
}

/* ---------- Photos ---------- */
async function uploadUnsplash(id: string, alt: string) {
  const filename = `unsplash-${id}.jpg`;
  const existing = await payload.find({ collection: "media", where: { filename: { equals: filename } }, limit: 1 });
  if (existing.docs[0]) return existing.docs[0].id;

  const res = await fetch(`https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&h=1400&q=80&fm=jpg`);
  if (!res.ok) throw new Error(`Téléchargement impossible : ${id} (${res.status})`);
  const data = Buffer.from(await res.arrayBuffer());
  const doc = await payload.create({
    collection: "media",
    data: { alt },
    file: { data, mimetype: "image/jpeg", name: filename, size: data.length },
  });
  return doc.id;
}

/* ---------- Description en texte riche (lorem) ---------- */
const paragraph = (text: string) => ({
  type: "paragraph",
  version: 1,
  direction: "ltr" as const,
  format: "" as const,
  indent: 0,
  textFormat: 0,
  children: [{ type: "text", version: 1, text, detail: 0, format: 0, mode: "normal", style: "" }],
});
const LOREM = {
  root: {
    type: "root",
    version: 1,
    direction: "ltr" as const,
    format: "" as const,
    indent: 0,
    children: [
      paragraph("Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."),
      paragraph("Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat."),
    ],
  },
};

/* ---------- Créations ---------- */
type SeedFabric = { name: string; available?: boolean; price?: number; photos: [string, string][] };
type SeedProduct = {
  name: string;
  price: number;
  category: string;
  dimensions?: string;
  care?: string;
  status?: "published" | "draft";
  fabrics: SeedFabric[];
};

const PRODUCTS: SeedProduct[] = [
  {
    name: "Chouchou",
    price: 8,
    category: "Couture",
    care: "Lavage à la main",
    fabrics: [
      { name: "Satin doré et chocolat", photos: [["1630081757603-a46d414be089", "Chouchous en satin doré, chocolat et ivoire"]] },
      { name: "Satin pastel", photos: [["1606772016409-d4a55e32be6e", "Chouchous en satin rose, vert d’eau et lilas"]] },
    ],
  },
  {
    name: "Sac cabas",
    price: 39,
    category: "Couture",
    dimensions: "40 × 35 cm",
    care: "Lavage à 30°",
    fabrics: [{ name: "Toile vert d’eau", photos: [["1683148754073-cfa906017a10", "Sac cabas vert d’eau posé sur une chaise"]] }],
  },
  {
    name: "Coussin",
    price: 35,
    category: "Couture",
    dimensions: "40 × 40 cm",
    care: "Housse lavable à 30°",
    fabrics: [
      {
        name: "Lin blanc et rouille",
        photos: [
          ["1611489704164-6f73c62bd810", "Coussins en lin blanc et rouille"],
          ["1611490135455-3a02bb9eb653", "Coussin blanc sur une table en bois"],
        ],
      },
    ],
  },
  {
    name: "Porte-cartes",
    price: 14,
    category: "Couture",
    dimensions: "11 × 8 cm",
    fabrics: [{ name: "Jean recyclé, biais rouge", photos: [["1765384313799-38849bb19d7a", "Porte-cartes en jean bordé de rouge avec boutons"]] }],
  },
  {
    name: "Pochette brodée",
    price: 18,
    category: "Broderie",
    dimensions: "20 × 14 cm",
    care: "Lavage à la main",
    fabrics: [
      {
        name: "Coton jardin fleuri",
        photos: [
          ["1629804190724-ece12511fc74", "Pochette en tissu à fleurs blanches, vertes et jaunes"],
          ["1629804067153-230d04768846", "Détail du tissu fleuri blanc et vert"],
        ],
      },
      // Coupon fini : visible dans l'atelier, plus proposé sur le site
      { name: "Coton imprimé cœurs", available: false, photos: [["1584684630046-119f805da2a5", "Pochette imprimée de cœurs noirs et blancs"]] },
    ],
  },
  {
    name: "Tote bag",
    price: 28,
    category: "Couture",
    dimensions: "38 × 42 cm",
    care: "Lavage à 30°, à l'envers",
    fabrics: [
      {
        name: "Lin naturel",
        photos: [
          ["1544816155-12df9643f363", "Tote bag en lin beige"],
          ["1617713211981-4e64ca81bdad", "Tote bag clair suspendu à une branche"],
        ],
      },
      { name: "Coton imprimé fleurs roses", price: 32, photos: [["1660484858041-006fd83bcdd1", "Sac blanc à fleurs roses"]] },
    ],
  },
  {
    // Brouillon : visible dans l'atelier, pas sur le site
    name: "Trousse coquillage",
    price: 22,
    category: "Broderie",
    status: "draft",
    fabrics: [{ name: "Lin bleu poudre", photos: [["1771409046893-d5c43a196743", "Fleurs roses et bleues brodées sur du lin"]] }],
  },
];

for (const p of PRODUCTS) {
  const { totalDocs } = await payload.find({ collection: "products", where: { name: { equals: p.name } }, draft: true, limit: 1, depth: 0 });
  if (totalDocs) {
    log(`création « ${p.name} » déjà présente`);
    continue;
  }
  const fabrics = [];
  for (const f of p.fabrics) {
    const photos = [];
    for (const [id, alt] of f.photos) photos.push(await uploadUnsplash(id, alt));
    fabrics.push({ name: f.name, available: f.available ?? true, price: f.price, photos });
  }
  await payload.create({
    collection: "products",
    draft: p.status === "draft",
    data: {
      name: p.name,
      price: p.price,
      category: categoryIds[p.category],
      dimensions: p.dimensions,
      care: p.care,
      description: LOREM,
      fabrics,
      _status: p.status ?? "published",
    },
  });
  log(`création « ${p.name} » ajoutée (${p.status ?? "published"})`);
}

/* ---------- Prochain marché ---------- */
const { totalDocs: markets } = await payload.count({ collection: "markets" });
if (!markets) {
  await payload.create({
    collection: "markets",
    data: { name: "Lorem ipsum dolor", date: "2026-12-05T12:00:00.000Z", hours: "9h – 18h", place: "Lorem ipsum" },
  });
  log("marché du 5 décembre ajouté");
}

log("terminé ✿");
process.exit(0);
