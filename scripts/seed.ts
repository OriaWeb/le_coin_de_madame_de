/*
 * Remplit la base locale avec des données de démonstration (PROVISOIRE) :
 * comptes de test, catégories, créations factices avec photos Unsplash, prochain marché.
 *
 *   npm run seed
 *
 * Sans danger si relancé sur une base déjà utilisée : les comptes et les créations de démo
 * ne sont créés que si la base n'en contient aucun (on ne recrée jamais ce qui a été supprimé).
 * Si la synchronisation du schéma bloque : NODE_ENV=production npm run seed
 */
import { getPayload } from "payload";
import sharp from "sharp";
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
// Seulement sur une base vide. Le premier compte devient super admin (hook) : on crée Oria d'abord
if ((await payload.count({ collection: "users" })).totalDocs === 0) {
  await ensureUser(process.env.SEED_ADMIN_EMAIL, process.env.SEED_ADMIN_PASSWORD, "Oria", "superadmin");
  await ensureUser(process.env.SEED_CREATRICE_EMAIL, process.env.SEED_CREATRICE_PASSWORD, "Lorem", "creatrice");
} else log("comptes déjà présents : rien à créer");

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

const firstRun = (await payload.count({ collection: "products" })).totalDocs === 0;
if (!firstRun) log("créations déjà présentes : démo non recréée");
for (const p of firstRun ? PRODUCTS : []) {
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

/* ---------- Thèmes ---------- */
for (const name of ["Bord de mer", "Noël", "Naissance"]) {
  const { totalDocs } = await payload.count({ collection: "themes", where: { name: { equals: name } } });
  if (!totalDocs) await payload.create({ collection: "themes", data: { name } });
}

/* ---------- Personnalisation : écritures et couleurs ---------- */
const FONTS = [
  { name: "Attachée", family: "Dancing Script" },
  { name: "Calligraphie", family: "Great Vibes" },
  { name: "Ronde", family: "Fredoka" },
  { name: "Capitales", family: "Bebas Neue" },
] as const;
for (const f of FONTS) {
  const { totalDocs } = await payload.count({ collection: "fonts", where: { name: { equals: f.name } } });
  if (!totalDocs) await payload.create({ collection: "fonts", data: { ...f, active: true } });
}
const COLORS = [
  { name: "Bleu ardoise", hex: "#1F5C5C" },
  { name: "Bleu marine", hex: "#1E2F5C" },
  { name: "Rose poudré", hex: "#D99AA5" },
  { name: "Doré", hex: "#C9A24A" },
  { name: "Blanc cassé", hex: "#F3EFE6" },
  { name: "Rouge coquelicot", hex: "#C2382F" },
];
for (const c of COLORS) {
  const { totalDocs } = await payload.count({ collection: "thread-colors", where: { name: { equals: c.name } } });
  if (!totalDocs) await payload.create({ collection: "thread-colors", data: { ...c, active: true } });
}

/* ---------- Personnalisation : motifs de broderie (dessins de démo) ---------- */
const stitch = (paths: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 100 100">
    <rect width="100" height="100" fill="#EFE6D6"/>
    <g fill="none" stroke="#1F5C5C" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="3.2 1.6">${paths}</g>
  </svg>`;
const MOTIFS = [
  {
    name: "Coquillage",
    description: "Lorem ipsum dolor sit amet, coquillage brodé au point de tige (environ 4 cm).",
    svg: stitch('<path d="M50 78 L22 40 Q50 14 78 40 Z"/><path d="M50 78 L36 30 M50 78 L50 24 M50 78 L64 30"/><path d="M42 78 h16 v6 h-16 z"/>'),
  },
  {
    name: "Ancre",
    description: "Lorem ipsum dolor sit amet, petite ancre marine (environ 4 cm).",
    svg: stitch('<circle cx="50" cy="22" r="6"/><path d="M50 28 V80 M36 40 H64"/><path d="M24 62 Q30 82 50 80 Q70 82 76 62"/><path d="M24 62 l-4 6 M76 62 l4 6"/>'),
  },
  {
    name: "Étoile de mer",
    description: "Lorem ipsum dolor sit amet, étoile de mer aux branches arrondies.",
    svg: stitch('<path d="M50 16 L58 40 L84 40 L63 55 L71 80 L50 65 L29 80 L37 55 L16 40 L42 40 Z"/>'),
  },
  {
    name: "Cœur",
    description: "Lorem ipsum dolor sit amet, petit cœur tout simple, parfait pour une naissance.",
    svg: stitch('<path d="M50 80 C20 60 16 38 30 28 C40 21 48 28 50 34 C52 28 60 21 70 28 C84 38 80 60 50 80 Z"/>'),
  },
];
for (const m of MOTIFS) {
  const { totalDocs } = await payload.count({ collection: "motifs", where: { name: { equals: m.name } } });
  if (totalDocs) continue;
  const filename = `motif-${m.name.normalize("NFD").replace(/[^a-zA-Z]/g, "").toLowerCase()}.png`;
  const existing = await payload.find({ collection: "media", where: { filename: { equals: filename } }, limit: 1 });
  let imageId = existing.docs[0]?.id;
  if (!imageId) {
    const data = await sharp(Buffer.from(m.svg)).png().toBuffer();
    imageId = (await payload.create({
      collection: "media",
      data: { alt: `Motif brodé : ${m.name}` },
      file: { data, mimetype: "image/png", name: filename, size: data.length },
    })).id;
  }
  await payload.create({ collection: "motifs", data: { name: m.name, description: m.description, image: imageId, active: true } });
}
log("thèmes, motifs, écritures et couleurs prêts");

/* ---------- Démo : personnalisation et stocks variés ---------- */
async function updateDemo(name: string, change: (doc: Record<string, any>) => Record<string, unknown> | null) {
  const { docs } = await payload.find({ collection: "products", where: { name: { equals: name } }, limit: 1, depth: 0 });
  const doc = docs[0];
  if (!doc) return;
  const data = change(doc as Record<string, any>);
  if (data) {
    await payload.update({ collection: "products", id: doc.id, data: { ...data, _status: "published" } });
    log(`démo mise à jour : « ${name} »`);
  }
}
const themeId = async (name: string) => (await payload.find({ collection: "themes", where: { name: { equals: name } }, limit: 1 })).docs[0]?.id;

await updateDemo("Pochette brodée", (doc) =>
  doc.personalization?.enabled
    ? null
    : { personalization: { enabled: true, allowMotif: true, allowText: true, textLabel: "Prénom à broder", maxLength: 20 } },
);
await updateDemo("Tote bag", (doc) =>
  doc.personalization?.enabled
    ? null
    : {
        personalization: { enabled: true, allowMotif: false, allowText: true, textLabel: "Texte à broder", maxLength: 20 },
        fabrics: (doc.fabrics as Array<Record<string, unknown>>).map((f, i) => ({ ...f, stock: i === 0 ? 3 : 1 })),
      },
);
// Un modèle entièrement épuisé, pour montrer « peut revenir »
await updateDemo("Sac cabas", (doc) =>
  (doc.fabrics as Array<{ stock?: number }>).every((f) => f.stock === 0)
    ? null
    : { fabrics: (doc.fabrics as Array<Record<string, unknown>>).map((f) => ({ ...f, stock: 0 })) },
);
// Thèmes de démo
const mer = await themeId("Bord de mer");
const naissance = await themeId("Naissance");
await updateDemo("Pochette brodée", (doc) => (doc.themes?.length || !mer ? null : { themes: [mer] }));
await updateDemo("Coussin", (doc) => (doc.themes?.length || !naissance ? null : { themes: [naissance] }));

/* ---------- Prochain événement ---------- */
const today = new Date();
today.setHours(0, 0, 0, 0);
const { totalDocs: upcoming } = await payload.count({
  collection: "markets",
  where: { date: { greater_than_equal: today.toISOString() } },
});
if (!upcoming) {
  const date = new Date(today);
  date.setDate(date.getDate() + ((6 - date.getDay() + 7) % 7 || 7) + 7); // le samedi de la semaine suivante
  date.setHours(12);
  await payload.create({
    collection: "markets",
    data: { name: "Lorem ipsum dolor", date: date.toISOString(), hours: "9h – 18h", place: "Lorem ipsum" },
  });
  log(`événement de démo ajouté le ${date.toLocaleDateString("fr-FR")}`);
}

log("terminé ✿");
process.exit(0);
