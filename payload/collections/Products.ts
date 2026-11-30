import type { CollectionConfig } from "payload";
import { isLoggedIn, publishedOrLoggedIn } from "../access.ts";
import { slugFromField } from "../slugify.ts";

const SITE_URL = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:3000";

/**
 * Une « création » = un modèle, disponible dans un ou plusieurs tissus.
 * Quand un coupon est fini, la créatrice décoche « Disponible » sur ce tissu.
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
      name: "fabrics",
      type: "array",
      label: "Tissus",
      labels: { singular: "Tissu", plural: "Tissus" },
      required: true,
      minRows: 1,
      admin: {
        description:
          "Un même modèle peut exister en plusieurs tissus. Quand un coupon est fini, décochez « Disponible » : le reste de la création reste en vente.",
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
              name: "available",
              type: "checkbox",
              label: "Disponible",
              defaultValue: true,
              admin: { width: "40%", style: { alignSelf: "center" } },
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
