import type { Metadata } from "next";
import {Manrope,Tenor_Sans} from "next/font/google";
import "./styles.css";

const bodyFont=Manrope({variable:"--font-body",subsets:["latin"]});
const displayFont=Tenor_Sans({variable:"--font-display",weight:"400",subsets:["latin"]});

export const metadata: Metadata = {
  title: "Mister Clothing",
  description: "Private garment stock and catalogue workspace for Mister Clothing",
  robots: { index: false, follow: false }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${bodyFont.variable} ${displayFont.variable}`}>{children}</body></html>;
}
