import { createRootRoute, Outlet, Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LayoutDashboard, Mail, Users, UserCheck, PenTool, LogOut } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";

export const Route = createRootRoute({
  component: RootLayout,
});

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/enquiries", label: "Enquiries", icon: Mail },
  { to: "/leads", label: "Leads", icon: UserCheck },
  { to: "/subscribers", label: "Subscribers", icon: Users },
  { to: "/studio", label: "Studio", icon: PenTool },
] as const;

function RootLayout() {
  const { location } = useRouterState();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (!session && location.pathname !== "/login") {
        navigate({ to: "/login" });
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const isLogin = location.pathname === "/login";
  const isStudio = location.pathname.startsWith("/studio");

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="font-mark text-bone/50">Loading...</p>
      </div>
    );
  }

  if (!user && !isLogin) {
    navigate({ to: "/login" });
    return null;
  }

  if (isLogin) {
    return <Outlet />;
  }

  if (isStudio) {
    return <Outlet />;
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate({ to: "/login" });
  }

  return (
    <div className="min-h-screen flex">
      <aside className="w-64 shrink-0 border-r border-border bg-card flex flex-col">
        <div className="px-6 py-8 border-b border-border flex items-center gap-3">
          <img src="/images/smg.png" alt="SMG Logo" className="h-12 w-auto" />
          <div>
            <p className="font-display text-xl text-ivory">Admin</p>
          </div>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-1">
          {NAV.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to || (to !== "/" && location.pathname.startsWith(to));
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                  active
                    ? "text-brown bg-brown/5 border-l-2 border-brown -ml-px"
                    : "text-bone/60 hover:text-ivory hover:bg-muted"
                }`}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="px-6 py-6 border-t border-border space-y-4">
          <p className="text-[0.6rem] text-bone/30 truncate">{user?.email}</p>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-xs text-bone/40 hover:text-brown transition-colors"
          >
            <LogOut size={14} />
            Sign out
          </button>
          <a
            href="https://shurimanagementgroup.com"
            target="_blank"
            rel="noopener"
            className="block text-xs text-bone/40 hover:text-brown transition-colors"
          >
            View live site →
          </a>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
