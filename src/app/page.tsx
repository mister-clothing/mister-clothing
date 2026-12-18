import { fixedIdentity } from "@/domain/security";

export default function Home() {
  return <main className="landing">
    <section className="brand-card">
      <p className="eyebrow">PRIVATE STOCK STUDIO</p>
      <div className="identity"><h1>{fixedIdentity.workspace}</h1></div>
      <p className="lede">Keep every style, quantity and catalogue ready for the next customer conversation.</p>
      <a className="button" href="/login">Sign in</a>
    </section>
  </main>;
}
