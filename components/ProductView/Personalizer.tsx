"use client";

import Image from "next/image";
import { useId, useState } from "react";
import type { Personalization } from "@/lib/catalog";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/site";
import styles from "./Personalizer.module.css";

type Kind = "motif" | "text" | "both";

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** Lin de l'aperçu (--ble, #E7D1B3) */
const LINEN = luminance("#E7D1B3");
/** Fil trop clair pour se lire seul sur le lin de l'aperçu (contraste < 3:1) : on lui ajoute un contour */
function isLight(hex: string) {
  const l = luminance(hex);
  return (Math.max(l, LINEN) + 0.05) / (Math.min(l, LINEN) + 0.05) < 3;
}
const KIND_LABELS: Record<Kind, string> = { motif: "Un motif", text: "Une écriture", both: "Les deux" };

/**
 * Broderie à l'achat : oui / non, puis motif, écriture ou les deux,
 * avec écriture et couleur de fil parmi la sélection de l'atelier, et un aperçu.
 * Les choix seront envoyés au panier à l'étape Stripe (champs « broderie_* »).
 */
export default function Personalizer({ options }: { options: Personalization }) {
  const { motifs, allowText, textLabel, maxLength, fonts, colors } = options;
  const kinds: Kind[] = [
    ...(motifs.length ? (["motif"] as const) : []),
    ...(allowText ? (["text"] as const) : []),
    ...(motifs.length && allowText ? (["both"] as const) : []),
  ];

  const [wanted, setWanted] = useState(false);
  const [kind, setKind] = useState<Kind>(kinds[0] ?? "text");
  const [motifId, setMotifId] = useState(motifs[0]?.id ?? null);
  const [text, setText] = useState("");
  const [fontId, setFontId] = useState(fonts[0]?.id ?? null);
  const [colorId, setColorId] = useState(colors[0]?.id ?? null);
  const id = useId();

  if (!kinds.length) return null;

  const withMotif = kind === "motif" || kind === "both";
  const withText = kind === "text" || kind === "both";
  const motif = motifs.find((m) => m.id === motifId) ?? motifs[0];
  const font = fonts.find((f) => f.id === fontId) ?? fonts[0];
  const color = colors.find((c) => c.id === colorId) ?? colors[0];
  const previewText = text.trim() || "Louise";

  return (
    <section className={styles.box} aria-labelledby={`${id}-title`}>
      <p id={`${id}-title`} className={styles.title}>
        <span aria-hidden="true">✎</span> Une broderie personnalisée&nbsp;?
      </p>

      <div className={styles.segmented} role="radiogroup" aria-labelledby={`${id}-title`}>
        <button type="button" role="radio" aria-checked={!wanted} className={!wanted ? styles.segActive : ""} onClick={() => setWanted(false)}>
          Non merci
        </button>
        <button type="button" role="radio" aria-checked={wanted} className={wanted ? styles.segActive : ""} onClick={() => setWanted(true)}>
          Oui, je la personnalise
        </button>
      </div>

      {wanted && (
        <div className={styles.options}>
          {/* Champs lus par le panier (étape Stripe) */}
          <input type="hidden" name="broderie_type" value={kind} />
          {withMotif && motif && <input type="hidden" name="broderie_motif" value={motif.id} />}
          {withText && <input type="hidden" name="broderie_texte" value={text} />}
          {withText && font && <input type="hidden" name="broderie_police" value={font.id} />}
          {color && <input type="hidden" name="broderie_couleur" value={color.id} />}

          {kinds.length > 1 && (
            <fieldset className={styles.field}>
              <legend>Que souhaitez-vous broder&nbsp;?</legend>
              <div className={styles.chips}>
                {kinds.map((k) => (
                  <button
                    key={k}
                    type="button"
                    className={`${styles.chip} ${k === kind ? styles.active : ""}`}
                    onClick={() => setKind(k)}
                    aria-pressed={k === kind}
                  >
                    {KIND_LABELS[k]}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {withMotif && motifs.length > 0 && (
            <fieldset className={styles.field}>
              <legend>
                Motif&nbsp;: <strong>{motif?.name}</strong>
              </legend>
              <div className={styles.motifs}>
                {motifs.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`${styles.motif} ${m.id === motif?.id ? styles.active : ""}`}
                    onClick={() => setMotifId(m.id)}
                    aria-pressed={m.id === motif?.id}
                  >
                    <span className={styles.motifImg}>
                      {m.image && <Image src={m.image.src} alt="" fill sizes="72px" />}
                    </span>
                    <span className={styles.motifName}>{m.name}</span>
                  </button>
                ))}
              </div>
              {motif?.description && <p className={styles.motifDesc}>{motif.description}</p>}
            </fieldset>
          )}

          {withText && (
            <>
              <div className={styles.field}>
                <label htmlFor={`${id}-text`}>{textLabel}</label>
                <div className={styles.textRow}>
                  <input
                    id={`${id}-text`}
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
            </>
          )}

          {colors.length > 0 && (
            <fieldset className={styles.field}>
              <legend>
                Couleur du fil&nbsp;: <strong>{color?.name}</strong>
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
            {withMotif && motif?.image && (
              <span className={styles.previewMotif}>
                <Image src={motif.image.src} alt={motif.name} fill sizes="80px" />
              </span>
            )}
            {withText && (
              <span
                className={`${styles.previewText} ${color && isLight(color.hex) ? styles.previewTextLight : ""}`}
                style={{ fontFamily: font ? `"${font.family}", cursive` : undefined, color: color?.hex }}
              >
                {previewText}
              </span>
            )}
          </div>
        </div>
      )}

      <p className={styles.special}>
        Une demande spéciale (autre motif, autre idée…)&nbsp;? Écrivez-moi sur Instagram&nbsp;:{" "}
        <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
          @{INSTAGRAM_HANDLE}
        </a>
      </p>
    </section>
  );
}
