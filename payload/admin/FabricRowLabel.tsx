"use client";

import { useRowLabel } from "@payloadcms/ui";

type Fabric = { name?: string; available?: boolean };

/* Titre de chaque tissu dans le formulaire : « Lin bleu poudre · disponible » */
export function FabricRowLabel() {
  const { data, rowNumber } = useRowLabel<Fabric>();
  const name = data?.name?.trim() || `Tissu ${(rowNumber ?? 0) + 1}`;
  const available = data?.available !== false;

  return (
    <span className="mdd-fabric-label">
      {name}
      <span className={available ? "mdd-pill mdd-pill--ok" : "mdd-pill mdd-pill--off"}>
        {available ? "disponible" : "épuisé"}
      </span>
    </span>
  );
}
