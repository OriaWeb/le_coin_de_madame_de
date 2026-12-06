import path from "path";
import { fileURLToPath } from "url";
import type { CollectionConfig } from "payload";
import { anyone, isLoggedIn } from "../access.ts";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Photo", plural: "Mes photos" },
  admin: {
    hideAPIURL: true, // onglet « API » inutile pour la créatrice
    group: "Réglages",
    description: "Toutes les photos envoyées. Le plus simple est de les ajouter directement depuis une création.",
  },
  access: { read: anyone, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  upload: {
    // Photos gardées sur le serveur (o2switch), hors du dossier public
    staticDir: path.resolve(dirname, "../../media"),
    mimeTypes: ["image/*"],
    adminThumbnail: "thumbnail",
    focalPoint: true,
    imageSizes: [
      { name: "thumbnail", width: 300, height: 300, position: "centre" },
      { name: "card", width: 800, height: 800, position: "centre" },
      { name: "large", width: 1600 },
    ],
  },
  fields: [
    {
      name: "alt",
      type: "text",
      label: "Description de la photo",
      admin: {
        description: "Facultatif. Une phrase courte, par ex. « Trousse en lin bleu brodée d'un coquillage ».",
      },
    },
  ],
};
