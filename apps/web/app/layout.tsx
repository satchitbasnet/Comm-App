import "./styles.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "Comm",
  description: "Community-only social platform."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
