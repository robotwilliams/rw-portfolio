import type { Metadata } from "next";

// The page itself is a client component, so this is set here
export const metadata: Metadata = {
  title: "Buttons",
  robots: { index: false },
};

export default function ButtonsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
