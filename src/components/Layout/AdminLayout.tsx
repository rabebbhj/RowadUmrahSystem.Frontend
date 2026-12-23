import type { ReactNode, CSSProperties } from "react";
import type { AuthUser } from "../../api/auth";
import { SignedInSidebar } from "./SignedInSidebar";

type Props = {
  user: AuthUser;
  activePath: string;
  onNavigate: (path: string) => void;
  onLogout: () => void;
  children: ReactNode;
  mainStyle?: CSSProperties;
  mainDir?: string;
  mainClassName?: string;
};

export function AdminLayout({ user, activePath, onNavigate, onLogout, children, mainStyle, mainDir, mainClassName }: Props) {
  return (
    <div className="app-shell">
      <SignedInSidebar user={user} activePath={activePath} onNavigate={onNavigate} onLogout={onLogout} />
      <main className={`main-panel${mainClassName ? ` ${mainClassName}` : ""}`} style={mainStyle} dir={mainDir}>
        {children}
      </main>
    </div>
  );
}
