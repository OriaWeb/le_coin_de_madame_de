import type { CollectionConfig } from "payload";
import { anyone, isLoggedIn } from "../access.ts";

/** Motifs de broderie prédéfinis (coquillage, ancre…) que le client peut choisir */
export const Motifs: CollectionConfig = {
  slug: "motifs",
  labels: { singular: "Motif", plural: "Motifs" },
  admin: {
    hideAPIURL: true, // onglet « API » inutile pour la créatrice
    useAsTitle: "name",
    defaultColumns: ["image", "name", "active"],
    group: "Personnalisation",
    description: "Les motifs de broderie proposés aux clients, avec une photo et une petite description.",
  },
  defaultSort: "name",
  access: { read: anyone, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  fields: [
    {
      name: "name",
      type: "text",
      label: "Nom affiché aux clients",
      required: true,
      admin: { placeholder: "ex. Coquillage" },
    },
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      label: "Photo ou dessin du motif",
      required: true,
    },
    {
      name: "description",
      type: "textarea",
      label: "Description",
      admin: { placeholder: "ex. Petit coquillage brodé au point de tige, environ 4 cm." },
    },
    {
      name: "active",
      type: "checkbox",
      label: "Proposé aux clients",
      defaultValue: true,
      admin: { description: "Décochez pour le retirer du site sans le supprimer." },
    },
  ],
};
