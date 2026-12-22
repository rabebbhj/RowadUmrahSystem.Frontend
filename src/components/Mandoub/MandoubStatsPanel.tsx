import { useEffect, useState } from "react";
import type { AuthUser } from "../../api/auth";
import { getMandoubStats, type MandoubStats } from "../../api/mandoub";
import { SignedInSidebar } from "../Layout/SignedInSidebar";

type Props = {
  user: AuthUser;
  activePath: string;
  onNavigate: (path: string) => void;
  onLogout: () => void;
};

function fmtKwd(n: number) {
  return n.toLocaleString("ar-KW", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
}

function KpiCard({
  label,
  value,
  sub,
  color
}: {
  label: string;
  value: string;
  sub?: string;
  color?: string;
}) {
  return (
    <div
      className="rowad-card"
      style={{
        padding: "20px 22px",
        borderRight: `4px solid ${color ?? "var(--rowad-gold)"}`,
        display: "flex",
        flexDirection: "column",
        gap: "6px"
      }}
    >
      <div style={{ fontSize: "12px", color: "var(--rowad-muted)", fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: "26px", fontWeight: 800, color: "var(--rowad-brown-dark)", lineHeight: 1 }}>
        {value}
      </div>
      {sub && <div style={{ fontSize: "12px", color: "var(--rowad-muted)" }}>{sub}</div>}
    </div>
  );
}

export function MandoubStatsPanel({ user, activePath, onNavigate, onLogout }: Props) {
  const [stats, setStats] = useState<MandoubStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getMandoubStats()
      .then(setStats)
      .catch(e => setError(e instanceof Error ? e.message : "خطأ"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="app-shell">
      <SignedInSidebar user={user} activePath={activePath} onNavigate={onNavigate} onLogout={onLogout} />
      <main className="main-panel" style={{ direction: "rtl" }}>
        <div className="panel-header">
          <div>
            <div className="panel-eyebrow">المندوبون</div>
            <h1 className="panel-title">إحصائيات المندوبين</h1>
          </div>
          <button className="rowad-btn rowad-btn--outline" onClick={() => onNavigate("/mandoubin")}>
            ← قائمة المندوبين
          </button>
        </div>

        {loading && <div className="state-box">جاري التحميل...</div>}
        {error && <div className="state-box error">{error}</div>}

        {stats && (
          <>
            {/* KPI grid — row 1: mandoubin */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                gap: "14px",
                marginBottom: "20px"
              }}
            >
              <KpiCard
                label="إجمالي المندوبين"
                value={String(stats.totalMandoubin)}
                sub={`${stats.activeMandoubin} نشط — ${stats.suspendedMandoubin} موقوف`}
                color="var(--rowad-gold)"
              />
              <KpiCard
                label="إجمالي المعتمرين المضافين"
                value={String(stats.totalMoetamers)}
                sub="عبر جميع المندوبين"
                color="#0ea5e9"
              />
              <KpiCard
                label="إجمالي المكافآت الموزعة"
                value={`${fmtKwd(stats.totalDistributedKwd)} د.ك`}
                sub="كسب المندوبين الإجمالي"
                color="#16a34a"
              />
              <KpiCard
                label="الرصيد الإجمالي الحالي"
                value={`${fmtKwd(stats.totalBalanceKwd)} د.ك`}
                sub="مجموع أرصدة كل المندوبين"
                color="var(--rowad-brown)"
              />
            </div>

            {/* KPI grid — row 2: withdrawals */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                gap: "14px",
                marginBottom: "28px"
              }}
            >
              <KpiCard
                label="طلبات سحب قيد المراجعة"
                value={String(stats.pendingWithdrawalsCount)}
                sub={`إجمالي: ${fmtKwd(stats.pendingWithdrawalsKwd)} د.ك`}
                color="#f59e0b"
              />
              <KpiCard
                label="مبالغ تمت الموافقة عليها"
                value={`${fmtKwd(stats.approvedWithdrawalsKwd)} د.ك`}
                color="#16a34a"
              />
              <KpiCard
                label="طلبات مرفوضة"
                value={String(stats.rejectedWithdrawalsCount)}
                color="#dc2626"
              />
            </div>

            {/* Top 5 mandoubin */}
            <div className="rowad-card" style={{ padding: "0", overflow: "hidden" }}>
              <div
                style={{
                  padding: "16px 20px",
                  borderBottom: "1px solid var(--rowad-border)",
                  fontWeight: 700,
                  fontSize: "15px",
                  color: "var(--rowad-brown-dark)"
                }}
              >
                أعلى 5 مندوبين بالرصيد
              </div>
              {stats.topMandoubin.length === 0 ? (
                <div style={{ padding: "24px", color: "var(--rowad-muted)", textAlign: "center" }}>
                  لا يوجد مندوبون بعد
                </div>
              ) : (
                <table className="rowad-table" style={{ width: "100%" }}>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>الاسم</th>
                      <th>الكود</th>
                      <th>المعتمرون</th>
                      <th>الرصيد (د.ك)</th>
                      <th>الحالة</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.topMandoubin.map((m, i) => (
                      <tr key={m.id}>
                        <td style={{ color: "var(--rowad-muted)", width: "36px" }}>{i + 1}</td>
                        <td style={{ fontWeight: 600 }}>{m.fullName}</td>
                        <td>
                          <code
                            style={{
                              background: "var(--rowad-bg)",
                              padding: "2px 8px",
                              borderRadius: "6px",
                              fontSize: "13px"
                            }}
                          >
                            {m.referralCode}
                          </code>
                        </td>
                        <td>{m.moetamerCount}</td>
                        <td style={{ fontWeight: 700, color: "var(--rowad-brown-dark)" }}>
                          {fmtKwd(m.balanceKwd)}
                        </td>
                        <td>
                          <span
                            className={`rowad-badge ${m.status === "Active" ? "rowad-badge--success" : "rowad-badge--danger"}`}
                          >
                            {m.status === "Active" ? "نشط" : "موقوف"}
                          </span>
                        </td>
                        <td>
                          <button
                            className="rowad-btn rowad-btn--sm rowad-btn--outline"
                            onClick={() => onNavigate(`/mandoubin/${m.id}`)}
                          >
                            عرض
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Pending withdrawals shortcut */}
            {stats.pendingWithdrawalsCount > 0 && (
              <div
                className="rowad-card"
                style={{
                  marginTop: "16px",
                  padding: "16px 20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  background: "#fef9ee",
                  borderColor: "#fde68a"
                }}
              >
                <div>
                  <span style={{ fontWeight: 700, color: "var(--rowad-warning)" }}>
                    ⏳ {stats.pendingWithdrawalsCount} طلب سحب ينتظر المراجعة
                  </span>
                  <span style={{ marginRight: "8px", fontSize: "13px", color: "var(--rowad-muted)" }}>
                    ({fmtKwd(stats.pendingWithdrawalsKwd)} د.ك)
                  </span>
                </div>
                <button
                  className="rowad-btn rowad-btn--sm"
                  onClick={() => onNavigate("/mandoubin/withdrawals")}
                >
                  مراجعة الطلبات
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
