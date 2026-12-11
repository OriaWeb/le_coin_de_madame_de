import type { GlobalConfig } from "payload";
import { anyone, isLoggedIn } from "../access.ts";
import { embroideryFields } from "../fields/embroidery.ts";

/**
 * Broderie proposée par défaut sur toutes les créations où elle est activée.
 * Une création peut s'en écarter avec « Personnaliser pour cette création ».
 */
export const EmbroideryDefaults: GlobalConfig = {
  slug: "broderie",
  label: "Broderie par défaut",
  admin: {
    group: "Personnalisation",
    hideAPIURL: true, // onglet « API » inutile pour la créatrice
    description:
      "Ce que le client peut choisir quand une création propose la broderie. Réglé une fois ici, valable pour toutes les créations.",
  },
  access: { read: anyone, update: isLoggedIn },
  fields: embroideryFields(),
};
