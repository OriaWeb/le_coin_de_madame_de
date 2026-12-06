import type { CollectionConfig } from "payload";
import { anyone, isLoggedIn } from "../access.ts";
import { slugFromField } from "../slugify.ts";

/** Thèmes : univers ou occasions, en plus de la catégorie (une création peut en avoir plusieurs) */
export const Themes: CollectionConfig = {
  slug: "themes",
  labels: { singular: "Thème", plural: "Thèmes" },
  admin: {
    hideAPIURL: true, // onglet « API » inutile pour la créatrice
    useAsTitle: "name",
    group: "Réglages",
    description: "Univers ou occasions (Bord de mer, Noël, Naissance…). Une création peut avoir plusieurs thèmes, en plus de sa catégorie.",
  },
  access: { read: anyone, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  fields: [
    { name: "name", type: "text", label: "Nom", required: true, admin: { placeholder: "ex. Bord de mer" } },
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
