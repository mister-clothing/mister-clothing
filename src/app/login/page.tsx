import Link from "next/link";
import { redirect } from "next/navigation";
import { requireSession } from "@/auth/session";
import { AuthShell, Field } from "@/components/auth-shell";
import { PolicyLinks } from "../privacy/policy-links";

export default async function LoginPage({searchParams}:{searchParams:Promise<{error?:string;ready?:string;recovered?:string}>}) {
  const session = await requireSession();
  if (session) redirect("/stock");

  const query=await searchParams;
  return <AuthShell title="Welcome to the studio." subtitle="Sign in to keep the collection moving.">
    {query.error&&<p className="form-alert" role="alert">{query.error==="invalid"?"The username or password was not accepted.":"Sign-in is temporarily unavailable. Please try again shortly."}</p>}
    {query.ready&&<p className="form-success">Owner account created. Sign in with your new password.</p>}
    {query.recovered&&<p className="form-success">Owner password updated.</p>}
    <form className="auth-form" method="post" action="/api/auth/login">
      <Field label="Username" name="username" autoComplete="username" defaultValue="dikshit" />
      <Field label="Password" name="password" type="password" autoComplete="current-password" />
      <button className="button primary full" type="submit">Enter workspace →</button>
    </form>
    <Link className="quiet-link" href="/recover">Recover owner access</Link>
    <PolicyLinks />
  </AuthShell>;
}
