import type { CollectionConfig } from "payload";
import { anyone, isLoggedIn } from "../access.ts";

/** Couleurs (de fil, de flocage) que le client peut choisir */
export const ThreadColors: CollectionConfig = {
  slug: "thread-colors",
  labels: { singular: "Couleur", plural: "Couleurs" },
  admin: {
    hideAPIURL: true, // onglet « API » inutile pour la créatrice
    useAsTitle: "name",
    defaultColumns: ["name", "hex", "active"],
    group: "Personnalisation",
    description: "Les couleurs de fil ou de flocage proposées aux clients.",
  },
  defaultSort: "name",
  access: { read: anyone, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  fields: [
    {
      name: "name",
      type: "text",
      label: "Nom affiché aux clients",
      required: true,
      admin: { placeholder: "ex. Bleu marine" },
    },
    {
      name: "hex",
      type: "text",
      label: "Couleur",
      required: true,
      defaultValue: "#1F5C5C",
      validate: (value: unknown) =>
        typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? true : "Choisissez une couleur (format #RRGGBB).",
      admin: { components: { Field: "/payload/admin/ColorField#ColorField" } },
    },
    {
      name: "active",
      type: "checkbox",
      label: "Proposée aux clients",
      defaultValue: true,
      admin: { description: "Décochez pour la retirer du site sans la supprimer (fil épuisé…)." },
    },
  ],
};
