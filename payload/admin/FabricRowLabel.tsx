"use client";

import { useRowLabel } from "@payloadcms/ui";

type Fabric = { name?: string; stock?: number | null };

/* Titre de chaque tissu dans le formulaire : « Lin bleu poudre · 3 en stock » */
export function FabricRowLabel() {
  const { data, rowNumber } = useRowLabel<Fabric>();
  const name = data?.name?.trim() || `Tissu ${(rowNumber ?? 0) + 1}`;
  const stock = typeof data?.stock === "number" ? data.stock : null;

  return (
    <span className="mdd-fabric-label">
      {name}
      {stock !== null && (
        <span className={stock > 0 ? "mdd-pill mdd-pill--ok" : "mdd-pill mdd-pill--off"}>
          {stock > 0 ? `${stock} en stock` : "épuisé · peut revenir"}
        </span>
      )}
    </span>
  );
}
