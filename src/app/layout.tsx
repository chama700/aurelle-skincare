import type { Metadata, Viewport } from "next";
import { Montserrat, Open_Sans } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { SearchOverlay } from "@/components/layout/SearchOverlay";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { Loader, introScript } from "@/components/layout/Loader";
import { Toasts } from "@/components/layout/Toasts";
import { QuickView } from "@/components/product/QuickView";
import { SITE_URL } from "@/lib/site";
import { themeScript } from "@/lib/themes";
import { ThemeSwitcher } from "@/components/layout/ThemeSwitcher";

// Typefaces matched to yves-rocher.ma: Montserrat (headings, UI) + Open Sans (body copy)
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const openSans = Open_Sans({
  variable: "--font-opensans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const fontVars = [montserrat, openSans].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "AURELLE — Luxury Skincare, Formulated in Grasse",
    template: "%s — AURELLE",
  },
  description:
    "AURELLE creates sensorial, science-led skincare in Grasse, France. Discover 35 serums, creams, cleansers and rituals for calm, luminous skin.",
  keywords: ["luxury skincare", "vitamin C serum", "hyaluronic serum", "night cream", "mineral SPF", "Grasse", "AURELLE"],
  openGraph: {
    type: "website",
    siteName: "AURELLE",
    title: "AURELLE — Luxury Skincare, Formulated in Grasse",
    description: "Considered, sensorial skincare formulated in Grasse, France.",
    images: [{ url: "/images/hero.jpg", width: 2400, height: 1600, alt: "AURELLE serum on marble" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AURELLE — Luxury Skincare",
    description: "Considered, sensorial skincare formulated in Grasse, France.",
    images: ["/images/hero.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#f6f1e9",
};

// Some hosts (Netlify) inject an HTML comment into <head> after the HTML is rendered.
// React treats those extra nodes (the comment and the line break before it) as a hydration
// mismatch, so drop comments and whitespace-only text from <head> before hydration.
const hostCommentScript = `try{for(var n=document.head.firstChild;n;){var x=n.nextSibling;if(n.nodeType===8||(n.nodeType===3&&!n.nodeValue.trim()))n.remove();n=x}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={fontVars} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: hostCommentScript }} />
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <StoreProvider>
          <SmoothScroll>
            <a
              href="#main"
              className="eyebrow fixed left-4 top-4 z-[120] -translate-y-24 bg-ink px-4 py-3 text-ivory transition-transform focus:translate-y-0"
            >
              Skip to content
            </a>
            <Loader />
            <Header />
            <MobileMenu />
            <SearchOverlay />
            <CartDrawer />
            <QuickView />
            <main id="main">{children}</main>
            <Footer />
            <Toasts />
            <ThemeSwitcher />
          </SmoothScroll>
        </StoreProvider>
      </body>
    </html>
  );
}
