import { useEffect, useState, type FormEvent } from "react";
import type { AuthUser } from "../../api/auth";
import {
  getMandoubDetail,
  suspendMandoub,
  activateMandoub,
  adjustBalance,
  approveWithdrawal,
  rejectWithdrawal,
  type MandoubDetail
} from "../../api/mandoub";
import { SignedInSidebar } from "../Layout/SignedInSidebar";

type Props = {
  user: AuthUser;
  activePath: string;
  onNavigate: (path: string) => void;
  onLogout: () => void;
  mandoubId: number;
};

type Tab = "overview" | "transactions" | "moetamers" | "withdrawals";

const TX_TYPE_LABELS: Record<string, string> = {
  RegistrationBonus: "مكافأة التسجيل",
  MoetamerAdded: "إضافة معتمر",
  UserReferral: "إحالة مستخدم",
  WithdrawalDebit: "سحب",
  AdminAdjustment: "تعديل إداري"
};

const METHOD_LABELS: Record<string, string> = {
  BankTransfer: "تحويل بنكي",
  CashAtOffice: "استلام نقدي"
};

export function MandoubDetailPanel({ user, activePath, onNavigate, onLogout, mandoubId }: Props) {
  const [detail, setDetail] = useState<MandoubDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("overview");

  // Adjust balance form
  const [adjustAmount, setAdjustAmount] = useState("");
  const [adjustReason, setAdjustReason] = useState("");
  const [adjustLoading, setAdjustLoading] = useState(false);
  const [adjustError, setAdjustError] = useState<string | null>(null);

  // Reject withdrawal
  const [rejectNote, setRejectNote] = useState("");
  const [rejectId, setRejectId] = useState<number | null>(null);

  // Action feedback
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const d = await getMandoubDetail(mandoubId);
      setDetail(d);
    } catch (e) {
      setError(e instanceof Error ? e.message : "حدث خطأ");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, [mandoubId]);

  async function handleToggleStatus() {
    if (!detail) return;
    setActionLoading(true);
    setActionMsg(null);
    try {
      if (detail.status === "Active") {
        await suspendMandoub(detail.id);
      } else {
        await activateMandoub(detail.id);
      }
      await load();
      setActionMsg("تم تحديث الحالة بنجاح.");
    } catch (e) {
      setActionMsg(e instanceof Error ? e.message : "حدث خطأ");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleAdjust(e: FormEvent) {
    e.preventDefault();
    const amount = parseFloat(adjustAmount);
    if (isNaN(amount) || amount === 0) { setAdjustError("أدخل مبلغاً صحيحاً."); return; }
    if (!adjustReason.trim()) { setAdjustError("السبب مطلوب."); return; }
    setAdjustLoading(true);
    setAdjustError(null);
    try {
      const result = await adjustBalance(mandoubId, amount, adjustReason.trim());
      setAdjustAmount("");
      setAdjustReason("");
      await load();
      setActionMsg(result.message);
    } catch (e) {
      setAdjustError(e instanceof Error ? e.message : "حدث خطأ");
    } finally {
      setAdjustLoading(false);
    }
  }

  async function handleApprove(id: number) {
    setActionLoading(true);
    setActionMsg(null);
    try {
      const r = await approveWithdrawal(id);
      await load();
      setActionMsg(r.message);
    } catch (e) {
      setActionMsg(e instanceof Error ? e.message : "حدث خطأ");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleReject(id: number) {
    if (!rejectNote.trim()) return;
    setActionLoading(true);
    setActionMsg(null);
    try {
      const r = await rejectWithdrawal(id, rejectNote.trim());
      setRejectId(null);
      setRejectNote("");
      await load();
      setActionMsg(r.message);
    } catch (e) {
      setActionMsg(e instanceof Error ? e.message : "حدث خطأ");
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) return (
    <div className="app-shell">
      <SignedInSidebar user={user} activePath={activePath} onNavigate={onNavigate} onLogout={onLogout} />
      <main className="main-panel"><div className="state-box">جاري التحميل...</div></main>
    </div>
  );

  if (error || !detail) return (
    <div className="app-shell">
      <SignedInSidebar user={user} activePath={activePath} onNavigate={onNavigate} onLogout={onLogout} />
      <main className="main-panel"><div className="state-box error">{error ?? "لم يُعثر على المندوب."}</div></main>
    </div>
  );

  const isActive = detail.status === "Active";

  return (
    <div className="app-shell">
      <SignedInSidebar user={user} activePath={activePath} onNavigate={onNavigate} onLogout={onLogout} />
      <main className="main-panel">

        {/* Back button */}
        <button type="button" className="btn-secondary btn-sm" style={{ marginBottom: 16 }} onClick={() => onNavigate("/mandoubin")}>
          ← العودة إلى المندوبين
        </button>

        {/* Header card */}
        <div className="detail-header-card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: 20, background: "#fff", borderRadius: 10, border: "1px solid #e5e7eb", marginBottom: 20 }}>
          <div>
            <h2 style={{ margin: 0 }}>{detail.fullName}</h2>
            <p style={{ margin: "4px 0 0", color: "#6b7280" }}>{detail.email} · {detail.phone}</p>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: "#9ca3af" }}>
              رمز الإحالة: <code>{detail.referralCode}</code> · تاريخ الإنشاء: {new Date(detail.createdAt).toLocaleDateString("ar-KW")}
            </p>
          </div>
          <div style={{ textAlign: "left" }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: "#1d4ed8" }}>{detail.balanceKwd.toFixed(3)} <small style={{ fontSize: 14 }}>د.ك</small></div>
            <span className={`status-badge ${isActive ? "status-active" : "status-suspended"}`}>
              {isActive ? "نشط" : "موقوف"}
            </span>
          </div>
        </div>

        {actionMsg && (
          <div className="state-box" style={{ marginBottom: 12, background: "#f0fdf4", border: "1px solid #bbf7d0" }}>{actionMsg}</div>
        )}

        {/* Quick stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 20 }}>
          {[
            { label: "المعتمرون المضافون", value: detail.moetamers.length },
            { label: "المعاملات المالية", value: detail.recentTransactions.length },
            { label: "طلبات السحب المعلقة", value: detail.pendingWithdrawals.length }
          ].map((s) => (
            <div key={s.label} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 8, padding: "14px 16px", textAlign: "center" }}>
              <div style={{ fontSize: 24, fontWeight: 700 }}>{s.value}</div>
              <div style={{ fontSize: 13, color: "#6b7280" }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 16, borderBottom: "1px solid #e5e7eb" }}>
          {(["overview", "transactions", "moetamers", "withdrawals"] as Tab[]).map((t) => {
            const labels: Record<Tab, string> = { overview: "نظرة عامة", transactions: "المعاملات", moetamers: "المعتمرون", withdrawals: "طلبات السحب" };
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                style={{
                  padding: "8px 16px",
                  border: "none",
                  background: "none",
                  borderBottom: tab === t ? "2px solid #2563eb" : "2px solid transparent",
                  color: tab === t ? "#2563eb" : "#6b7280",
                  fontWeight: tab === t ? 700 : 400,
                  cursor: "pointer",
                  fontFamily: "inherit"
                }}
              >
                {labels[t]}
              </button>
            );
          })}
        </div>

        {/* Tab: Overview */}
        {tab === "overview" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {/* Status toggle */}
            <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 8, padding: 16 }}>
              <h3 style={{ margin: "0 0 12px" }}>تغيير الحالة</h3>
              <button
                type="button"
                className={isActive ? "btn-danger" : "btn-primary"}
                disabled={actionLoading}
                onClick={() => void handleToggleStatus()}
              >
                {actionLoading ? "جاري التحديث..." : isActive ? "إيقاف حساب المندوب" : "تفعيل حساب المندوب"}
              </button>
              {detail.notes && (
                <p style={{ marginTop: 12, fontSize: 13, color: "#6b7280", background: "#f9fafb", padding: 10, borderRadius: 6 }}>
                  <strong>ملاحظات:</strong> {detail.notes}
                </p>
              )}
            </div>

            {/* Adjust balance */}
            <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 8, padding: 16 }}>
              <h3 style={{ margin: "0 0 12px" }}>تعديل الرصيد يدوياً</h3>
              <form onSubmit={(e) => void handleAdjust(e)}>
                {adjustError && <div style={{ color: "red", marginBottom: 8, fontSize: 13 }}>{adjustError}</div>}
                <div className="form-group" style={{ marginBottom: 8 }}>
                  <input
                    className="form-input"
                    type="number"
                    step="0.001"
                    placeholder="المبلغ (+ ائتمان، - خصم)"
                    value={adjustAmount}
                    onChange={(e) => setAdjustAmount(e.target.value)}
                    dir="ltr"
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 8 }}>
                  <input
                    className="form-input"
                    type="text"
                    placeholder="السبب"
                    value={adjustReason}
                    onChange={(e) => setAdjustReason(e.target.value)}
                  />
                </div>
                <button className="btn-secondary" type="submit" disabled={adjustLoading}>
                  {adjustLoading ? "جاري التعديل..." : "تطبيق التعديل"}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Tab: Transactions */}
        {tab === "transactions" && (
          detail.recentTransactions.length === 0 ? (
            <div className="state-box">لا توجد معاملات بعد.</div>
          ) : (
            <table className="data-table">
              <thead>
                <tr><th>التاريخ</th><th>النوع</th><th>الوصف</th><th>المبلغ</th><th>الرصيد بعد</th></tr>
              </thead>
              <tbody>
                {detail.recentTransactions.map((t) => (
                  <tr key={t.id}>
                    <td>{new Date(t.createdAt).toLocaleDateString("ar-KW")}</td>
                    <td>{TX_TYPE_LABELS[t.type] ?? t.type}</td>
                    <td>{t.description}</td>
                    <td style={{ color: t.amount >= 0 ? "#16a34a" : "#dc2626", fontWeight: 700 }}>
                      {t.amount >= 0 ? "+" : ""}{t.amount.toFixed(3)} د.ك
                    </td>
                    <td>{t.balanceAfter.toFixed(3)} د.ك</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        )}

        {/* Tab: Moetamers */}
        {tab === "moetamers" && (
          detail.moetamers.length === 0 ? (
            <div className="state-box">لم يضف هذا المندوب معتمرين بعد.</div>
          ) : (
            <table className="data-table">
              <thead>
                <tr><th>الاسم</th><th>الهاتف</th><th>تاريخ الإضافة</th></tr>
              </thead>
              <tbody>
                {detail.moetamers.map((m) => (
                  <tr key={m.userId}>
                    <td>{m.fullName}</td>
                    <td>{m.phone ?? "—"}</td>
                    <td>{new Date(m.addedAt).toLocaleDateString("ar-KW")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        )}

        {/* Tab: Withdrawals */}
        {tab === "withdrawals" && (
          detail.pendingWithdrawals.length === 0 ? (
            <div className="state-box">لا توجد طلبات سحب معلقة.</div>
          ) : (
            <table className="data-table">
              <thead>
                <tr><th>المبلغ</th><th>الطريقة</th><th>التفاصيل</th><th>تاريخ الطلب</th><th>الإجراء</th></tr>
              </thead>
              <tbody>
                {detail.pendingWithdrawals.map((w) => (
                  <tr key={w.id}>
                    <td style={{ fontWeight: 700 }}>{w.amountKwd.toFixed(3)} د.ك</td>
                    <td>{METHOD_LABELS[w.method] ?? w.method}</td>
                    <td>{w.paymentDetails ?? "—"}</td>
                    <td>{new Date(w.requestedAt).toLocaleDateString("ar-KW")}</td>
                    <td style={{ display: "flex", gap: 6 }}>
                      <button type="button" className="btn-primary btn-sm" disabled={actionLoading}
                        onClick={() => void handleApprove(w.id)}>
                        موافقة
                      </button>
                      {rejectId === w.id ? (
                        <>
                          <input
                            className="form-input"
                            style={{ width: 140, padding: "2px 8px" }}
                            placeholder="سبب الرفض"
                            value={rejectNote}
                            onChange={(e) => setRejectNote(e.target.value)}
                          />
                          <button type="button" className="btn-danger btn-sm" disabled={actionLoading}
                            onClick={() => void handleReject(w.id)}>
                            تأكيد الرفض
                          </button>
                          <button type="button" className="btn-secondary btn-sm"
                            onClick={() => { setRejectId(null); setRejectNote(""); }}>
                            إلغاء
                          </button>
                        </>
                      ) : (
                        <button type="button" className="btn-danger btn-sm"
                          onClick={() => setRejectId(w.id)}>
                          رفض
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        )}
      </main>
    </div>
  );
}
