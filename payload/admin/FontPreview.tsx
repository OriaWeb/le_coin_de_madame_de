"use client";

import { useFormFields } from "@payloadcms/ui";
import { googleFontsHref } from "../fonts.ts";

/* Aperçu de la police choisie, directement dans le formulaire */
export function FontPreview() {
  const family = useFormFields(([fields]) => fields.family?.value) as string | undefined;
  const name = useFormFields(([fields]) => fields.name?.value) as string | undefined;
  if (!family) return null;
  const href = googleFontsHref([family]);

  return (
    <div className="mdd-font-preview">
      {href && <link rel="stylesheet" href={href} />}
      <span className="mdd-font-preview__label">Aperçu</span>
      <span className="mdd-font-preview__sample" style={{ fontFamily: `"${family}", cursive` }}>
        {name?.trim() || "Louise"} ✿ Lorem ipsum
      </span>
    </div>
  );
}
