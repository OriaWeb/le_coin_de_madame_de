import path from "path";
import { fileURLToPath } from "url";
import { buildConfig } from "payload";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { fr } from "@payloadcms/translations/languages/fr";
import sharp from "sharp";

import { Users } from "./payload/collections/Users.ts";
import { EmbroideryDefaults } from "./payload/globals/EmbroideryDefaults.ts";
import { Media } from "./payload/collections/Media.ts";
import { Categories } from "./payload/collections/Categories.ts";
import { Products } from "./payload/collections/Products.ts";
import { Markets } from "./payload/collections/Markets.ts";
import { Themes } from "./payload/collections/Themes.ts";
import { Fonts } from "./payload/collections/Fonts.ts";
import { ThreadColors } from "./payload/collections/ThreadColors.ts";
import { Motifs } from "./payload/collections/Motifs.ts";
import { Interests } from "./payload/collections/Interests.ts";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || "",
  // L'espace de la créatrice : lecoindemadamede.fr/atelier
  routes: { admin: "/atelier" },
  admin: {
    user: Users.slug,
    dateFormat: "d MMMM yyyy",
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: " · Mon atelier",
      description: "L'atelier du coin de Madame de",
      icons: [{ rel: "icon", type: "image/png", url: "/logo.png" }],
    },
    components: {
      graphics: {
        Logo: "/payload/admin/Logo#Logo",
        Icon: "/payload/admin/Icon#Icon",
      },
      beforeDashboard: ["/payload/admin/Welcome#Welcome"],
      afterNavLinks: ["/payload/admin/ViewSiteLink#ViewSiteLink"],
    },
  },
  i18n: {
    supportedLanguages: { fr },
    fallbackLanguage: "fr",
    // Formulations plus simples que les traductions par défaut de Payload (« un(e) nouveau ou nouvelle »…)
    translations: {
      fr: {
        general: {
          createNew: "Ajouter",
          createNewLabel: "Ajouter : {{label}}",
          creatingNewLabel: "Nouveau : {{label}}",
          created: "Créé le",
          createdAt: "Créé le",
        },
        fields: {
          addNew: "Ajouter",
          addNewLabel: "Ajouter : {{label}}",
          chooseFromExisting: "Choisir dans mes photos",
          chooseLabel: "Choisir : {{label}}",
          newLabel: "Nouveau : {{label}}",
        },
      },
    },
  },
  collections: [Products, Markets, Interests, Motifs, Fonts, ThreadColors, Categories, Themes, Media, Users],
  globals: [EmbroideryDefaults],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || "",
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  // SQLite : un simple fichier, rien à installer sur o2switch, sauvegarde = copie du fichier
  db: sqliteAdapter({
    client: { url: process.env.DATABASE_URL || "file:./data/madame-de.db" },
  }),
  sharp,
});
