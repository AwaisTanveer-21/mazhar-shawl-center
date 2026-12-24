import "./globals.css";

export const metadata = {
  title: "Mazhar Shawl Center | Premium Shawls",
  description:
    "Discover premium shawls at Mazhar Shawl Center. Explore elegant designs and traditional craftsmanship.",
  applicationName: "Mazhar Shawl Center",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}