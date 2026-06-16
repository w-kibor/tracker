import type { Metadata } from "next";
import { Outfit, Playfair_Display } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Prioritize - Calm & Minimalist Developer Workspace",
  description: "A premium, serene tracking dashboard for internships, software projects, hackathons, and local meetups built with Next.js and Supabase.",
  keywords: "productivity, tracker, developer workspace, internships, hackathons, meetups, roadmap",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} ${playfair.variable} scroll-smooth`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var stored = localStorage.getItem('prioritize_settings');
                  if (stored) {
                    var settings = JSON.parse(stored);
                    if (settings.theme) {
                      document.documentElement.setAttribute('data-theme', settings.theme);
                    }
                  }
                } catch (e) {}
              })();
            `
          }}
        />
      </head>
      <body className="font-sans bg-brand-cream text-neutral-800 antialiased selection:bg-brand-terracotta/20 selection:text-brand-earth min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
