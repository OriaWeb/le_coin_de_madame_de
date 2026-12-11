import type { Field } from "payload";

type Data = Record<string, unknown> | undefined;

/**
 * Réglages d'une broderie : types proposés, motifs, texte, écritures et couleurs.
 * Partagés entre la page « Broderie par défaut » et la fiche d'une création
 * (où ils n'apparaissent que si la créatrice personnalise cette création).
 */
export function embroideryFields(visible: (siblingData: Data) => boolean = () => true): Field[] {
  const show = (_: unknown, s: Data) => visible(s);
  const withMotif = (_: unknown, s: Data) => visible(s) && s?.allowMotif !== false;
  const withText = (_: unknown, s: Data) => visible(s) && s?.allowText !== false;

  return [
    {
      type: "row",
      admin: { condition: show },
      fields: [
        {
          name: "allowMotif",
          type: "checkbox",
          label: "Motif",
          defaultValue: true,
          admin: { width: "50%", description: "Le client choisit un motif prédéfini." },
        },
        {
          name: "allowText",
          type: "checkbox",
          label: "Écriture",
          defaultValue: true,
          admin: { width: "50%", description: "Le client écrit le texte de son choix." },
        },
      ],
    },
    {
      name: "motifs",
      type: "relationship",
      relationTo: "motifs",
      hasMany: true,
      label: "Motifs proposés",
      admin: { condition: withMotif, description: "Laissez vide pour proposer tous les motifs actifs." },
    },
    {
      type: "row",
      admin: { condition: withText },
      fields: [
        {
          name: "textLabel",
          type: "text",
          label: "Question posée au client",
          defaultValue: "Texte à broder",
          admin: { width: "60%", placeholder: "ex. Prénom à broder" },
        },
        {
          name: "maxLength",
          type: "number",
          label: "Nombre de caractères max",
          min: 1,
          defaultValue: 20,
          admin: { width: "40%", step: 1 },
        },
      ],
    },
    {
      name: "fonts",
      type: "relationship",
      relationTo: "fonts",
      hasMany: true,
      label: "Écritures proposées",
      admin: { condition: withText, description: "Laissez vide pour proposer toutes les écritures actives." },
    },
    {
      name: "colors",
      type: "relationship",
      relationTo: "thread-colors",
      hasMany: true,
      label: "Couleurs de fil proposées",
      admin: { condition: show, description: "Laissez vide pour proposer toutes les couleurs actives." },
    },
  ];
}
