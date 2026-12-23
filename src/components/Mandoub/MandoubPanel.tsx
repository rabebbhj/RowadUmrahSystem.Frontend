import { useEffect, useMemo, useState } from "react";
import type { AuthUser } from "../../api/auth";
import { listMandoubin, suspendMandoub, activateMandoub, type MandoubListItem } from "../../api/mandoub";
import { AdminLayout } from "../Layout/AdminLayout";
import { SearchFilterBar } from "../Shared/SearchFilterBar";

type Props = {
  user: AuthUser;
  activePath: string;
  onNavigate: (path: string) => void;
  onLogout: () => void;
};

const STATUS_FILTERS = [
  { value: "Active", label: "نشط" },
  { value: "Suspended", label: "موقوف" },
];

export function MandoubPanel({ user, activePath, onNavigate, onLogout }: Props) {
  const [items, setItems] = useState<MandoubListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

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
      if (item.status === "Active") await suspendMandoub(item.id);
      else await activateMandoub(item.id);
      await load(page);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "حدث خطأ");
    } finally {
      setActionLoading(null);
    }
  }

  const filtered = useMemo(() => items.filter(item => {
    const q = search.toLowerCase();
    const matchSearch = !q || item.fullName.toLowerCase().includes(q) ||
      (item.email?.toLowerCase().includes(q) ?? false) ||
      (item.phone?.includes(q) ?? false) ||
      item.referralCode.toLowerCase().includes(q);
    const matchStatus = !statusFilter || item.status === statusFilter;
    return matchSearch && matchStatus;
  }), [items, search, statusFilter]);

  const pageSize = 20;
  const totalPages = Math.ceil(total / pageSize);
  const activeCount = items.filter(i => i.status === "Active").length;

  return (
    <AdminLayout user={user} activePath={activePath} onNavigate={onNavigate} onLogout={onLogout}>

        {/* ── Action bar ── */}
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          <button className="btn btn-gold" type="button" onClick={() => onNavigate("/mandoubin/create")}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", fontSize: 13, fontWeight: 800 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
            إضافة مندوب
          </button>
          <button className="btn btn-outline-gold" type="button" onClick={() => onNavigate("/mandoubin/withdrawals")}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", fontSize: 13, fontWeight: 800 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></svg>
            طلبات السحب
          </button>
          <button className="btn btn-outline-gold" type="button" onClick={() => onNavigate("/mandoubin/stats")}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", fontSize: 13, fontWeight: 800 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><path d="M18 20V10M12 20V4M6 20v-6" /></svg>
            إحصائيات
          </button>
        </div>

        {/* ── Stat cards ── */}
        <div className="stats-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", marginBottom: 16 }}>
          <div className="stat-card" style={{ padding: "14px 18px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <span style={{ fontSize: 12 }}>إجمالي المندوبين</span>
                <strong style={{ fontSize: 22 }}>{loading ? "—" : total}</strong>
              </div>
              <div style={{ padding: 8, borderRadius: 10, background: "rgba(201,162,77,.12)", color: "var(--rowad-gold-dark)" }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
            </div>
          </div>
          <div className="stat-card" style={{ padding: "14px 18px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <span style={{ fontSize: 12 }}>المندوبون النشطون</span>
                <strong style={{ fontSize: 22, color: "var(--rowad-success)" }}>{loading ? "—" : activeCount}</strong>
              </div>
              <div style={{ padding: 8, borderRadius: 10, background: "rgba(22,101,52,.08)", color: "var(--rowad-success)" }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                  <polyline points="16 11 18 13 22 9" />
                </svg>
              </div>
            </div>
          </div>
          <div className="stat-card" style={{ padding: "14px 18px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <span style={{ fontSize: 12 }}>طلبات السحب</span>
                <strong style={{ fontSize: 18, color: "var(--rowad-warning)", cursor: "pointer" }} onClick={() => onNavigate("/mandoubin/withdrawals")}>
                  عرض →
                </strong>
              </div>
              <div style={{ padding: 8, borderRadius: 10, background: "rgba(146,64,14,.08)", color: "var(--rowad-warning)" }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2Z" />
                  <path d="M16 3H8L4 7h16l-4-4Z" /><circle cx="16" cy="13" r="1.5" fill="currentColor" stroke="none" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {actionError && <div className="state-box error" style={{ marginBottom: 12 }}>{actionError}</div>}

        {/* ── Content card ── */}
        <div className="content-card">
          <SearchFilterBar
            title="قائمة المندوبين"
            count={loading ? undefined : total}
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="ابحث باسم المندوب أو البريد أو رقم الهاتف"
            filters={STATUS_FILTERS}
            activeFilter={statusFilter}
            onFilterChange={setStatusFilter}
          />

          {loading ? (
            <div className="state-box">جاري التحميل...</div>
          ) : error ? (
            <div className="state-box error">{error}</div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "48px 20px" }}>
              <div style={{
                width: 80, height: 80, borderRadius: "50%",
                background: "linear-gradient(135deg, rgba(201,162,77,.12), rgba(201,162,77,.06))",
                display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px"
              }}>
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--rowad-gold)" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
              <div style={{ fontWeight: 800, fontSize: 15, color: "var(--rowad-brown-dark)", marginBottom: 6 }}>
                {search || statusFilter ? "لا توجد نتائج مطابقة" : "لا يوجد مندوبون حتى الآن"}
              </div>
              <div style={{ color: "var(--rowad-muted)", fontSize: 13, marginBottom: 16 }}>
                {search || statusFilter ? "جرّب تعديل معايير البحث" : "ابدأ بإضافة أول مندوب لتنظيم الحسابات والعمولات وطلبات السحب."}
              </div>
              {!search && !statusFilter && (
                <button className="btn btn-gold" onClick={() => onNavigate("/mandoubin/create")}
                  style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "10px 20px", fontSize: 13 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                  إضافة أول مندوب
                </button>
              )}
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped align-middle" style={{ marginBottom: 0, fontSize: 13 }}>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>اسم المندوب</th>
                    <th>البريد الإلكتروني</th>
                    <th>رقم الهاتف</th>
                    <th>حالة الحساب</th>
                    <th>رصيد العمولة</th>
                    <th>تاريخ الإضافة</th>
                    <th>العمليات</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item, idx) => (
                    <tr key={item.id}>
                      <td style={{ color: "var(--rowad-muted)", fontWeight: 700 }}>{(page - 1) * pageSize + idx + 1}</td>
                      <td>
                        <button type="button" onClick={() => onNavigate(`/mandoubin/${item.id}`)}
                          style={{ border: "none", background: "transparent", color: "var(--rowad-brown-dark)", fontWeight: 800, fontSize: 13, cursor: "pointer", padding: 0, fontFamily: "inherit" }}>
                          {item.fullName}
                        </button>
                        <div style={{ fontSize: 11, color: "var(--rowad-muted)", marginTop: 2 }}>
                          <code style={{ background: "var(--rowad-bg)", padding: "1px 6px", borderRadius: 5, fontSize: 10 }}>{item.referralCode}</code>
                          <span style={{ marginRight: 5 }}>{item.moetamerCount} معتمر</span>
                        </div>
                      </td>
                      <td style={{ color: "var(--rowad-muted)" }}>{item.email ?? "—"}</td>
                      <td style={{ direction: "ltr", textAlign: "right" }}>{item.phone ?? "—"}</td>
                      <td><span className={`pill ${item.status === "Active" ? "success" : "danger"}`}>{item.status === "Active" ? "نشط" : "موقوف"}</span></td>
                      <td style={{ fontWeight: 800, color: "var(--rowad-brown-dark)" }}>
                        {item.balanceKwd.toLocaleString("ar-KW", { minimumFractionDigits: 3 })} <span style={{ fontSize: 10, color: "var(--rowad-muted)" }}>د.ك</span>
                      </td>
                      <td style={{ color: "var(--rowad-muted)" }}>{new Date(item.createdAt).toLocaleDateString("ar-KW", { year: "numeric", month: "short", day: "numeric" })}</td>
                      <td>
                        <div style={{ display: "flex", gap: 5 }}>
                          <button type="button" className="btn btn-sm btn-outline-gold" onClick={() => onNavigate(`/mandoubin/${item.id}`)} style={{ fontSize: 11, padding: "4px 10px" }}>تفاصيل</button>
                          <button type="button" className={`btn btn-sm ${item.status === "Active" ? "btn-outline-danger" : "btn-outline-gold"}`}
                            disabled={actionLoading === item.id} onClick={() => void handleToggleStatus(item)} style={{ fontSize: 11, padding: "4px 10px" }}>
                            {actionLoading === item.id ? "..." : item.status === "Active" ? "إيقاف" : "تفعيل"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 && (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 10, marginTop: 14 }}>
              <button type="button" className="btn btn-sm btn-outline-gold" disabled={page <= 1} onClick={() => void load(page - 1)}>السابق</button>
              <span style={{ color: "var(--rowad-muted)", fontWeight: 700, fontSize: 13 }}>{page} / {totalPages}</span>
              <button type="button" className="btn btn-sm btn-outline-gold" disabled={page >= totalPages} onClick={() => void load(page + 1)}>التالي</button>
            </div>
          )}
        </div>
    </AdminLayout>
  );
}
