import "@/app/globals.css";

import { Providers } from "./providers";
import { Sonner } from "@kpi/ui";

export const metadata = {
  title: "KPISight",
  description: "Car dealership analytics",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="h-screen bg-[#0A0A0A]">
        <Providers>{children}</Providers>
        <Sonner />
      </body>
    </html>
  );
}