import { Outlet } from "react-router-dom";

import { useLogout } from "@/features/auth/use-logout";
import { useSession } from "@/features/auth/use-session";

import Sidebar from "./Sidebar";

export default function AppShell() {
  const session = useSession();
  const logout = useLogout();

  if (!session.data) {
    return null;
  }

  function handleLogout() {
    if (logout.isPending) {
      return;
    }

    logout.mutate();
  }

  return (
    <div className="flex min-h-dvh w-full flex-col md:flex-row">
      <a
        href="#conteudo"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-3 focus-visible:left-3 focus-visible:z-50 focus-visible:rounded-lg focus-visible:bg-primary focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:font-semibold focus-visible:text-white"
      >
        Ir para o conteúdo
      </a>

      <Sidebar
        user={session.data}
        onLogout={handleLogout}
        isLoggingOut={logout.isPending}
      />

      <main
        id="conteudo"
        className="flex min-w-0 flex-1 flex-col bg-surface px-4 py-6 md:px-8 md:py-10 2xl:px-12 2xl:py-12"
      >
        <Outlet />
      </main>
    </div>
  );
}
