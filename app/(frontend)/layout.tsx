import type { Metadata } from "next";
import { Lora, Nunito_Sans } from "next/font/google";
import Header from "@/components/Header/Header";
import AdminBar from "@/components/AdminBar/AdminBar";
import { headers } from "next/headers";
import { getPayloadClient } from "@/lib/catalog";
import "./globals.css";

const lora = Lora({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const nunitoSans = Nunito_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

// Pages rendues à chaque visite : ce que la créatrice publie dans l'atelier apparaît tout de suite
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Le coin de Madame de",
    template: "%s · Le coin de Madame de",
  },
  description: "Créations cousues main, mercerie et ateliers de couture au bord de la mer.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Créatrice connectée à l'atelier ? (lu côté serveur depuis le cookie de session)
  const payload = await getPayloadClient();
  const { user } = await payload.auth({ headers: await headers() }).catch(() => ({ user: null }));

  return (
    <html lang="fr" className={`${lora.variable} ${nunitoSans.variable}`}>
      <body>
        <Header />
        {children}
        {user && <AdminBar />}
      </body>
    </html>
  );
}
