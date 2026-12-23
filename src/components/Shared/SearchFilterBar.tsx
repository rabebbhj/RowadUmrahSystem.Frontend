import { useState } from "react";

type FilterOption = { value: string; label: string };

type Props = {
  title: string;
  count?: number;
  searchValue: string;
  onSearchChange: (v: string) => void;
  searchPlaceholder?: string;
  filters?: FilterOption[];
  activeFilter?: string;
  onFilterChange?: (v: string) => void;
};

export function SearchFilterBar({
  title,
  count,
  searchValue,
  onSearchChange,
  searchPlaceholder = "بحث...",
  filters,
  activeFilter = "",
  onFilterChange,
}: Props) {
  const [showMenu, setShowMenu] = useState(false);

  const activeLabel = filters?.find(f => f.value === activeFilter)?.label ?? "الكل";

  return (
    <div className="content-card-header">
      <h3 style={{ fontSize: 15 }}>
        {title}
        {count !== undefined && (
          <span style={{ fontSize: 13, fontWeight: 700, color: "var(--rowad-muted)", marginRight: 6 }}>
            ({count})
          </span>
        )}
      </h3>

      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        {/* Search input */}
        <div style={{
          display: "flex", alignItems: "center", gap: 7,
          background: "#fff", border: "1px solid var(--rowad-border)",
          borderRadius: 999, padding: "6px 14px", minWidth: 220
        }}>
          <span style={{ color: "var(--rowad-muted)", flexShrink: 0 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
          </span>
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={searchValue}
            onChange={e => onSearchChange(e.target.value)}
            style={{
              border: "none", outline: "none", background: "transparent",
              fontSize: 12, color: "var(--rowad-text)", direction: "rtl", width: "100%"
            }}
          />
        </div>

        {/* Filter dropdown */}
        {filters && onFilterChange && (
          <div style={{ position: "relative" }}>
            <button
              type="button"
              onClick={() => setShowMenu(v => !v)}
              style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "7px 13px", borderRadius: 999,
                border: "1px solid var(--rowad-border)",
                background: activeFilter ? "var(--rowad-gold)" : "#fff",
                color: activeFilter ? "#fff" : "var(--rowad-muted)",
                fontSize: 12, fontWeight: 800, cursor: "pointer", fontFamily: "inherit"
              }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                <line x1="4" y1="6" x2="20" y2="6" /><line x1="8" y1="12" x2="16" y2="12" /><line x1="11" y1="18" x2="13" y2="18" />
              </svg>
              {activeLabel}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>

            {showMenu && (
              <div style={{
                position: "absolute", top: "calc(100% + 5px)", right: 0, zIndex: 50,
                background: "#fff", border: "1px solid var(--rowad-border)",
                borderRadius: 12, boxShadow: "var(--rowad-shadow)", minWidth: 130, overflow: "hidden"
              }}>
                {[{ value: "", label: "الكل" }, ...filters].map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => { onFilterChange(opt.value); setShowMenu(false); }}
                    style={{
                      display: "block", width: "100%", padding: "9px 14px", textAlign: "right",
                      border: "none",
                      background: activeFilter === opt.value ? "#fffaf1" : "transparent",
                      color: activeFilter === opt.value ? "var(--rowad-brown-dark)" : "var(--rowad-text)",
                      fontWeight: 700, fontSize: 12, cursor: "pointer", fontFamily: "inherit"
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
