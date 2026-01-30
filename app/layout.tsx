import "./globals.css";

export const metadata = {
  title: "HybridTrader Dashboard",
  description: "Fundamentals-first day trading dashboard",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
