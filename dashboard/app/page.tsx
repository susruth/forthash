import { getChatGPTUser, chatGPTSignInPath } from "./chatgpt-auth";
import AuditWorkspace from "@/components/audit-workspace";
export const dynamic = "force-dynamic";
export default async function Home() {
  const user=await getChatGPTUser();
  if(!user)return <main className="signin"><div className="signin-card"><div className="brand-mark"><img src="/brand/Logo/FH_Cipher_Signal.svg" alt="FortHash" width="64" height="64"/></div><p className="eyebrow">FORTHASH / INTERNAL</p><h1>Audit workspace</h1><p>Sign in to access engagements, findings, and security reports.</p><a className="signin-button" href={chatGPTSignInPath("/")} target="_top">Sign in with ChatGPT</a><p className="signin-note">Access is limited to invited team members.</p></div></main>;
  return <AuditWorkspace user={{name:user.displayName,email:user.email}}/>;
}
