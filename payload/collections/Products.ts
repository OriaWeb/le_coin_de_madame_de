import type { CollectionConfig } from "payload";
import { isLoggedIn, publishedOrLoggedIn } from "../access.ts";
import { slugFromField } from "../slugify.ts";

const SITE_URL = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:3000";

/**
 * Une « création » = un modèle, disponible dans un ou plusieurs tissus,
 * chacun avec son stock restant. À 0, le tissu reste affiché « épuisé, peut revenir ».
 */
export const Products: CollectionConfig = {
  slug: "products",
  labels: { singular: "Création", plural: "Mes créations" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "category", "price", "_status", "updatedAt"],
    listSearchableFields: ["name"],
    group: "Mon atelier",
    description: "Les créations en vente sur le site. Rien n'apparaît sur le site tant que vous n'avez pas cliqué sur « Publier ».",
    preview: (doc) => (doc?.slug ? `${SITE_URL}/boutique/${doc.slug}?apercu=1` : null),
  },
  versions: { drafts: true, maxPerDoc: 20 },
  defaultSort: "-createdAt",
  access: {
    read: publishedOrLoggedIn,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  fields: [
    {
      name: "name",
      type: "text",
      label: "Nom de la création",
      required: true,
      admin: { placeholder: "ex. Trousse coquillage" },
    },
    {
      type: "row",
      fields: [
        {
          name: "price",
          type: "number",
          label: "Prix (€)",
          required: true,
          min: 0,
          admin: { step: 0.5, width: "50%", description: "Le prix affiché sur le site." },
        },
        {
          name: "category",
          type: "relationship",
          relationTo: "categories",
          label: "Catégorie",
          admin: { width: "50%" },
        },
      ],
    },
    {
      name: "themes",
      type: "relationship",
      relationTo: "themes",
      hasMany: true,
      label: "Thèmes",
      admin: { description: "Facultatif. Univers ou occasions (Bord de mer, Noël, Naissance…), plusieurs possibles." },
    },
    {
      name: "fabrics",
      type: "array",
      label: "Tissus",
      labels: { singular: "Tissu", plural: "Tissus" },
      required: true,
      minRows: 1,
      admin: {
        description:
          "Un même modèle peut exister en plusieurs tissus, chacun avec son stock. Quand le stock arrive à 0, le tissu reste visible sur le site avec la mention « épuisé, peut revenir ».",
        initCollapsed: false,
        components: { RowLabel: "/payload/admin/FabricRowLabel#FabricRowLabel" },
      },
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "name",
              type: "text",
              label: "Nom du tissu",
              required: true,
              admin: { placeholder: "ex. Lin bleu poudre", width: "60%" },
            },
            {
              name: "stock",
              type: "number",
              label: "Stock restant",
              min: 0,
              defaultValue: 1,
              admin: { width: "40%", step: 1, description: "Nombre de pièces prêtes à vendre." },
            },
          ],
        },
        {
          name: "photos",
          type: "upload",
          relationTo: "media",
          hasMany: true,
          required: true,
          minRows: 1,
          label: "Photos dans ce tissu",
          admin: { description: "La première photo est celle affichée sur l'accueil. Glissez-les pour changer l'ordre." },
        },
        {
          name: "price",
          type: "number",
          label: "Prix si différent (€)",
          min: 0,
          admin: { step: 0.5, description: "Laissez vide pour garder le prix de la création." },
        },
        {
          // Calculé à partir du stock (gardé pour les filtres et la compatibilité)
          name: "available",
          type: "checkbox",
          defaultValue: true,
          admin: { hidden: true },
          hooks: {
            beforeChange: [({ siblingData }) => (typeof siblingData?.stock === "number" ? siblingData.stock > 0 : true)],
          },
        },
      ],
    },
    {
      name: "personalization",
      type: "group",
      label: "Personnalisation",
      admin: { description: "Le client choisit l'écriture et la couleur à l'achat, parmi celles de « Personnalisation »." },
      fields: [
        {
          name: "enabled",
          type: "checkbox",
          label: "Le client peut personnaliser cette création",
          defaultValue: false,
        },
        {
          type: "row",
          admin: { condition: (_, siblingData) => Boolean(siblingData?.enabled) },
          fields: [
            {
              name: "textLabel",
              type: "text",
              label: "Texte à demander au client",
              admin: { width: "60%", placeholder: "ex. Prénom à broder", description: "Laissez vide si le client choisit seulement l'écriture et la couleur." },
            },
            {
              name: "maxLength",
              type: "number",
              label: "Nombre de lettres max",
              min: 1,
              defaultValue: 12,
              admin: { width: "40%", step: 1 },
            },
          ],
        },
        {
          name: "fonts",
          type: "relationship",
          relationTo: "fonts",
          hasMany: true,
          label: "Écritures proposées",
          admin: {
            condition: (_, siblingData) => Boolean(siblingData?.enabled),
            description: "Laissez vide pour proposer toutes les écritures actives.",
          },
        },
        {
          name: "colors",
          type: "relationship",
          relationTo: "thread-colors",
          hasMany: true,
          label: "Couleurs proposées",
          admin: {
            condition: (_, siblingData) => Boolean(siblingData?.enabled),
            description: "Laissez vide pour proposer toutes les couleurs actives.",
          },
        },
      ],
    },
    {
      name: "description",
      type: "richText",
      label: "Description",
      admin: { description: "L'histoire de la pièce, comment elle est faite, à qui l'offrir…" },
    },
    {
      type: "row",
      fields: [
        {
          name: "dimensions",
          type: "text",
          label: "Dimensions",
          admin: { placeholder: "ex. 38 × 42 cm", width: "50%" },
        },
        {
          name: "care",
          type: "text",
          label: "Entretien",
          admin: { placeholder: "ex. Lavage à 30°, à l'envers", width: "50%" },
        },
      ],
    },
    {
      name: "interests",
      type: "join",
      collection: "interests",
      on: "product",
      label: "Clients intéressés",
      admin: {
        allowCreate: false,
        defaultColumns: ["fabric", "email", "status", "createdAt"],
        description: "Les personnes qui ont cliqué « Ça m'intéresse » sur cette création.",
      },
    },
    {
      name: "slug",
      type: "text",
      label: "Adresse de la page",
      unique: true,
      index: true,
      admin: { position: "sidebar", description: "Remplie automatiquement à partir du nom." },
      hooks: { beforeValidate: [slugFromField("name")] },
    },
  ],
};
