import type { CollectionConfig } from "payload";
import { hiddenForCreatrice, isSuperAdmin, isSuperAdminField } from "../access.ts";

const THIRTY_DAYS = 60 * 60 * 24 * 30;

export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: "Compte", plural: "Comptes" },
  auth: {
    // Elle reste connectée 30 jours sur son téléphone / ordinateur
    tokenExpiration: THIRTY_DAYS,
    cookies: { sameSite: "Lax" },
  },
  admin: {
    hideAPIURL: true, // onglet « API » inutile pour la créatrice
    useAsTitle: "name",
    defaultColumns: ["name", "email", "role"],
    group: "Réglages",
    hidden: hiddenForCreatrice,
  },
  access: {
    // Le super admin voit tous les comptes, la créatrice seulement le sien
    read: ({ req: { user } }) => {
      if (!user) return false;
      if ((user as { role?: string }).role === "superadmin") return true;
      return { id: { equals: user.id } };
    },
    create: isSuperAdmin,
    update: ({ req: { user } }) => {
      if (!user) return false;
      if ((user as { role?: string }).role === "superadmin") return true;
      return { id: { equals: user.id } };
    },
    delete: isSuperAdmin,
  },
  hooks: {
    // Le tout premier compte créé est forcément le super admin
    beforeChange: [
      async ({ data, operation, req }) => {
        if (operation === "create") {
          const { totalDocs } = await req.payload.count({ collection: "users", req });
          if (totalDocs === 0) data.role = "superadmin";
        }
        return data;
      },
    ],
  },
  fields: [
    { name: "name", type: "text", label: "Prénom", required: true },
    {
      name: "role",
      type: "select",
      label: "Rôle",
      required: true,
      defaultValue: "creatrice",
      saveToJWT: true,
      options: [
        { label: "Créatrice", value: "creatrice" },
        { label: "Super admin (Oria)", value: "superadmin" },
      ],
      access: { create: isSuperAdminField, update: isSuperAdminField },
      admin: { position: "sidebar" },
    },
  ],
};
