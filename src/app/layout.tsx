import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "HackDiscover — Find Hackathons Near You",
  description: "Discover hackathons happening near you and online. Browse, filter, bookmark, and enroll instantly with one-click registration.",
  keywords: "hackathon, hackathons, coding competition, developer events, tech events",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Navbar />
          <main>{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
