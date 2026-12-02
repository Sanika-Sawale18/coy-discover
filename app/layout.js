import "./globals.css";
import TabBar from "@/components/TabBar";

export const metadata = { title: "Coy Discover", description: "Swipe. Match only when it's mutual." };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <div className="app">
          <main className="screen">{children}</main>
          <TabBar />
        </div>
      </body>
    </html>
  );
}
