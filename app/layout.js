import "./globals.css";

export const metadata = {
  title: "ADHD Symptom Self-Check | WHO ASRS-v1.1 Research Study",
  description:
    "Academic psychology research screening tool based on the standardized WHO Adult ADHD Self-Report Scale (ASRS-v1.1).",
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

