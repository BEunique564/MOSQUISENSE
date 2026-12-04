import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MosquiSense AI — Research Dashboard, Sadar Cantt",
  description:
    "Research prototype for mosquito surveillance and outbreak-risk forecasting in Sadar Cantt, Lucknow. Predictions are heuristic and not validated for public-health action.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 antialiased">{children}</body>
    </html>
  );
}
