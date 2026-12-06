import type { CollectionConfig } from "payload";
import { anyone, isLoggedIn } from "../access.ts";
import { FONT_FAMILIES } from "../fonts.ts";

/** Polices que le client peut choisir pour personnaliser une création */
export const Fonts: CollectionConfig = {
  slug: "fonts",
  labels: { singular: "Police", plural: "Polices" },
  admin: {
    hideAPIURL: true, // onglet « API » inutile pour la créatrice
    useAsTitle: "name",
    defaultColumns: ["name", "family", "active"],
    group: "Personnalisation",
    description: "Les écritures proposées aux clients pour personnaliser une création (prénom brodé, flocage…).",
  },
  defaultSort: "name",
  access: { read: anyone, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  fields: [
    {
      name: "name",
      type: "text",
      label: "Nom affiché aux clients",
      required: true,
      admin: { placeholder: "ex. Attachée" },
    },
    {
      name: "family",
      type: "select",
      label: "Écriture",
      required: true,
      options: FONT_FAMILIES.map((f) => ({ label: `${f.family} — ${f.style}`, value: f.family })),
    },
    {
      name: "preview",
      type: "ui",
      admin: { components: { Field: "/payload/admin/FontPreview#FontPreview" } },
    },
    {
      name: "active",
      type: "checkbox",
      label: "Proposée aux clients",
      defaultValue: true,
      admin: { description: "Décochez pour la retirer du site sans la supprimer." },
    },
  ],
};
