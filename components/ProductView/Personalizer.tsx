"use client";

import { useId, useState } from "react";
import type { Personalization } from "@/lib/catalog";
import styles from "./Personalizer.module.css";

/**
 * Personnalisation à l'achat : texte (facultatif selon la création), écriture et couleur,
 * avec un aperçu en direct. Les choix seront envoyés au panier à l'étape Stripe.
 */
export default function Personalizer({ options }: { options: Personalization }) {
  const { textLabel, maxLength, fonts, colors } = options;
  const [text, setText] = useState("");
  const [fontId, setFontId] = useState(fonts[0]?.id ?? null);
  const [colorId, setColorId] = useState(colors[0]?.id ?? null);
  const textId = useId();

  const font = fonts.find((f) => f.id === fontId) ?? fonts[0];
  const color = colors.find((c) => c.id === colorId) ?? colors[0];
  if (!font && !color && !textLabel) return null;

  const previewText = text.trim() || (textLabel ? "Louise" : font?.name || "Lorem");

  return (
    <section className={styles.box} aria-labelledby={`${textId}-title`}>
      <p id={`${textId}-title`} className={styles.title}>
        <span aria-hidden="true">✎</span> Personnalisez-la
      </p>

      {textLabel && (
        <div className={styles.field}>
          <label htmlFor={textId}>{textLabel}</label>
          <div className={styles.textRow}>
            <input
              id={textId}
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, maxLength))}
              maxLength={maxLength}
              placeholder="ex. Louise"
              autoComplete="off"
            />
            <span className={styles.counter} aria-live="polite">
              {text.length}/{maxLength}
            </span>
          </div>
        </div>
      )}

      {fonts.length > 0 && (
        <fieldset className={styles.field}>
          <legend>
            Écriture&nbsp;: <strong>{font?.name}</strong>
          </legend>
          <div className={styles.fonts}>
            {fonts.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`${styles.font} ${f.id === font?.id ? styles.active : ""}`}
                onClick={() => setFontId(f.id)}
                aria-pressed={f.id === font?.id}
                style={{ fontFamily: `"${f.family}", cursive` }}
              >
                {f.name}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {colors.length > 0 && (
        <fieldset className={styles.field}>
          <legend>
            Couleur&nbsp;: <strong>{color?.name}</strong>
          </legend>
          <div className={styles.colors}>
            {colors.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`${styles.color} ${c.id === color?.id ? styles.active : ""}`}
                onClick={() => setColorId(c.id)}
                aria-pressed={c.id === color?.id}
                aria-label={c.name}
                title={c.name}
              >
                <span style={{ background: c.hex }} />
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className={styles.preview} aria-label="Aperçu">
        <span className={styles.previewLabel}>Aperçu</span>
        <span
          className={styles.previewText}
          style={{ fontFamily: font ? `"${font.family}", cursive` : undefined, color: color?.hex }}
        >
          {previewText}
        </span>
      </div>
    </section>
  );
}
