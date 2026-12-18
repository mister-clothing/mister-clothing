import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, EFFECTIVE_DATE, PUBLISHER, SITE_URL } from "../privacy/contact";
import { PolicyLinks } from "../privacy/policy-links";

export const metadata: Metadata = {
  title: "Terms of Use · Mister Clothing",
  description: "Terms for using the Mister Clothing app and the Mister Clothing catalogue portal.",
  robots: { index: true, follow: false }
};

export default function TermsPage() {
  return <main className="policy">
    <article className="policy-card">
      <p className="eyebrow">MISTER CLOTHING</p>
      <h1>Terms of Use</h1>
      <p className="policy-meta">Effective {EFFECTIVE_DATE}</p>
      <p>These terms apply to the <strong>Mister Clothing</strong> Android app and the catalogue portal at {SITE_URL} (together, &ldquo;the service&rdquo;), run for Mister Clothing (&ldquo;we&rdquo;, &ldquo;us&rdquo;). The app is developed and published by {PUBLISHER} on behalf of Mister Clothing. By signing in, you agree to these terms.</p>

      <h2>1. Who may use the service</h2>
      <p>The service is a private business tool for Mister Clothing team members aged 18 or over. Accounts are created and removed by the business owner. You may use the service only for Mister Clothing business.</p>

      <h2>2. Your account</h2>
      <ul>
        <li>Keep your password private and do not share your account.</li>
        <li>You are responsible for what is done with your account. Tell the business owner straight away if you think someone else has used it.</li>
        <li>The business owner sets your role and can change or remove your access at any time, for example when you leave the team.</li>
      </ul>

      <h2>3. Acceptable use</h2>
      <p>You must not:</p>
      <ul>
        <li>try to access accounts, data or parts of the service you have not been given access to;</li>
        <li>interfere with, overload or try to break the security of the service;</li>
        <li>upload anything unlawful, harmful, or that you do not have the right to use;</li>
        <li>use the service or the stock you share to send spam, or to message people who have not agreed to hear from Mister Clothing.</li>
      </ul>

      <h2>4. Catalogue content</h2>
      <p>Stock photos, descriptions, prices and catalogues added to the service belong to Mister Clothing. You may share them only for Mister Clothing business. Prices and stock levels shown are for the team&rsquo;s reference and are confirmed separately with each customer.</p>

      <h2>5. Sharing to WhatsApp</h2>
      <p>The app helps you send stock to WhatsApp. WhatsApp is a separate service with its own terms, and you choose every recipient. The optional assisted sharing feature uses the Android Accessibility service only as described in the <Link href="/privacy">Privacy Policy</Link>; you can turn it off at any time. Check what you send. We are not responsible for messages delivered, delayed or blocked by WhatsApp.</p>

      <h2>6. Availability</h2>
      <p>We work to keep the service available and secure, but it is provided &ldquo;as is&rdquo; and may sometimes be unavailable for maintenance, updates or reasons outside our control. We may change or stop features at any time.</p>

      <h2>7. Liability</h2>
      <p>To the extent the law allows, we are not liable for indirect or consequential loss, or for loss caused by misuse of your account, by WhatsApp or other third-party services, or by events outside our reasonable control. Nothing in these terms limits liability that cannot be limited by law.</p>

      <h2>8. Ending access</h2>
      <p>The business owner may suspend or remove your account if you break these terms or no longer work with Mister Clothing. You may ask for your account to be deleted at any time; see <Link href="/delete-account">Delete account</Link>.</p>

      <h2>9. Privacy and cookies</h2>
      <p>How we handle information is explained in the <Link href="/privacy">Privacy Policy</Link> and the <Link href="/cookies">Cookie Policy</Link>.</p>

      <h2>10. Changes and governing law</h2>
      <p>We may update these terms and will change the effective date above when we do. Continuing to use the service means you accept the updated terms. These terms are governed by the laws of India.</p>

      <h2>11. Contact</h2>
      <p>Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with any questions about these terms.</p>

      <PolicyLinks current="/terms" />
    </article>
  </main>;
}
