import type { Metadata } from "next";
import Link from "next/link";
import { BUSINESS_ADDRESS, CONTACT_EMAIL, EFFECTIVE_DATE, PUBLISHER, SITE_URL } from "./contact";
import { PolicyLinks } from "./policy-links";

// Public page: Google Play links to it as the app's privacy policy.
export const metadata: Metadata = {
  title: "Privacy Policy · Mister Clothing",
  description: "How the Mister Clothing app and the Mister Clothing catalogue portal handle your information.",
  robots: { index: true, follow: false }
};

export default function PrivacyPage() {
  return <main className="policy">
    <article className="policy-card">
      <p className="eyebrow">MISTER CLOTHING</p>
      <h1>Privacy Policy</h1>
      <p className="policy-meta">Effective {EFFECTIVE_DATE}</p>
      <p>This policy explains how information is handled in the <strong>Mister Clothing</strong> Android app and the catalogue portal at {SITE_URL} (together, &ldquo;the service&rdquo;).</p>

      <h2>Who we are</h2>
      <p>The service is run for <strong>Mister Clothing</strong>, which decides what information is used and why (&ldquo;we&rdquo;, &ldquo;us&rdquo;). The Mister Clothing app is developed and published on Google Play by <strong>{PUBLISHER}</strong> on behalf of Mister Clothing. Questions about this policy can go to either of us at the contact details below.</p>

      <h2>Who can use the service</h2>
      <p>The service is for Mister Clothing team members aged 18 or over. Accounts are created by the business owner; the public cannot sign up. The service is not meant for children, and we do not knowingly collect information about anyone under 18.</p>

      <h2>Information we collect</h2>
      <ul>
        <li><strong>Account details:</strong> your username, display name and team role.</li>
        <li><strong>Your password,</strong> stored only as a secure one-way hash (Argon2id). We never store it in plain text.</li>
        <li><strong>Stock information you add:</strong> product photos, descriptions, prices, quantities, tags and catalogues.</li>
        <li><strong>Activity records:</strong> important account and stock actions are logged with who did them and when, to keep the catalogue secure and accountable.</li>
        <li><strong>Technical information:</strong> your IP address is used briefly to limit repeated sign-in attempts and protect accounts.</li>
      </ul>

      <h2>Information that stays on your phone</h2>
      <ul>
        <li><strong>Contacts:</strong> if you choose &ldquo;Phone contacts&rdquo; when sharing, the app reads names and phone numbers on your phone so you can pick recipients. Contacts are never uploaded or stored by us.</li>
        <li><strong>Accessibility service:</strong> the app uses the Android AccessibilityService API for optional assisted WhatsApp sharing. It asks for your consent first, and you turn it on yourself as &ldquo;Mister stock sharing&rdquo; in Android Accessibility settings. It works only inside WhatsApp and WhatsApp Business, during a stock share you start. It reads the visible recipient, caption and Send button, detects when you tap Send so the next stock can open, and, with the phone contacts option, taps Send after checking the recipient&rsquo;s number. It does not read other apps, and nothing it reads is collected or leaves your phone. You can turn it off at any time in Android settings, and sharing works without it.</li>
        <li><strong>Shared photos</strong> are prepared in the app&rsquo;s private storage on your phone and deleted automatically afterwards.</li>
        <li><strong>Your sign-in session</strong> is kept encrypted in the app&rsquo;s private storage so you stay signed in. It is removed when you sign out or the session expires.</li>
      </ul>

      <h2>Cookies</h2>
      <p>We use a single, strictly necessary cookie to keep you signed in. We use no advertising, analytics or tracking cookies. See the <Link href="/cookies">Cookie Policy</Link>.</p>

      <h2>How we use information</h2>
      <p>Only to run the catalogue: signing you in, showing and organising stock, keeping accounts secure, and preparing photos and descriptions for you to share. We do not use your information for advertising or profiling, and the service contains no ads or analytics.</p>

      <h2>Sharing</h2>
      <p>We do not sell your information or share it with third parties for their own use. Our service providers process it only to run the service: Amazon Web Services (data stored in the Mumbai region, India) and Vercel (website hosting). When you share stock to WhatsApp or WhatsApp Business, you choose the recipient and the content is handled by WhatsApp under its own terms. We may disclose information if the law requires it.</p>

      <h2>Security</h2>
      <p>All connections use HTTPS. Passwords are hashed, sign-in sessions expire after 12 hours or when you sign out, and app data is not included in device backups. No system is perfectly secure, but we work to protect your information and will act promptly on any breach as the law requires.</p>

      <h2 id="delete">Keeping and deleting data</h2>
      <p>Account and stock data are kept while your account is active. The business owner can remove team accounts at any time. Security and audit records are kept for up to 400 days and encrypted backups for up to 35 days, then deleted automatically. To ask for your account and associated data to be deleted, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with your username. We will complete the request within 30 days. See <Link href="/delete-account">how to delete your account</Link> for what is deleted and what is kept.</p>

      <h2>Your rights</h2>
      <p>Under India&rsquo;s Digital Personal Data Protection Act, 2023 and other laws that apply to you, you can ask to see the personal data we hold about you, correct or update it, or have it deleted, and you can withdraw consent you have given (for example, by turning off the Accessibility service). Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and we will reply within 30 days. If you are not satisfied, you may complain to the Data Protection Board of India.</p>

      <h2>Changes</h2>
      <p>We will update this page if this policy changes and change the effective date above.</p>

      <h2>Contact</h2>
      <p>Mister Clothing{BUSINESS_ADDRESS ? `, ${BUSINESS_ADDRESS}` : ""}<br />App publisher: {PUBLISHER}<br />Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>

      <PolicyLinks current="/privacy" />
    </article>
  </main>;
}
