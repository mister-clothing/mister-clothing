import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, EFFECTIVE_DATE, SITE_URL } from "../privacy/contact";
import { PolicyLinks } from "../privacy/policy-links";

export const metadata: Metadata = {
  title: "Cookie Policy · Mister Clothing",
  description: "The cookies used by the Mister Clothing app and the Mister Clothing catalogue portal.",
  robots: { index: true, follow: false }
};

export default function CookiePolicyPage() {
  return <main className="policy">
    <article className="policy-card">
      <p className="eyebrow">MISTER CLOTHING</p>
      <h1>Cookie Policy</h1>
      <p className="policy-meta">Effective {EFFECTIVE_DATE}</p>
      <p>This policy explains the cookies used by the catalogue portal at {SITE_URL} and inside the Mister Clothing Android app, which shows the same portal.</p>

      <h2>The short version</h2>
      <p>We use <strong>one cookie</strong>, and only to keep you signed in. We do not use advertising, analytics, social media or any other tracking cookies, and no third party sets cookies through our service.</p>

      <h2>What a cookie is</h2>
      <p>A cookie is a small text file a website stores in your browser or app so it can recognise you on your next request.</p>

      <h2>The cookie we use</h2>
      <div className="policy-table-wrap">
        <table className="policy-table">
          <thead><tr><th>Name</th><th>Purpose</th><th>Type</th><th>How long it lasts</th></tr></thead>
          <tbody>
            <tr>
              <td><code>g2w_session</code></td>
              <td>Keeps you signed in after you enter your username and password. It holds a random session code, not your password or personal details.</td>
              <td>Strictly necessary, first-party</td>
              <td>12 hours, or until you sign out</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>The cookie is marked <em>HttpOnly</em> (page scripts cannot read it), <em>Secure</em> (sent only over HTTPS) and <em>SameSite=Lax</em> (not sent with requests from other websites).</p>

      <h2>Your choices</h2>
      <p>Because this cookie is strictly necessary for signing in, it does not need your consent and there is nothing to opt out of. You can delete it at any time by signing out or clearing cookies in your browser, but you will need to sign in again. If you block it, you will not be able to sign in.</p>

      <h2>Other storage</h2>
      <p>The website uses no local storage for tracking. In the Android app, your sign-in session is kept encrypted in the app&rsquo;s private storage so you stay signed in between visits; it is removed when you sign out or it expires. See the <Link href="/privacy">Privacy Policy</Link> for everything the app keeps on your phone.</p>

      <h2>Changes</h2>
      <p>If we ever add another cookie, we will update this page first and, if the law requires it, ask for your consent before setting it.</p>

      <h2>Contact</h2>
      <p>Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with any questions about cookies.</p>

      <PolicyLinks current="/cookies" />
    </article>
  </main>;
}
