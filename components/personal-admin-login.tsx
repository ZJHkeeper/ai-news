"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldIcon, SparkIcon } from "./icons";

export function PersonalAdminLogin() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [generated, setGenerated] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function request(body: Record<string, string>) {
    setPending(true); setMessage("");
    try {
      const response = await fetch("/api/admin/personal-token", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "操作失败");
      return data;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "操作失败");
      return null;
    } finally { setPending(false); }
  }

  async function generate() {
    const data = await request({ action: "generate" });
    if (data) { setGenerated(data.token); setToken(data.token); setMessage(data.message); }
  }

  async function login(event: React.FormEvent) {
    event.preventDefault();
    const data = await request({ action: "login", token });
    if (data) router.refresh();
  }

  async function copy() {
    await navigator.clipboard.writeText(generated);
    setMessage("口令已复制到剪贴板");
  }

  return <main className="personal-login-page">
    <div className="personal-login-card">
      <span className="personal-login-icon"><ShieldIcon /></span>
      <span className="personal-eyebrow">PERSONAL CONSOLE</span>
      <h1>管理控制台</h1>
      <p>个人本地模式 · 口令仅保存在本机数据库</p>

      {generated && <div className="generated-token"><span>新管理口令（仅显示一次）</span><strong>{generated}</strong><button type="button" onClick={copy}>复制口令</button></div>}

      <form onSubmit={login}>
        <label htmlFor="personal-token">管理口令</label>
        <input id="personal-token" value={token} onChange={(event) => setToken(event.target.value)} type="password" autoComplete="current-password" placeholder="输入已保存的管理口令" required />
        <button className="personal-primary" disabled={pending} type="submit">{pending ? "处理中…" : "进入控制台"}</button>
      </form>
      <div className="personal-divider"><span>或</span></div>
      <button className="personal-generate" disabled={pending} type="button" onClick={generate}><SparkIcon /> 自动生成新管理口令</button>
      <small>生成新口令会使上一个自动生成的口令失效；环境变量口令仍可作为应急入口。</small>
      {message && <div className="personal-message">{message}</div>}
    </div>
    <style jsx global>{`
      .personal-login-page{min-height:calc(100vh - 72px);display:grid;place-items:center;padding:36px 18px;background:radial-gradient(circle at 50% 0,#ece7ff,transparent 42%),#f7f5f3}
      .personal-login-card{width:min(440px,100%);padding:38px;background:#fff;border:1px solid #e5e1e8;border-radius:24px;box-shadow:0 25px 70px rgba(36,27,68,.1);text-align:center}
      .personal-login-icon{display:grid;place-items:center;width:54px;height:54px;margin:0 auto 17px;border-radius:16px;background:#eee9ff;color:#7257e8}
      .personal-eyebrow{font-size:10px;font-weight:800;letter-spacing:.15em;color:#7257e8}.personal-login-card h1{margin:13px 0 7px;font-family:"Noto Serif SC","Songti SC",serif;font-size:31px}.personal-login-card>p{margin:0;color:#77717f;font-size:12px}
      .personal-login-card form{text-align:left;margin-top:26px}.personal-login-card label{display:block;margin-bottom:7px;font-size:11px;font-weight:700}.personal-login-card input{width:100%;padding:12px;border:1px solid #ddd8e1;border-radius:10px;outline:none}.personal-login-card input:focus{border-color:#7257e8;box-shadow:0 0 0 3px #eee9ff}
      .personal-primary,.personal-generate{width:100%;margin-top:12px;padding:12px;border:0;border-radius:10px;font-size:12px;font-weight:700;cursor:pointer}.personal-primary{color:#fff;background:#7257e8}.personal-generate{display:flex;align-items:center;justify-content:center;gap:7px;margin-top:0;color:#5b43bd;background:#eee9ff}.personal-generate svg{width:16px}.personal-primary:disabled,.personal-generate:disabled{opacity:.55;cursor:wait}
      .personal-divider{display:flex;align-items:center;gap:10px;margin:18px 0;color:#aaa4af;font-size:9px}.personal-divider:before,.personal-divider:after{content:"";height:1px;flex:1;background:#ece8ef}
      .personal-login-card>small{display:block;margin-top:13px;color:#aaa4af;font-size:9px;line-height:1.6}.personal-message{margin-top:14px;padding:9px;border-radius:8px;background:#f0ecff;color:#5b43bd;font-size:10px}
      .generated-token{margin-top:22px;padding:14px;border:1px solid #dcd3ff;border-radius:12px;background:#f8f6ff;text-align:left}.generated-token span{display:block;color:#756c82;font-size:9px}.generated-token strong{display:block;margin:7px 0;font-family:monospace;font-size:12px;word-break:break-all}.generated-token button{border:0;background:transparent;color:#6549d0;font-size:10px;font-weight:700;cursor:pointer;padding:0}
    `}</style>
  </main>;
}
