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
      setError(err instanceof Error ? err.message : "حدث خطأ");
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
      setEmailError(err instanceof Error ? err.message : "فشل الإرسال");
    } finally {
      setEmailSending(false);
    }
  }

  if (success) {
    return (
      <AdminLayout user={user} activePath={activePath} onNavigate={onNavigate} onLogout={onLogout} mainStyle={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{
            background: "rgba(255,255,255,.97)", borderRadius: 22,
            boxShadow: "0 8px 32px rgba(76,51,25,.10)", border: "1px solid var(--rowad-border)",
            padding: "36px 40px", maxWidth: 480, width: "100%", textAlign: "center"
          }}>
            <div style={{ width: 56, height: 56, borderRadius: "50%", background: "linear-gradient(135deg, #dcfce7, #bbf7d0)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 28 }}>✓</div>
            <h2 style={{ color: "var(--rowad-brown-dark)", fontWeight: 900, marginBottom: 5, fontSize: 18 }}>تم إنشاء حساب المندوب بنجاح</h2>
            <p style={{ color: "var(--rowad-muted)", marginBottom: 22, fontSize: 13 }}>أرسل بيانات الدخول التالية للمندوب</p>
            <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 14, padding: "16px 20px", marginBottom: 22, textAlign: "right" }}>
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: "var(--rowad-muted)", fontWeight: 700, marginBottom: 3 }}>رمز الإحالة</div>
                <code style={{ fontSize: 20, fontWeight: 900, color: "var(--rowad-brown-dark)", letterSpacing: 4, background: "var(--rowad-bg)", padding: "3px 10px", borderRadius: 7 }}>{success.referralCode}</code>
              </div>
              <div>
                <div style={{ fontSize: 11, color: "var(--rowad-muted)", fontWeight: 700, marginBottom: 3 }}>كلمة المرور المؤقتة</div>
                <code style={{ fontSize: 14, fontWeight: 700, color: "var(--rowad-brown)", background: "var(--rowad-bg)", padding: "3px 10px", borderRadius: 7, direction: "ltr", display: "inline-block" }}>{success.tempPassword}</code>
              </div>
            </div>
            {/* Email send section */}
            <div style={{ marginBottom: 16 }}>
              {emailSent ? (
                <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 10, padding: "10px 14px", fontSize: 13, color: "#166534", fontWeight: 700, textAlign: "center" }}>
                  ✓ تم إرسال بيانات الحساب إلى {success.email}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleSendEmail()}
                  disabled={emailSending}
                  style={{ width: "100%", padding: "10px 16px", background: "#fefce8", border: "1.5px solid #F0D47A", borderRadius: 10, color: "var(--rowad-brown)", fontSize: 13, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                  {emailSending ? "جاري الإرسال..." : `إرسال بيانات الحساب إلى ${success.email}`}
                </button>
              )}
              {emailError && <div style={{ marginTop: 6, fontSize: 12, color: "#dc2626", textAlign: "center" }}>{emailError}</div>}
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
              <button className="btn btn-gold" type="button" onClick={() => onNavigate(`/mandoubin/${success.id}`)} style={{ padding: "10px 20px", fontWeight: 800, fontSize: 13 }}>عرض ملف المندوب</button>
              <button className="btn btn-outline-gold" type="button" onClick={() => onNavigate("/mandoubin")} style={{ padding: "10px 20px", fontWeight: 800, fontSize: 13 }}>العودة إلى القائمة</button>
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
                <h2 style={{ color: "var(--rowad-brown-dark)", fontWeight: 900, fontSize: 17, margin: "0 0 2px" }}>إضافة مندوب جديد</h2>
                <p style={{ color: "var(--rowad-muted)", fontSize: 12, margin: 0 }}>أدخل بيانات المندوب الجديدة لإضافته إلى النظام</p>
              </div>
            </div>

            {error && <div className="state-box error" style={{ marginBottom: 14 }}>{error}</div>}

            <form onSubmit={e => void handleSubmit(e)}>
              <div style={{ marginBottom: 14 }}>
                <label style={labelStyle}>الاسم الكامل *</label>
                <div style={{ position: "relative" }}>
                  <input type="text" required value={fullName} onChange={e => setFullName(e.target.value)} placeholder="محمد أحمد" style={inputStyle} />
                  <span style={iconInInput}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round"><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" /></svg></span>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                <div>
                  <label style={labelStyle}>البريد الإلكتروني *</label>
                  <div style={{ position: "relative" }}>
                    <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="mandoub@example.com" dir="ltr" style={{ ...inputStyle, textAlign: "left" }} />
                    <span style={iconInInput}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg></span>
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>رقم الهاتف *</label>
                  <div style={{ position: "relative" }}>
                    <input type="tel" required value={phone} onChange={e => setPhone(e.target.value)} placeholder="+96512345678" dir="ltr" style={{ ...inputStyle, textAlign: "left" }} />
                    <span style={iconInInput}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.44 2 2 0 0 1 3.59 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.09 6.09l.91-.91a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z" /></svg></span>
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={labelStyle}>ملاحظات (اختياري)</label>
                <div style={{ position: "relative" }}>
                  <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="ملاحظات داخلية عن هذا المندوب..." rows={3} style={{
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
                  سيحصل المندوب تلقائياً على <strong style={{ color: "var(--rowad-gold-dark)" }}>4 د.ك</strong> مكافأة فتح الحساب فور الإنشاء.
                </span>
              </div>

              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                <button type="button" className="btn btn-outline-gold" onClick={() => onNavigate("/mandoubin")} style={{ padding: "10px 20px", fontSize: 13, fontWeight: 800, display: "flex", alignItems: "center", gap: 5 }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
                  إلغاء
                </button>
                <button type="submit" className="btn btn-gold" disabled={loading} style={{ padding: "10px 24px", fontSize: 13, fontWeight: 800, display: "flex", alignItems: "center", gap: 5, minWidth: 130 }}>
                  {loading ? "جاري الإنشاء..." : (<><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>إنشاء الحساب</>)}
                </button>
              </div>
            </form>
          </div>
        </div>
    </AdminLayout>
  );
}
