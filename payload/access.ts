import type { Access, FieldAccess } from "payload";

/** Rôles : la créatrice gère son contenu, le super admin (Oria) gère tout */
export type Role = "creatrice" | "superadmin";

type WithRole = { role?: Role | null } | null | undefined;
const roleOf = (user: unknown) => (user as WithRole)?.role;

export const isSuperAdmin: Access = ({ req: { user } }) => roleOf(user) === "superadmin";
export const isSuperAdminField: FieldAccess = ({ req: { user } }) => roleOf(user) === "superadmin";
export const isLoggedIn: Access = ({ req: { user } }) => Boolean(user);
export const anyone: Access = () => true;

/** Contenu publié pour le public, brouillons visibles une fois connecté */
export const publishedOrLoggedIn: Access = ({ req: { user } }) =>
  user ? true : { _status: { equals: "published" } };

/** Pour cacher un menu de l'atelier à la créatrice */
export const hiddenForCreatrice = ({ user }: { user: unknown }) => roleOf(user) !== "superadmin";
