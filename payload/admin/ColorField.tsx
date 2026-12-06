"use client";

import { FieldLabel, useField } from "@payloadcms/ui";
import type { TextFieldClientComponent } from "payload";

/* Champ couleur avec la palette du système (sur téléphone : roue de couleurs) */
export const ColorField: TextFieldClientComponent = ({ path, field }) => {
  const { value, setValue, showError, errorMessage } = useField<string>({ path });
  const color = value && /^#[0-9a-f]{6}$/i.test(value) ? value : "#1f5c5c";

  return (
    <div className="field-type mdd-color-field">
      <FieldLabel label={field.label} path={path} required={field.required} />
      <div className="mdd-color-field__row">
        <input
          type="color"
          value={color}
          onChange={(e) => setValue(e.target.value.toUpperCase())}
          aria-label="Choisir la couleur"
        />
        <input
          type="text"
          value={value ?? ""}
          onChange={(e) => setValue(e.target.value)}
          placeholder="#1F5C5C"
          maxLength={7}
          aria-label="Code couleur"
        />
        <span className="mdd-color-field__sample" style={{ color }}>
          Lorem
        </span>
      </div>
      {showError && <p className="mdd-color-field__error">{errorMessage}</p>}
    </div>
  );
};
