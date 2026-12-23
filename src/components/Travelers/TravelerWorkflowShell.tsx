import type { ReactNode } from "react";
import type { AuthUser } from "../../api/auth";
import { AdminLayout } from "../Layout/AdminLayout";

type TravelerWorkflowShellProps = {
  user: AuthUser;
  activePath: string;
  onNavigate: (path: string) => void;
  onLogout: () => void;
  children: ReactNode;
};

export function TravelerWorkflowShell({ user, activePath, onNavigate, onLogout, children }: TravelerWorkflowShellProps) {
  return (
    <AdminLayout user={user} activePath={activePath} onNavigate={onNavigate} onLogout={onLogout} mainClassName="travelers-workflow-main">
      {children}
    </AdminLayout>
  );
}
