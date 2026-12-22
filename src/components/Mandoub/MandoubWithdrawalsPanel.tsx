import { useEffect, useState } from "react";
import type { AuthUser } from "../../api/auth";
import { listWithdrawals, approveWithdrawal, rejectWithdrawal, type WithdrawalItem } from "../../api/mandoub";
import { SignedInSidebar } from "../Layout/SignedInSidebar";

type Props = {
  user: AuthUser;
  activePath: string;
  onNavigate: (path: string) => void;
  onLogout: () => void;
};

const METHOD_LABELS: Record<string, string> = {
  BankTransfer: "تحويل بنكي",
  CashAtOffice: "استلام نقدي"
};

const STATUS_LABELS: Record<string, string> = {
  Pending: "معلق",
  Approved: "مقبول",
  Rejected: "مرفوض"
};

export function MandoubWithdrawalsPanel({ user, activePath, onNavigate, onLogout }: Props) {
  const [items, setItems] = useState<WithdrawalItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filterStatus, setFilterStatus] = useState("Pending");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectId, setRejectId] = useState<number | null>(null);
  const [rejectNote, setRejectNote] = useState("");

  async function load(p = page, status = filterStatus) {
    setLoading(true);
    setError(null);
    try {
      const result = await listWithdrawals(status, p);
      setItems(result.items);
      setTotal(result.total);
      setPage(p);
    } catch (e) {
      setError(e instanceof Error ? e.message : "حدث خطأ");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(1, filterStatus); }, [filterStatus]);

  async function handleApprove(id: number) {
    setActionLoading(true);
    setActionMsg(null);
    try {
      const r = await approveWithdrawal(id);
      await load(page, filterStatus);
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
      await load(page, filterStatus);
      setActionMsg(r.message);
    } catch (e) {
      setActionMsg(e instanceof Error ? e.message : "حدث خطأ");
    } finally {
      setActionLoading(false);
    }
  }

  const pageSize = 20;
  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="app-shell">
      <SignedInSidebar user={user} activePath={activePath} onNavigate={onNavigate} onLogout={onLogout} />
      <main className="main-panel">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="btn-secondary btn-sm" onClick={() => onNavigate("/mandoubin")}>
              ← المندوبون
            </button>
            {["Pending", "Approved", "Rejected"].map((s) => (
              <button
                key={s}
                type="button"
                className={filterStatus === s ? "btn-primary btn-sm" : "btn-secondary btn-sm"}
                onClick={() => setFilterStatus(s)}
              >
                {STATUS_LABELS[s]}
              </button>
            ))}
          </div>
          <span style={{ fontSize: 13, color: "#6b7280" }}>المجموع: {total}</span>
        </div>

        {actionMsg && (
          <div className="state-box" style={{ marginBottom: 12, background: "#f0fdf4", border: "1px solid #bbf7d0" }}>{actionMsg}</div>
        )}

        {loading ? (
          <div className="state-box">جاري التحميل...</div>
        ) : error ? (
          <div className="state-box error">{error}</div>
        ) : items.length === 0 ? (
          <div className="state-box">لا توجد طلبات سحب في هذه الفئة.</div>
        ) : (
          <>
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>المندوب</th>
                    <th>المبلغ (د.ك)</th>
                    <th>الطريقة</th>
                    <th>التفاصيل البنكية</th>
                    <th>الحالة</th>
                    <th>تاريخ الطلب</th>
                    <th>الإجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((w) => (
                    <tr key={w.id}>
                      <td>
                        <button type="button" className="link-button"
                          onClick={() => onNavigate(`/mandoubin/${w.mandoubProfileId}`)}>
                          {w.mandoubName}
                        </button>
                      </td>
                      <td style={{ fontWeight: 700 }}>{w.amountKwd.toFixed(3)}</td>
                      <td>{METHOD_LABELS[w.method] ?? w.method}</td>
                      <td style={{ fontSize: 13, maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis" }}>
                        {w.paymentDetails ?? "—"}
                      </td>
                      <td>
                        <span className={`status-badge ${w.status === "Approved" ? "status-active" : w.status === "Rejected" ? "status-suspended" : ""}`}>
                          {STATUS_LABELS[w.status] ?? w.status}
                        </span>
                      </td>
                      <td>{new Date(w.requestedAt).toLocaleDateString("ar-KW")}</td>
                      <td>
                        {w.status === "Pending" && (
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                            <button type="button" className="btn-primary btn-sm" disabled={actionLoading}
                              onClick={() => void handleApprove(w.id)}>
                              موافقة
                            </button>
                            {rejectId === w.id ? (
                              <>
                                <input
                                  className="form-input"
                                  style={{ width: 120, padding: "2px 8px", fontSize: 13 }}
                                  placeholder="سبب الرفض"
                                  value={rejectNote}
                                  onChange={(e) => setRejectNote(e.target.value)}
                                />
                                <button type="button" className="btn-danger btn-sm" disabled={actionLoading}
                                  onClick={() => void handleReject(w.id)}>
                                  تأكيد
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
                          </div>
                        )}
                        {w.status !== "Pending" && w.adminNote && (
                          <span style={{ fontSize: 12, color: "#6b7280" }}>{w.adminNote}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="pagination">
                <button disabled={page <= 1} type="button" className="btn-secondary btn-sm"
                  onClick={() => void load(page - 1, filterStatus)}>السابق</button>
                <span>{page} / {totalPages}</span>
                <button disabled={page >= totalPages} type="button" className="btn-secondary btn-sm"
                  onClick={() => void load(page + 1, filterStatus)}>التالي</button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
