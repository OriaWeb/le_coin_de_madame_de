import type { CollectionConfig } from "payload";
import { anyone, isLoggedIn } from "../access.ts";

/** Marchés et événements où la créatrice sera présente */
export const Markets: CollectionConfig = {
  slug: "markets",
  labels: { singular: "Marché", plural: "Mes marchés" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "date", "place"],
    group: "Mon atelier",
    description: "Le prochain marché à venir s'affiche automatiquement sur l'accueil.",
  },
  defaultSort: "date",
  access: { read: anyone, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  fields: [
    { name: "name", type: "text", label: "Nom du marché", required: true, admin: { placeholder: "ex. Marché de Noël" } },
    {
      type: "row",
      fields: [
        {
          name: "date",
          type: "date",
          label: "Date",
          required: true,
          admin: { width: "50%", date: { pickerAppearance: "dayOnly", displayFormat: "d MMMM yyyy" } },
        },
        { name: "hours", type: "text", label: "Horaires", admin: { width: "50%", placeholder: "ex. 9h – 18h" } },
      ],
    },
    { name: "place", type: "text", label: "Ville / lieu", admin: { placeholder: "ex. Place du marché, Arcachon" } },
    { name: "link", type: "text", label: "Lien (facultatif)", admin: { description: "Page de l'événement, Facebook…" } },
  ],
};
