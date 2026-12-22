import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/sora";
import "@fontsource/jetbrains-mono/latin-400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Salesforce Coding Guidelines | CloudKaptan",
  description:
    "Browse Salesforce engineering practices, sample code and review checklists. CloudKaptan demonstration edition.",
  robots: { index: false, follow: false },
  icons: { icon: (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + "/icon.png" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
