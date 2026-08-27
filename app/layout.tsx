import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://corset-massage-spb.pages.dev"),
  title: "Корсет — студия массажа в Санкт-Петербурге",
  description: "Подберём массаж тела или лица под вашу задачу. Студия «Корсет» рядом с метро Лесная.",
  keywords: ["массаж Санкт-Петербург", "массаж Лесная", "студия массажа Выборгский район", "лимфодренажный массаж Санкт-Петербург"],
  openGraph: {
    title: "Корсет — массаж под вашу задачу",
    description: "Студия массажа тела и лица в Санкт-Петербурге. Подбор программы через WhatsApp.",
    locale: "ru_RU",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Корсет — студия массажа в Санкт-Петербурге",
    description: "Подберём массаж тела или лица под вашу задачу.",
  },
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

const localBusiness = {
  "@context": "https://schema.org",
  "@type": "HealthAndBeautyBusiness",
  name: "Студия массажа «Корсет»",
  telephone: "+7 911 924-11-66",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Санкт-Петербург",
    streetAddress: "улица Александра Матросова, 8к1",
    addressCountry: "RU",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body>{children}<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness) }} /></body></html>;
}
