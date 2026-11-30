import type { FieldHook } from "payload";

/** « Tote bag en lin ! » → « tote-bag-en-lin » */
export const slugify = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** Remplit l'adresse de la page à partir du nom, si elle est vide */
export const slugFromField =
  (source: string): FieldHook =>
  ({ value, data }) => {
    if (typeof value === "string" && value.trim()) return slugify(value);
    const from = data?.[source];
    return typeof from === "string" ? slugify(from) : value;
  };
