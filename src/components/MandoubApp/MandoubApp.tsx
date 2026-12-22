import { useEffect, useState, type FormEvent } from "react";
import QRCode from "qrcode";
import type { AuthUser } from "../../api/auth";
import {
  getMandoubMe,
  getAppTransactions,
  getAppMoetamers,
  addAppMoetamer,
  submitAppWithdrawal,
  getAppWithdrawals,
  type MandoubMe,
  type AppTransaction,
  type AppMoetamer,
  type AppWithdrawal
} from "../../api/mandoubApp";
import "../../mandoub-app.css";

type Tab = "home" | "moetamers" | "transactions" | "withdrawals";

type Props = {
  user: AuthUser;
  onLogout: () => void;
};

const TX_LABELS: Record<string, string> = {
  RegistrationBonus: "مكافأة فتح الحساب",
  MoetamerAdded: "إضافة معتمر",
  UserReferral: "إحالة مستخدم",
  WithdrawalDebit: "سحب رصيد",
  AdminAdjustment: "تعديل إداري"
};

const WD_STATUS_LABELS: Record<string, string> = {
  Pending: "قيد المراجعة",
  Approved: "تمت الموافقة",
  Rejected: "مرفوض"
};

const WD_METHOD_LABELS: Record<string, string> = {
  BankTransfer: "تحويل بنكي",
  CashAtOffice: "استلام من المكتب"
};

function fmt(date: string) {
  return new Date(date).toLocaleDateString("ar-KW", { year: "numeric", month: "short", day: "numeric" });
}

function fmtKwd(n: number) {
  return n.toLocaleString("ar-KW", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
}

// ── QR helpers ─────────────────────────────────────────────────────────────────

function useQrDataUrl(value: string, size = 180) {
  const [dataUrl, setDataUrl] = useState("");

  useEffect(() => {
    void QRCode.toDataURL(value, {
      width: size,
      margin: 2,
      color: { dark: "#2b1a0f", light: "#ffffff" }
    }).then(setDataUrl);
  }, [value, size]);

  return dataUrl;
}

function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  a.click();
}

async function shareQrDataUrl(dataUrl: string, referralCode: string) {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  const file = new File([blob], `${referralCode}.png`, { type: "image/png" });

  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    await navigator.share({
      title: "كود الإحالة - رواد العمرة",
      text: `كود الإحالة: ${referralCode}`,
      files: [file]
    });
  } else {
    downloadDataUrl(dataUrl, `${referralCode}.png`);
  }
}

// ── Icons ──────────────────────────────────────────────────────────────────────

function IconHome({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <path d="M3 9.75L12 3l9 6.75V21a1 1 0 01-1 1H4a1 1 0 01-1-1V9.75z" strokeLinejoin="round" />
      <path d="M9 22V12h6v10" strokeLinejoin="round" />
      {active && <circle cx="12" cy="7" r="1.5" fill="currentColor" stroke="none" />}
    </svg>
  );
}

function IconUsers() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <circle cx="9" cy="7" r="4" />
      <path d="M3 21v-2a4 4 0 014-4h4a4 4 0 014 4v2" />
      <path d="M16 3.13a4 4 0 010 7.75M21 21v-2a4 4 0 00-3-3.87" />
    </svg>
  );
}

function IconList() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
      <rect x="9" y="3" width="6" height="4" rx="1" />
      <path d="M9 12h6M9 16h4" />
    </svg>
  );
}

function IconWallet() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <path d="M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z" />
      <path d="M16 3H8L4 7h16l-4-4z" />
      <circle cx="16" cy="13" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function IconPlus() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

// ── Home Tab ───────────────────────────────────────────────────────────────────

function HomeTab({ profile }: { profile: MandoubMe }) {
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);
  const qrDataUrl = useQrDataUrl(profile.referralCode, 200);

  function copyCode() {
    void navigator.clipboard.writeText(profile.referralCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function handleDownload() {
    if (qrDataUrl) downloadDataUrl(qrDataUrl, `${profile.referralCode}.png`);
  }

  async function handleShare() {
    if (!qrDataUrl) return;
    setSharing(true);
    try {
      await shareQrDataUrl(qrDataUrl, profile.referralCode);
    } catch {
      // user cancelled or share failed — silent
    } finally {
      setSharing(false);
    }
  }

  return (
    <>
      {profile.status === "Suspended" && (
        <div className="m-alert m-alert--error">
          ⚠️ حسابك موقوف حالياً. يرجى التواصل مع الإدارة لإعادة التفعيل.
        </div>
      )}

      {/* Balance */}
      <div className="m-balance-card">
        <div className="m-balance-card__label">رصيدك الحالي</div>
        <div className="m-balance-card__amount">{fmtKwd(profile.balanceKwd)}</div>
        <div className="m-balance-card__unit">دينار كويتي</div>
        <div>
          {profile.status === "Suspended" ? (
            <span className="m-balance-card__badge m-balance-card__badge--suspended">الحساب موقوف</span>
          ) : profile.canWithdraw ? (
            <span className="m-balance-card__badge m-balance-card__badge--ok">✓ يمكنك طلب سحب</span>
          ) : (
            <span className="m-balance-card__badge m-balance-card__badge--wait">
              الحد الأدنى {fmtKwd(profile.minWithdrawalKwd)} د.ك
            </span>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="m-stats-grid">
        <div className="m-stat-card">
          <div className="m-stat-card__value">{profile.moetamerCount}</div>
          <div className="m-stat-card__label">معتمر مضاف</div>
        </div>
        <div className="m-stat-card">
          <div className="m-stat-card__value" style={{ fontSize: "20px", letterSpacing: "2px" }}>
            {profile.referralCode}
          </div>
          <div className="m-stat-card__label">كود الإحالة</div>
        </div>
      </div>

      {/* Referral code card with QR */}
      <div className="m-referral-card">
        <div className="m-referral-card__label">كود الإحالة الخاص بك</div>

        {/* QR image */}
        <div style={{ display: "flex", justifyContent: "center", margin: "12px 0" }}>
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`QR code ${profile.referralCode}`}
              width={200}
              height={200}
              style={{
                borderRadius: "16px",
                boxShadow: "0 4px 16px rgba(43,26,15,0.12)",
                display: "block"
              }}
            />
          ) : (
            <div style={{
              width: 200, height: 200,
              borderRadius: "16px",
              background: "var(--rowad-border)",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "var(--rowad-muted)", fontSize: "13px"
            }}>
              جاري التحميل...
            </div>
          )}
        </div>

        {/* Code text */}
        <div className="m-referral-card__code">{profile.referralCode}</div>

        {/* Action buttons */}
        <div style={{ display: "flex", gap: "10px", justifyContent: "center", marginBottom: "10px" }}>
          <button
            className={`m-copy-btn${copied ? " m-copy-btn--copied" : ""}`}
            onClick={copyCode}
          >
            {copied ? "✓ تم النسخ" : "نسخ الكود"}
          </button>
          <button
            className="m-copy-btn"
            style={{ background: "var(--rowad-brown)" }}
            onClick={handleDownload}
            disabled={!qrDataUrl}
          >
            تنزيل QR
          </button>
          <button
            className="m-copy-btn"
            style={{ background: "var(--rowad-info)" }}
            onClick={() => void handleShare()}
            disabled={!qrDataUrl || sharing}
          >
            {sharing ? "..." : "مشاركة"}
          </button>
        </div>

        <div className="m-referral-card__hint">
          أرسل هذا QR أو الكود للعميل الجديد عند تسجيله في تطبيق رواد العمرة
          <br />
          وستحصل على <strong>3 دينار كويتي</strong> لكل عميل يستخدم كودك
        </div>
      </div>

      {/* Gains summary */}
      <div className="m-alert m-alert--info" style={{ marginBottom: 0 }}>
        <strong>المكافآت:</strong>
        <br />
        📋 إضافة معتمر: <strong>+4 د.ك</strong>
        <br />
        🔗 إحالة مستخدم بالكود: <strong>+3 د.ك</strong>
        <br />
        🎁 فتح الحساب: <strong>+4 د.ك</strong>
      </div>
    </>
  );
}

// ── Mo3tamers Tab ──────────────────────────────────────────────────────────────

function MoetamersTab({ suspended }: { suspended: boolean }) {
  const [items, setItems] = useState<AppMoetamer[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formFullName, setFormFullName] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formCivilId, setFormCivilId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState<string | null>(null);
  const [submitErr, setSubmitErr] = useState<string | null>(null);

  async function load(p: number, reset = false) {
    setLoading(true);
    setError(null);
    try {
      const res = await getAppMoetamers(p);
      setItems(prev => reset ? res.items : [...prev, ...res.items]);
      setTotal(res.total);
      setPage(p);
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطأ");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(1, true); }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitErr(null);
    setSubmitMsg(null);
    try {
      const res = await addAppMoetamer({
        fullName: formFullName,
        phone: formPhone,
        email: formEmail || undefined,
        civilId: formCivilId || undefined
      });
      setSubmitMsg(`${res.message} — رصيدك الجديد: ${fmtKwd(res.newBalance)} د.ك`);
      setFormFullName("");
      setFormPhone("");
      setFormEmail("");
      setFormCivilId("");
      setShowForm(false);
      void load(1, true);
    } catch (e) {
      setSubmitErr(e instanceof Error ? e.message : "خطأ");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {submitMsg && <div className="m-alert m-alert--success">✓ {submitMsg}</div>}

      {suspended ? (
        <div className="m-alert m-alert--error">لا يمكن إضافة معتمرين بسبب إيقاف الحساب.</div>
      ) : (
        <button className="m-btn" onClick={() => { setShowForm(v => !v); setSubmitErr(null); }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
            <IconPlus />
            {showForm ? "إلغاء" : "إضافة معتمر جديد (+4 د.ك)"}
          </span>
        </button>
      )}

      {showForm && (
        <form className="m-form-card" onSubmit={handleSubmit}>
          <div className="m-form-title">بيانات المعتمر</div>
          {submitErr && <div className="m-alert m-alert--error">{submitErr}</div>}
          <div className="m-field">
            <label>الاسم الكامل *</label>
            <input
              required
              value={formFullName}
              onChange={e => setFormFullName(e.target.value)}
              placeholder="محمد عبدالله الكويتي"
            />
          </div>
          <div className="m-field">
            <label>رقم الهاتف *</label>
            <input
              required
              type="tel"
              value={formPhone}
              onChange={e => setFormPhone(e.target.value)}
              placeholder="966XXXXXXXXX"
              dir="ltr"
            />
          </div>
          <div className="m-field">
            <label>البريد الإلكتروني (اختياري)</label>
            <input
              type="email"
              value={formEmail}
              onChange={e => setFormEmail(e.target.value)}
              placeholder="example@email.com"
              dir="ltr"
            />
          </div>
          <div className="m-field">
            <label>رقم الهوية (اختياري)</label>
            <input
              value={formCivilId}
              onChange={e => setFormCivilId(e.target.value)}
              placeholder="XXXXXXXXXX"
              dir="ltr"
            />
          </div>
          <button type="submit" className="m-btn" disabled={submitting} style={{ marginBottom: 0 }}>
            {submitting ? "جاري الحفظ..." : "حفظ وإضافة (+4 د.ك)"}
          </button>
        </form>
      )}

      <div className="m-section-header">
        <span className="m-section-title">المعتمرون ({total})</span>
      </div>

      {error && <div className="m-alert m-alert--error">{error}</div>}

      {!loading && items.length === 0 && (
        <div className="m-empty">لم تضف أي معتمر بعد</div>
      )}

      {items.map(m => (
        <div key={m.userId} className="m-list-item">
          <div className="m-list-item__name">{m.fullName}</div>
          {m.phone && <div className="m-list-item__sub">{m.phone}</div>}
          {m.email && <div className="m-list-item__sub">{m.email}</div>}
          <div className="m-list-item__meta">{fmt(m.addedAt)}</div>
        </div>
      ))}

      {items.length < total && (
        <div className="m-load-more">
          <button className="m-btn m-btn--outline m-btn--sm" onClick={() => void load(page + 1)} disabled={loading}>
            {loading ? "جاري التحميل..." : "تحميل المزيد"}
          </button>
        </div>
      )}

      {loading && items.length === 0 && <div className="m-loading">جاري التحميل...</div>}
    </>
  );
}

// ── Transactions Tab ───────────────────────────────────────────────────────────

function TransactionsTab() {
  const [items, setItems] = useState<AppTransaction[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load(p: number, reset = false) {
    setLoading(true);
    setError(null);
    try {
      const res = await getAppTransactions(p);
      setItems(prev => reset ? res.items : [...prev, ...res.items]);
      setTotal(res.total);
      setPage(p);
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطأ");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(1, true); }, []);

  return (
    <>
      <div className="m-section-title" style={{ marginBottom: "12px" }}>
        سجل المعاملات ({total})
      </div>

      {error && <div className="m-alert m-alert--error">{error}</div>}

      {!loading && items.length === 0 && (
        <div className="m-empty">لا توجد معاملات بعد</div>
      )}

      {items.map(tx => (
        <div key={tx.id} className="m-list-item">
          <div className="m-list-item__row">
            <div>
              <div className="m-list-item__name">
                {TX_LABELS[tx.type] ?? tx.type}
              </div>
              <div className="m-list-item__sub">{tx.description}</div>
              <div className="m-list-item__meta">{fmt(tx.createdAt)}</div>
            </div>
            <div style={{ textAlign: "left" }}>
              <div className={tx.amount >= 0 ? "m-amount-pos" : "m-amount-neg"}>
                {tx.amount >= 0 ? "+" : ""}{fmtKwd(tx.amount)}
              </div>
              <div className="m-list-item__meta" style={{ textAlign: "left" }}>
                رصيد: {fmtKwd(tx.balanceAfter)}
              </div>
            </div>
          </div>
        </div>
      ))}

      {items.length < total && (
        <div className="m-load-more">
          <button className="m-btn m-btn--outline m-btn--sm" onClick={() => void load(page + 1)} disabled={loading}>
            {loading ? "جاري التحميل..." : "تحميل المزيد"}
          </button>
        </div>
      )}

      {loading && items.length === 0 && <div className="m-loading">جاري التحميل...</div>}
    </>
  );
}

// ── Withdrawals Tab ────────────────────────────────────────────────────────────

function WithdrawalsTab({
  profile,
  onBalanceRefresh
}: {
  profile: MandoubMe;
  onBalanceRefresh: () => void;
}) {
  const [items, setItems] = useState<AppWithdrawal[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formAmount, setFormAmount] = useState("");
  const [formMethod, setFormMethod] = useState("BankTransfer");
  const [formDetails, setFormDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState<string | null>(null);
  const [submitErr, setSubmitErr] = useState<string | null>(null);

  async function load(p: number, reset = false) {
    setLoading(true);
    setError(null);
    try {
      const res = await getAppWithdrawals(p);
      setItems(prev => reset ? res.items : [...prev, ...res.items]);
      setTotal(res.total);
      setPage(p);
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطأ");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(1, true); }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitErr(null);
    setSubmitMsg(null);
    try {
      const res = await submitAppWithdrawal({
        amountKwd: parseFloat(formAmount),
        method: formMethod,
        paymentDetails: formDetails || undefined
      });
      setSubmitMsg(res.message);
      setFormAmount("");
      setFormDetails("");
      setShowForm(false);
      onBalanceRefresh();
      void load(1, true);
    } catch (e) {
      setSubmitErr(e instanceof Error ? e.message : "خطأ");
    } finally {
      setSubmitting(false);
    }
  }

  const hasPending = items.some(w => w.status === "Pending");

  return (
    <>
      {submitMsg && <div className="m-alert m-alert--success">✓ {submitMsg}</div>}

      {/* Balance summary */}
      <div className="m-form-card" style={{ marginBottom: "14px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", direction: "rtl" }}>
          <span style={{ color: "var(--rowad-muted)", fontSize: "13px" }}>الرصيد المتاح</span>
          <span style={{ fontWeight: 800, fontSize: "18px", color: "var(--rowad-brown-dark)" }}>
            {fmtKwd(profile.balanceKwd)} <span style={{ fontSize: "12px", color: "var(--rowad-muted)" }}>د.ك</span>
          </span>
        </div>
        {!profile.canWithdraw && profile.status !== "Suspended" && (
          <div style={{ marginTop: "8px", fontSize: "12px", color: "var(--rowad-muted)" }}>
            الحد الأدنى للسحب: {fmtKwd(profile.minWithdrawalKwd)} د.ك
          </div>
        )}
      </div>

      {profile.status === "Suspended" ? (
        <div className="m-alert m-alert--error">لا يمكن طلب سحب بسبب إيقاف الحساب.</div>
      ) : hasPending ? (
        <div className="m-alert m-alert--warn">
          لديك طلب سحب قيد المراجعة. يمكنك تقديم طلب جديد بعد البت في الطلب الحالي.
        </div>
      ) : !profile.canWithdraw ? (
        <div className="m-alert m-alert--warn">
          رصيدك أقل من الحد الأدنى ({fmtKwd(profile.minWithdrawalKwd)} د.ك) للسحب.
        </div>
      ) : (
        <button className="m-btn" onClick={() => { setShowForm(v => !v); setSubmitErr(null); }}>
          {showForm ? "إلغاء" : "طلب سحب جديد"}
        </button>
      )}

      {showForm && (
        <form className="m-form-card" onSubmit={handleSubmit}>
          <div className="m-form-title">طلب سحب رصيد</div>
          {submitErr && <div className="m-alert m-alert--error">{submitErr}</div>}
          <div className="m-field">
            <label>المبلغ (د.ك) *</label>
            <input
              required
              type="number"
              min={profile.minWithdrawalKwd}
              max={profile.balanceKwd}
              step="0.001"
              value={formAmount}
              onChange={e => setFormAmount(e.target.value)}
              placeholder={`${fmtKwd(profile.minWithdrawalKwd)} على الأقل`}
              dir="ltr"
            />
          </div>
          <div className="m-field">
            <label>طريقة الاستلام *</label>
            <select value={formMethod} onChange={e => setFormMethod(e.target.value)}>
              <option value="BankTransfer">تحويل بنكي</option>
              <option value="CashAtOffice">استلام من المكتب</option>
            </select>
          </div>
          {formMethod === "BankTransfer" && (
            <div className="m-field">
              <label>بيانات الحساب البنكي (رقم الآيبان أو اسم البنك)</label>
              <textarea
                value={formDetails}
                onChange={e => setFormDetails(e.target.value)}
                placeholder="رقم الآيبان / اسم البنك / رقم الحساب"
              />
            </div>
          )}
          <button type="submit" className="m-btn" disabled={submitting} style={{ marginBottom: 0 }}>
            {submitting ? "جاري الإرسال..." : "إرسال الطلب"}
          </button>
        </form>
      )}

      <div className="m-divider" />

      <div className="m-section-title" style={{ marginBottom: "12px" }}>
        طلبات السحب السابقة ({total})
      </div>

      {error && <div className="m-alert m-alert--error">{error}</div>}

      {!loading && items.length === 0 && (
        <div className="m-empty">لم تقدم أي طلب سحب بعد</div>
      )}

      {items.map(w => (
        <div key={w.id} className="m-list-item">
          <div className="m-list-item__row">
            <div>
              <div className="m-list-item__name">{fmtKwd(w.amountKwd)} د.ك</div>
              <div className="m-list-item__sub">{WD_METHOD_LABELS[w.method] ?? w.method}</div>
              <div className="m-list-item__meta">{fmt(w.requestedAt)}</div>
              {w.adminNote && (
                <div className="m-list-item__meta" style={{ color: "#b42318" }}>
                  ملاحظة: {w.adminNote}
                </div>
              )}
            </div>
            <span className={`m-status m-status--${(w.status ?? "pending").toLowerCase()}`}>
              {WD_STATUS_LABELS[w.status] ?? w.status}
            </span>
          </div>
        </div>
      ))}

      {items.length < total && (
        <div className="m-load-more">
          <button className="m-btn m-btn--outline m-btn--sm" onClick={() => void load(page + 1)} disabled={loading}>
            {loading ? "جاري التحميل..." : "تحميل المزيد"}
          </button>
        </div>
      )}

      {loading && items.length === 0 && <div className="m-loading">جاري التحميل...</div>}
    </>
  );
}

// ── Main Shell ─────────────────────────────────────────────────────────────────

export function MandoubApp({ user, onLogout }: Props) {
  const [tab, setTab] = useState<Tab>("home");
  const [profile, setProfile] = useState<MandoubMe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadProfile() {
    setLoading(true);
    setError(null);
    try {
      const me = await getMandoubMe();
      setProfile(me);
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطأ في تحميل البيانات");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void loadProfile(); }, []);

  const navItems: { id: Tab; label: string; icon: JSX.Element }[] = [
    { id: "home", label: "الرئيسية", icon: <IconHome active={tab === "home"} /> },
    { id: "moetamers", label: "المعتمرون", icon: <IconUsers /> },
    { id: "transactions", label: "المعاملات", icon: <IconList /> },
    { id: "withdrawals", label: "السحوبات", icon: <IconWallet /> }
  ];

  return (
    <div className="m-app">
      <header className="m-app__header">
        <div>
          <div className="m-app__logo">رواد العمرة</div>
          <div className="m-app__welcome">
            {profile ? `أهلاً، ${profile.fullName}` : (user.email ?? "مندوب")}
          </div>
        </div>
        <button className="m-logout-btn" onClick={onLogout}>
          تسجيل الخروج
        </button>
      </header>

      <main className="m-app__content">
        {loading && <div className="m-loading">جاري تحميل بياناتك...</div>}
        {error && <div className="m-alert m-alert--error">{error}</div>}
        {profile && (
          <>
            {tab === "home" && <HomeTab profile={profile} />}
            {tab === "moetamers" && <MoetamersTab suspended={profile.status === "Suspended"} />}
            {tab === "transactions" && <TransactionsTab />}
            {tab === "withdrawals" && (
              <WithdrawalsTab profile={profile} onBalanceRefresh={loadProfile} />
            )}
          </>
        )}
      </main>

      <nav className="m-app__nav">
        {navItems.map(item => (
          <button
            key={item.id}
            className={`m-nav-btn${tab === item.id ? " m-nav-btn--active" : ""}`}
            onClick={() => setTab(item.id)}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
