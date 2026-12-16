import "./globals.css";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://adhd-screening.vercel.app";

const SITE_TITLE = "ADHD Symptom Self-Check (WHO ASRS-v1.1)";
const SITE_DESCRIPTION =
  "A confidential 3-minute ADHD symptom self-check based on the standardized WHO Adult ADHD Self-Report Scale (ASRS-v1.1) for an academic psychology study. Get an instant personal summary.";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  icons: {
    icon: "/icon.svg",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "ADHD Symptom Self-Check",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-[#F0F4F9] text-slate-900 antialiased selection:bg-[#D3E3FD] selection:text-[#041E49]">
        {children}
      </body>
    </html>
  );
}
