import { useState, type FormEvent } from "react";
import type { AuthUser } from "../../api/auth";
import { createMandoub, sendMandoubCredentials } from "../../api/mandoub";
import { AdminLayout } from "../Layout/AdminLayout";

type Props = {
  user: AuthUser;
  activePath: string;
  onNavigate: (path: string) => void;
  onLogout: () => void;
};

function IconUserPlus({ size = 20, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <line x1="19" y1="8" x2="19" y2="14" />
      <line x1="16" y1="11" x2="22" y2="11" />
    </svg>
  );
}

export function MandoubCreatePanel({ user, activePath, onNavigate, onLogout }: Props) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{ id: number; email: string; referralCode: string; tempPassword: string } | null>(null);
  const [emailSending, setEmailSending] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await createMandoub({ fullName, email, phone, notes: notes || undefined });
      setSuccess({ id: result.id, email, referralCode: result.referralCode, tempPassword: result.tempPassword });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ã˜Â­Ã˜Â¯Ã˜Â« Ã˜Â®Ã˜Â·Ã˜Â£");
    } finally {
      setLoading(false);
    }
  }

  async function handleSendEmail() {
    if (!success) return;
    setEmailSending(true);
    setEmailError(null);
    try {
      await sendMandoubCredentials(success.id, {
        email: success.email,
        referralCode: success.referralCode,
        tempPassword: success.tempPassword,
      });
      setEmailSent(true);
    } catch (err) {
      setEmailError(err instanceof Error ? err.message : "Ã™ÂÃ˜Â´Ã™â€ž Ã˜Â§Ã™â€žÃ˜Â¥Ã˜Â±Ã˜Â³Ã˜Â§Ã™â€ž");
    } finally {
      setEmailSending(false);
    }
  }

  if (success) {
    return (
      <AdminLayout user={user} activePath={activePath} onNavigate={onNavigate} onLogout={onLogout} mainStyle={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ background: "#fff", borderRadius: 20, boxShadow: "0 6px 28px rgba(76,51,25,.10)", border: "1px solid #EDE5D8", padding: "28px 32px", maxWidth: 420, width: "100%", textAlign: "center" }}>
          <div style={{ width: 54, height: 54, borderRadius: "50%", background: "#dcfce7", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <h2 style={{ color: "#2C1A0E", fontWeight: 900, marginBottom: 4, fontSize: 17 }}>ØªÙ… Ø¥Ù†Ø´Ø§Ø¡ Ø­Ø³Ø§Ø¨ Ø§Ù„Ù…Ù†Ø¯ÙˆØ¨ Ø¨Ù†Ø¬Ø§Ø­</h2>
          <p style={{ color: "#9B8A7A", marginBottom: 18, fontSize: 12 }}>Ø£Ø±Ø³Ù„ Ø¨ÙŠØ§Ù†Ø§Øª Ø§Ù„Ø¯Ø®ÙˆÙ„ Ø§Ù„ØªØ§Ù„ÙŠØ© Ù„Ù„Ù…Ù†Ø¯ÙˆØ¨</p>
          <div style={{ border: "1px solid #EDE5D8", borderRadius: 14, overflow: "hidden", marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "11px 14px", borderBottom: "1px solid #EDE5D8" }}>
              <button type="button" title="Ù†Ø³Ø®" onClick={() => void navigator.clipboard.writeText(success.referralCode)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#9B8A7A", padding: 2, display: "flex" }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
              </button>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 15, fontWeight: 900, color: "#2C1A0E", letterSpacing: 2, direction: "ltr" }}>{success.referralCode}</span>
                <span style={{ fontSize: 12, color: "#9B8A7A", fontWeight: 600 }}>Ø±Ù…Ø² Ø§Ù„Ø¥Ø­Ø§Ù„Ø©</span>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "11px 14px" }}>
              <button type="button" title="Ù†Ø³Ø®" onClick={() => void navigator.clipboard.writeText(success.tempPassword)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#9B8A7A", padding: 2, display: "flex" }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
              </button>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 14, fontWeight: 800, color: "#2C1A0E", direction: "ltr" }}>{success.tempPassword}</span>
                <span style={{ fontSize: 12, color: "#9B8A7A", fontWeight: 600 }}>ÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ± Ø§Ù„Ù…Ø¤Ù‚ØªØ©</span>
              </div>
            </div>
          </div>
          <div style={{ marginBottom: 14 }}>
            {emailSent ? (
              <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 12, padding: "10px 14px", display: "flex", alignItems: "center", justifyContent: "space-between", direction: "rtl" }}>
                <span style={{ fontSize: 12, color: "#166534", fontWeight: 600 }}>{success.email}</span>
                <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#166534" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                  <span style={{ fontSize: 12, fontWeight: 700 }}>ØªÙ… Ø¥Ø±Ø³Ø§Ù„ Ø¨ÙŠØ§Ù†Ø§Øª Ø§Ù„Ø­Ø³Ø§Ø¨ Ø¥Ù„Ù‰</span>
                </div>
              </div>
            ) : (
              <button type="button" onClick={() => void handleSendEmail()} disabled={emailSending}
                style={{ width: "100%", padding: "10px 14px", background: "#fff", border: "1.5px solid #EDE5D8", borderRadius: 12, fontSize: 12, fontWeight: 700, cursor: emailSending ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", direction: "rtl" }}>
                <span style={{ color: "#9B8A7A", fontSize: 12 }}>{success.email}</span>
                <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#2C1A0E" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                  <span>{emailSending ? "Ø¬Ø§Ø±ÙŠ Ø§Ù„Ø¥Ø±Ø³Ø§Ù„..." : "Ø¥Ø±Ø³Ø§Ù„ Ø¨ÙŠØ§Ù†Ø§Øª Ø§Ù„Ø­Ø³Ø§Ø¨ Ø¥Ù„Ù‰"}</span>
                </div>
              </button>
            )}
            {emailError && <div style={{ marginTop: 5, fontSize: 11, color: "#dc2626", textAlign: "center" }}>{emailError}</div>}
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-outline-gold" type="button" onClick={() => onNavigate("/mandoubin")} style={{ flex: 1, padding: "10px 0", fontWeight: 700, fontSize: 13 }}>Ø§Ù„Ø¹ÙˆØ¯Ø© Ø¥Ù„Ù‰ Ø§Ù„Ù‚Ø§Ø¦Ù…Ø©</button>
            <button className="btn btn-gold" type="button" onClick={() => onNavigate(`/mandoubin/${success.id}`)} style={{ flex: 1, padding: "10px 0", fontWeight: 700, fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
              Ø¹Ø±Ø¶ Ù…Ù„Ù Ø§Ù„Ù…Ù†Ø¯ÙˆØ¨
            </button>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const inputStyle: React.CSSProperties = {
    width: "100%", height: 42, padding: "0 36px 0 12px",
    border: "1px solid #DDD3C5", borderRadius: 10,
    background: "#fff", fontSize: 13, color: "var(--rowad-text)",
    outline: "none", fontFamily: "inherit", direction: "rtl",
    boxSizing: "border-box", transition: "border-color .15s"
  };

  const labelStyle: React.CSSProperties = {
    display: "block", fontSize: 12, fontWeight: 700,
    color: "var(--rowad-brown)", marginBottom: 5
  };

  const iconInInput: React.CSSProperties = {
    position: "absolute", right: 11, top: "50%", transform: "translateY(-50%)",
    color: "var(--rowad-muted)", pointerEvents: "none"
  };

  return (
    <AdminLayout user={user} activePath={activePath} onNavigate={onNavigate} onLogout={onLogout}>
        <div style={{ maxWidth: 680 }}>
          <div style={{ borderRadius: 22, background: "rgba(255,255,255,.97)", border: "1px solid var(--rowad-border)", boxShadow: "0 8px 32px rgba(76,51,25,.07)", padding: "28px 32px" }}>

            {/* Card header */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 22 }}>
              <div style={{ width: 42, height: 42, borderRadius: 12, flexShrink: 0, background: "rgba(201,162,77,.12)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <IconUserPlus size={20} color="var(--rowad-gold-dark)" />
              </div>
              <div>
                <h2 style={{ color: "var(--rowad-brown-dark)", fontWeight: 900, fontSize: 17, margin: "0 0 2px" }}>Ã˜Â¥Ã˜Â¶Ã˜Â§Ã™ÂÃ˜Â© Ã™â€¦Ã™â€ Ã˜Â¯Ã™Ë†Ã˜Â¨ Ã˜Â¬Ã˜Â¯Ã™Å Ã˜Â¯</h2>
                <p style={{ color: "var(--rowad-muted)", fontSize: 12, margin: 0 }}>Ã˜Â£Ã˜Â¯Ã˜Â®Ã™â€ž Ã˜Â¨Ã™Å Ã˜Â§Ã™â€ Ã˜Â§Ã˜Âª Ã˜Â§Ã™â€žÃ™â€¦Ã™â€ Ã˜Â¯Ã™Ë†Ã˜Â¨ Ã˜Â§Ã™â€žÃ˜Â¬Ã˜Â¯Ã™Å Ã˜Â¯Ã˜Â© Ã™â€žÃ˜Â¥Ã˜Â¶Ã˜Â§Ã™ÂÃ˜ÂªÃ™â€¡ Ã˜Â¥Ã™â€žÃ™â€° Ã˜Â§Ã™â€žÃ™â€ Ã˜Â¸Ã˜Â§Ã™â€¦</p>
              </div>
            </div>

            {error && <div className="state-box error" style={{ marginBottom: 14 }}>{error}</div>}

            <form onSubmit={e => void handleSubmit(e)}>
              <div style={{ marginBottom: 14 }}>
                <label style={labelStyle}>Ã˜Â§Ã™â€žÃ˜Â§Ã˜Â³Ã™â€¦ Ã˜Â§Ã™â€žÃ™Æ’Ã˜Â§Ã™â€¦Ã™â€ž *</label>
                <div style={{ position: "relative" }}>
                  <input type="text" required value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Ã™â€¦Ã˜Â­Ã™â€¦Ã˜Â¯ Ã˜Â£Ã˜Â­Ã™â€¦Ã˜Â¯" style={inputStyle} />
                  <span style={iconInInput}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round"><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" /></svg></span>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                <div>
                  <label style={labelStyle}>Ã˜Â§Ã™â€žÃ˜Â¨Ã˜Â±Ã™Å Ã˜Â¯ Ã˜Â§Ã™â€žÃ˜Â¥Ã™â€žÃ™Æ’Ã˜ÂªÃ˜Â±Ã™Ë†Ã™â€ Ã™Å  *</label>
                  <div style={{ position: "relative" }}>
                    <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="mandoub@example.com" dir="ltr" style={{ ...inputStyle, textAlign: "left" }} />
                    <span style={iconInInput}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg></span>
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>Ã˜Â±Ã™â€šÃ™â€¦ Ã˜Â§Ã™â€žÃ™â€¡Ã˜Â§Ã˜ÂªÃ™Â *</label>
                  <div style={{ position: "relative" }}>
                    <input type="tel" required value={phone} onChange={e => setPhone(e.target.value)} placeholder="+96512345678" dir="ltr" style={{ ...inputStyle, textAlign: "left" }} />
                    <span style={iconInInput}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.44 2 2 0 0 1 3.59 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.09 6.09l.91-.91a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z" /></svg></span>
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={labelStyle}>Ã™â€¦Ã™â€žÃ˜Â§Ã˜Â­Ã˜Â¸Ã˜Â§Ã˜Âª (Ã˜Â§Ã˜Â®Ã˜ÂªÃ™Å Ã˜Â§Ã˜Â±Ã™Å )</label>
                <div style={{ position: "relative" }}>
                  <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Ã™â€¦Ã™â€žÃ˜Â§Ã˜Â­Ã˜Â¸Ã˜Â§Ã˜Âª Ã˜Â¯Ã˜Â§Ã˜Â®Ã™â€žÃ™Å Ã˜Â© Ã˜Â¹Ã™â€  Ã™â€¡Ã˜Â°Ã˜Â§ Ã˜Â§Ã™â€žÃ™â€¦Ã™â€ Ã˜Â¯Ã™Ë†Ã˜Â¨..." rows={3} style={{
                    width: "100%", padding: "9px 34px 9px 12px",
                    border: "1px solid #DDD3C5", borderRadius: 10,
                    background: "#fff", fontSize: 13, color: "var(--rowad-text)",
                    outline: "none", fontFamily: "inherit", direction: "rtl",
                    resize: "vertical", boxSizing: "border-box", minHeight: 72
                  }} />
                  <span style={{ position: "absolute", right: 11, top: 10, color: "var(--rowad-muted)", pointerEvents: "none" }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></svg>
                  </span>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 9, background: "#fefce8", border: "1px solid #F0D47A", borderRadius: 10, padding: "10px 13px", marginBottom: 20 }}>
                <span style={{ color: "var(--rowad-gold-dark)", flexShrink: 0 }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></svg>
                </span>
                <span style={{ fontSize: 12, color: "var(--rowad-brown)", fontWeight: 600 }}>
                  Ã˜Â³Ã™Å Ã˜Â­Ã˜ÂµÃ™â€ž Ã˜Â§Ã™â€žÃ™â€¦Ã™â€ Ã˜Â¯Ã™Ë†Ã˜Â¨ Ã˜ÂªÃ™â€žÃ™â€šÃ˜Â§Ã˜Â¦Ã™Å Ã˜Â§Ã™â€¹ Ã˜Â¹Ã™â€žÃ™â€° <strong style={{ color: "var(--rowad-gold-dark)" }}>4 Ã˜Â¯.Ã™Æ’</strong> Ã™â€¦Ã™Æ’Ã˜Â§Ã™ÂÃ˜Â£Ã˜Â© Ã™ÂÃ˜ÂªÃ˜Â­ Ã˜Â§Ã™â€žÃ˜Â­Ã˜Â³Ã˜Â§Ã˜Â¨ Ã™ÂÃ™Ë†Ã˜Â± Ã˜Â§Ã™â€žÃ˜Â¥Ã™â€ Ã˜Â´Ã˜Â§Ã˜Â¡.
                </span>
              </div>

              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                <button type="button" className="btn btn-outline-gold" onClick={() => onNavigate("/mandoubin")} style={{ padding: "10px 20px", fontSize: 13, fontWeight: 800, display: "flex", alignItems: "center", gap: 5 }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
                  Ã˜Â¥Ã™â€žÃ˜ÂºÃ˜Â§Ã˜Â¡
                </button>
                <button type="submit" className="btn btn-gold" disabled={loading} style={{ padding: "10px 24px", fontSize: 13, fontWeight: 800, display: "flex", alignItems: "center", gap: 5, minWidth: 130 }}>
                  {loading ? "Ã˜Â¬Ã˜Â§Ã˜Â±Ã™Å  Ã˜Â§Ã™â€žÃ˜Â¥Ã™â€ Ã˜Â´Ã˜Â§Ã˜Â¡..." : (<><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>Ã˜Â¥Ã™â€ Ã˜Â´Ã˜Â§Ã˜Â¡ Ã˜Â§Ã™â€žÃ˜Â­Ã˜Â³Ã˜Â§Ã˜Â¨</>)}
                </button>
              </div>
            </form>
          </div>
        </div>
    </AdminLayout>
  );
}
