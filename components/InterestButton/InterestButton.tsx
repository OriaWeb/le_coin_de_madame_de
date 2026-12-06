"use client";

import { useEffect, useId, useState, useTransition } from "react";
import { registerInterest } from "@/app/(frontend)/boutique/actions";
import styles from "./InterestButton.module.css";

type Props = {
  productId: number;
  fabric?: string;
  /** Mise en avant quand la pièce est épuisée */
  emphasis?: boolean;
};

const storageKey = (productId: number, fabric?: string) => `interest:${productId}:${fabric ?? ""}`;

/** « ♡ Ça m'intéresse » + e-mail facultatif pour être prévenu·e du retour */
export default function InterestButton({ productId, fabric, emphasis = false }: Props) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const emailId = useId();

  // Déjà signalé sur cet appareil (pour ce tissu)
  useEffect(() => {
    try {
      setDone(localStorage.getItem(storageKey(productId, fabric)) === "1");
    } catch {
      setDone(false);
    }
    setOpen(false);
    setError(null);
  }, [productId, fabric]);

  const submit = (formData: FormData) => {
    setError(null);
    startTransition(async () => {
      const res = await registerInterest(formData);
      if (!res.ok) return setError(res.error);
      setDone(true);
      try {
        localStorage.setItem(storageKey(productId, fabric), "1");
      } catch {}
    });
  };

  if (done) {
    return (
      <p className={styles.done} role="status">
        <span aria-hidden="true">♥</span> C&apos;est noté, merci&nbsp;!
      </p>
    );
  }

  if (!open) {
    return (
      <button type="button" className={`${styles.trigger} ${emphasis ? styles.emphasis : ""}`} onClick={() => setOpen(true)}>
        <span aria-hidden="true">♡</span> Ça m&apos;intéresse
      </button>
    );
  }

  return (
    <form action={submit} className={styles.form}>
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="fabric" value={fabric ?? ""} />
      {/* Piège à robots, invisible pour les humains */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className={styles.trap} aria-hidden="true" />

      <label htmlFor={emailId} className={styles.label}>
        Votre e-mail <small>(facultatif, pour être prévenu·e de son retour)</small>
      </label>
      <div className={styles.row}>
        <input id={emailId} type="email" name="email" placeholder="prenom@exemple.fr" autoComplete="email" maxLength={200} />
        <button type="submit" disabled={pending}>
          {pending ? "Envoi…" : "Envoyer"}
        </button>
      </div>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <p className={styles.legal}>Votre e-mail sert uniquement à vous prévenir pour cette création.</p>
    </form>
  );
}
