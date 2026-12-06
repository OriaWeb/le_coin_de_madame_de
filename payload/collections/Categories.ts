import type { CollectionConfig } from "payload";
import { anyone, isLoggedIn } from "../access.ts";
import { slugFromField } from "../slugify.ts";

export const Categories: CollectionConfig = {
  slug: "categories",
  labels: { singular: "Catégorie", plural: "Catégories" },
  admin: {
    hideAPIURL: true, // onglet « API » inutile pour la créatrice
    useAsTitle: "name",
    group: "Réglages",
    description: "Pour ranger les créations dans la boutique (broderie, flocage, couture…).",
  },
  access: { read: anyone, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  fields: [
    { name: "name", type: "text", label: "Nom", required: true },
    {
      name: "slug",
      type: "text",
      label: "Adresse",
      unique: true,
      index: true,
      admin: { position: "sidebar", description: "Remplie automatiquement." },
      hooks: { beforeValidate: [slugFromField("name")] },
    },
  ],
};
