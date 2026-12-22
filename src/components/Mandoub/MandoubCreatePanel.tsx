import { useState, type FormEvent } from "react";
import type { AuthUser } from "../../api/auth";
import { createMandoub } from "../../api/mandoub";
import { SignedInSidebar } from "../Layout/SignedInSidebar";

type Props = {
  user: AuthUser;
  activePath: string;
  onNavigate: (path: string) => void;
  onLogout: () => void;
};

export function MandoubCreatePanel({ user, activePath, onNavigate, onLogout }: Props) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{ id: number; referralCode: string; tempPassword: string } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await createMandoub({ fullName, email, phone, notes: notes || undefined });
      setSuccess({ id: result.id, referralCode: result.referralCode, tempPassword: result.tempPassword });
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="app-shell">
        <SignedInSidebar user={user} activePath={activePath} onNavigate={onNavigate} onLogout={onLogout} />
        <main className="main-panel">
          <div className="form-card" style={{ maxWidth: 520 }}>
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{ fontSize: 48, marginBottom: 8 }}>✅</div>
              <h2>تم إنشاء حساب المندوب بنجاح</h2>
            </div>
            <div className="info-box" style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 8, padding: 16, marginBottom: 16 }}>
              <p style={{ margin: "4px 0" }}><strong>رمز الإحالة (QR):</strong> <code style={{ fontSize: 16 }}>{success.referralCode}</code></p>
              <p style={{ margin: "4px 0" }}><strong>كلمة المرور المؤقتة:</strong> <code>{success.tempPassword}</code></p>
              <p style={{ margin: "8px 0 0", fontSize: 13, color: "#666" }}>
                أرسل هذه المعلومات للمندوب. سيتمكن من تغيير كلمة المرور بعد تسجيل الدخول.
              </p>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn-primary" type="button" onClick={() => onNavigate(`/mandoubin/${success.id}`)}>
                عرض ملف المندوب
              </button>
              <button className="btn-secondary" type="button" onClick={() => onNavigate("/mandoubin")}>
                العودة إلى القائمة
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <SignedInSidebar user={user} activePath={activePath} onNavigate={onNavigate} onLogout={onLogout} />
      <main className="main-panel">
        <form className="form-card" style={{ maxWidth: 520 }} onSubmit={(e) => void handleSubmit(e)}>
          <h2 style={{ marginBottom: 20 }}>إضافة مندوب جديد</h2>

          {error && <div className="state-box error" style={{ marginBottom: 16 }}>{error}</div>}

          <div className="form-group">
            <label htmlFor="fullName">الاسم الكامل *</label>
            <input
              id="fullName"
              className="form-input"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="محمد أحمد"
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">البريد الإلكتروني *</label>
            <input
              id="email"
              className="form-input"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="mandoub@example.com"
              dir="ltr"
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">رقم الهاتف *</label>
            <input
              id="phone"
              className="form-input"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+96512345678"
              dir="ltr"
            />
          </div>

          <div className="form-group">
            <label htmlFor="notes">ملاحظات (اختياري)</label>
            <textarea
              id="notes"
              className="form-input"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="ملاحظات داخلية عن هذا المندوب..."
            />
          </div>

          <div className="info-box" style={{ background: "#fefce8", border: "1px solid #fde047", borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 13 }}>
            سيحصل المندوب تلقائياً على <strong>4 د.ك</strong> مكافأة فتح الحساب فور الإنشاء.
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? "جاري الإنشاء..." : "إنشاء الحساب"}
            </button>
            <button className="btn-secondary" type="button" onClick={() => onNavigate("/mandoubin")}>
              إلغاء
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
