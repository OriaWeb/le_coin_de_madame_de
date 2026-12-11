import Link from "next/link";

/* Fiche création, onglet Broderie : rappel que les réglages par défaut s'appliquent */
export function EmbroideryDefaultsNote() {
  return (
    <p className="mdd-note">
      Motifs, écritures et couleurs : ceux de la page{" "}
      <Link href="/atelier/globals/broderie">Broderie par défaut</Link>.
    </p>
  );
}
