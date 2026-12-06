"use server";

import { headers } from "next/headers";
import { getPayloadClient } from "@/lib/catalog";

export type InterestResult = { ok: true } | { ok: false; error: string };

/* Anti-spam simple : 5 demandes max par adresse IP toutes les 10 minutes (mémoire du serveur) */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function tooMany(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear(); // garde-fou mémoire
  return recent.length > MAX_PER_WINDOW;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** « Ça m'intéresse » : enregistre une demande visible dans l'atelier */
export async function registerInterest(formData: FormData): Promise<InterestResult> {
  // Champ piège invisible : rempli = robot
  if (String(formData.get("website") ?? "").trim()) return { ok: true };

  const productId = Number(formData.get("productId"));
  const fabric = String(formData.get("fabric") ?? "").trim().slice(0, 120);
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 200);

  if (!Number.isInteger(productId) || productId <= 0) return { ok: false, error: "Création introuvable." };
  if (email && !EMAIL_RE.test(email)) return { ok: false, error: "Cette adresse e-mail ne semble pas valide." };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
  if (tooMany(ip)) return { ok: false, error: "Trop de demandes d'un coup, réessayez dans quelques minutes." };

  const payload = await getPayloadClient();

  // Seulement pour une création publiée, et un tissu qui existe vraiment
  const product = await payload
    .findByID({ collection: "products", id: productId, depth: 0, overrideAccess: false })
    .catch(() => null);
  if (!product || product._status !== "published") return { ok: false, error: "Création introuvable." };
  const fabricName = product.fabrics?.some((f) => f.name === fabric) ? fabric : undefined;

  // Même e-mail, même création, même tissu, pas encore prévenu : on ne double pas
  if (email) {
    const { totalDocs } = await payload.count({
      collection: "interests",
      where: {
        and: [
          { product: { equals: productId } },
          { email: { equals: email } },
          { status: { equals: "new" } },
          ...(fabricName ? [{ fabric: { equals: fabricName } }] : []),
        ],
      },
    });
    if (totalDocs) return { ok: true };
  }

  await payload.create({
    collection: "interests",
    overrideAccess: true, // la création publique passe uniquement par ici
    data: { product: productId, fabric: fabricName, email: email || undefined, status: "new" },
  });
  return { ok: true };
}
