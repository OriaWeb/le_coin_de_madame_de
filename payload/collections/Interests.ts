import type { CollectionConfig } from "payload";
import { isLoggedIn } from "../access.ts";

/**
 * Clients intéressés par une création (bouton « Ça m'intéresse » sur la fiche produit).
 * Créées uniquement par le site (action serveur, avec anti-spam) : personne ne peut en
 * créer directement par l'API publique.
 */
export const Interests: CollectionConfig = {
  slug: "interests",
  labels: { singular: "Client intéressé", plural: "Clients intéressés" },
  admin: {
    hideAPIURL: true, // onglet « API » inutile pour la créatrice
    useAsTitle: "summary",
    defaultColumns: ["product", "fabric", "email", "status", "createdAt"],
    group: "Mon atelier",
    description:
      "Les personnes qui ont cliqué « Ça m'intéresse » sur une création. Celles qui ont laissé leur e-mail veulent être prévenues de son retour.",
  },
  defaultSort: "-createdAt",
  access: {
    read: isLoggedIn,
    create: () => false,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  hooks: {
    beforeChange: [
      async ({ data, req }) => {
        // Titre lisible dans l'atelier : « Tote bag (Lin naturel) — marie@… »
        const productId = typeof data.product === "object" ? data.product?.id : data.product;
        let productName = "Création";
        if (productId) {
          const p = await req.payload.findByID({ collection: "products", id: productId, depth: 0, draft: true, req }).catch(() => null);
          if (p) productName = p.name;
        }
        data.summary = `${productName}${data.fabric ? ` (${data.fabric})` : ""} — ${data.email || "sans e-mail"}`;
        return data;
      },
    ],
  },
  fields: [
    {
      type: "row",
      fields: [
        { name: "product", type: "relationship", relationTo: "products", label: "Création", required: true, admin: { width: "60%" } },
        { name: "fabric", type: "text", label: "Tissu", admin: { width: "40%" } },
      ],
    },
    {
      type: "row",
      fields: [
        { name: "email", type: "email", label: "E-mail (pour la prévenir)", admin: { width: "60%" } },
        {
          name: "status",
          type: "select",
          label: "Suivi",
          defaultValue: "new",
          required: true,
          options: [
            { label: "Nouveau", value: "new" },
            { label: "Prévenu·e", value: "notified" },
          ],
          admin: { width: "40%" },
        },
      ],
    },
    { name: "summary", label: "création ou e-mail", type: "text", admin: { hidden: true } },
  ],
};
