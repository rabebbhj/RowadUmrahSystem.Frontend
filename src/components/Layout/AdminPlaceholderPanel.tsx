import type { AuthUser } from "../../api/auth";
import { AdminLayout } from "./AdminLayout";

type AdminPlaceholderPanelProps = {
  user: AuthUser;
  activePath: string;
  title: string;
  eyebrow: string;
  description: string;
  primaryActionLabel?: string;
  primaryActionPath?: string;
  onNavigate: (path: string) => void;
  onLogout: () => void;
};

export function AdminPlaceholderPanel({
  user,
  activePath,
  title,
  eyebrow,
  description,
  primaryActionLabel,
  primaryActionPath,
  onNavigate,
  onLogout
}: AdminPlaceholderPanelProps) {
  return (
    <AdminLayout user={user} activePath={activePath} onNavigate={onNavigate} onLogout={onLogout}>
        <header className="hero">
          <div>
            <span className="eyebrow">{eyebrow}</span>
            <h2>{title}</h2>
            <p>{description}</p>
          </div>

          {primaryActionLabel && primaryActionPath ? (
            <button type="button" className="btn btn-gold" onClick={() => onNavigate(primaryActionPath)}>
              {primaryActionLabel}
            </button>
          ) : null}
        </header>
    </AdminLayout>
  );
}
