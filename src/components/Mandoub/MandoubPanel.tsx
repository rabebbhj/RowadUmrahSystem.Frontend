import { useEffect, useState } from "react";
import type { AuthUser } from "../../api/auth";
import { listMandoubin, suspendMandoub, activateMandoub, type MandoubListItem } from "../../api/mandoub";
import { SignedInSidebar } from "../Layout/SignedInSidebar";

type Props = {
  user: AuthUser;
  activePath: string;
  onNavigate: (path: string) => void;
  onLogout: () => void;
};

const STATUS_LABELS: Record<string, string> = {
  Active: "نشط",
  Suspended: "موقوف"
};

export function MandoubPanel({ user, activePath, onNavigate, onLogout }: Props) {
  const [items, setItems] = useState<MandoubListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  async function load(p = page) {
    setLoading(true);
    setError(null);
    try {
      const result = await listMandoubin(p);
      setItems(result.items);
      setTotal(result.total);
      setPage(p);
    } catch (e) {
      setError(e instanceof Error ? e.message : "حدث خطأ");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(1); }, []);

  async function handleToggleStatus(item: MandoubListItem) {
    setActionError(null);
    setActionLoading(item.id);
    try {
      if (item.status === "Active") {
        await suspendMandoub(item.id);
      } else {
        await activateMandoub(item.id);
      }
      await load(page);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "حدث خطأ");
    } finally {
      setActionLoading(null);
    }
  }

  const pageSize = 20;
  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="app-shell">
      <SignedInSidebar user={user} activePath={activePath} onNavigate={onNavigate} onLogout={onLogout} />
      <main className="main-panel">
        <div className="panel-toolbar">
          <div className="panel-toolbar-actions" style={{ display: "flex", gap: 8 }}>
            <button className="btn-primary" type="button" onClick={() => onNavigate("/mandoubin/create")}>
              + إضافة مندوب
            </button>
            <button className="btn-secondary" type="button" onClick={() => onNavigate("/mandoubin/withdrawals")}>
              طلبات السحب
            </button>
            <button className="btn-secondary" type="button" onClick={() => onNavigate("/mandoubin/stats")}>
              إحصائيات
            </button>
          </div>
        </div>

        {actionError && <div className="state-box error" style={{ marginBottom: 12 }}>{actionError}</div>}

        {loading ? (
          <div className="state-box">جاري التحميل...</div>
        ) : error ? (
          <div className="state-box error">{error}</div>
        ) : items.length === 0 ? (
          <div className="state-box">لا يوجد مندوبون بعد. أضف أول مندوب من الزر أعلاه.</div>
        ) : (
          <>
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>الاسم</th>
                    <th>البريد</th>
                    <th>الهاتف</th>
                    <th>رمز الإحالة</th>
                    <th>عدد المعتمرين</th>
                    <th>الرصيد (د.ك)</th>
                    <th>الحالة</th>
                    <th>الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <button
                          type="button"
                          className="link-button"
                          onClick={() => onNavigate(`/mandoubin/${item.id}`)}
                        >
                          {item.fullName}
                        </button>
                      </td>
                      <td>{item.email ?? "—"}</td>
                      <td>{item.phone ?? "—"}</td>
                      <td><code>{item.referralCode}</code></td>
                      <td>{item.moetamerCount}</td>
                      <td style={{ fontWeight: 700 }}>{item.balanceKwd.toFixed(3)}</td>
                      <td>
                        <span className={`status-badge ${item.status === "Active" ? "status-active" : "status-suspended"}`}>
                          {STATUS_LABELS[item.status] ?? item.status}
                        </span>
                      </td>
                      <td style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="btn-secondary btn-sm"
                          onClick={() => onNavigate(`/mandoubin/${item.id}`)}
                        >
                          تفاصيل
                        </button>
                        <button
                          type="button"
                          className={item.status === "Active" ? "btn-danger btn-sm" : "btn-secondary btn-sm"}
                          disabled={actionLoading === item.id}
                          onClick={() => void handleToggleStatus(item)}
                        >
                          {actionLoading === item.id ? "..." : item.status === "Active" ? "إيقاف" : "تفعيل"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="pagination">
                <button disabled={page <= 1} type="button" className="btn-secondary btn-sm" onClick={() => void load(page - 1)}>
                  السابق
                </button>
                <span>{page} / {totalPages}</span>
                <button disabled={page >= totalPages} type="button" className="btn-secondary btn-sm" onClick={() => void load(page + 1)}>
                  التالي
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
