import Link from "next/link";

// Links between the public legal pages. Shown on each page and on the sign-in screen.
export const POLICY_PAGES = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/cookies", label: "Cookie Policy" },
  { href: "/terms", label: "Terms of Use" },
  { href: "/delete-account", label: "Delete account" }
] as const;

export function PolicyLinks({ current }: { current?: string }) {
  return <nav className="policy-links" aria-label="Legal">
    {POLICY_PAGES.map(page => page.href === current
      ? <span key={page.href} aria-current="page">{page.label}</span>
      : <Link key={page.href} href={page.href}>{page.label}</Link>)}
  </nav>;
}
