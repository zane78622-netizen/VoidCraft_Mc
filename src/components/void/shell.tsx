
import { useState } from 'react';
import { Link, useRouterState } from '@tanstack/react-router';
import { LayoutDashboard, UsersRound, Ticket, BookOpen, ClipboardList, Gavel, Activity, ShieldCheck, Megaphone, Settings, PanelLeftClose, Bell, Search, ChevronRight, LogOut, ChevronDown, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { useCommunity } from '@/lib/void/context';
import { supabase } from '@/integrations/supabase/client';
import { Avatar, LogoMark, RankBadge } from './shared';

const groups = [
  {
    label: 'PREZENTARE GENERALĂ',
    items: [
      { name: 'Panou principal', to: '/', icon: LayoutDashboard }
    ]
  },
  {
    label: 'ADMINISTRAREA COMUNITĂȚII',
    items: [
      { name: 'Administrare staff', to: '/staff', icon: UsersRound },
      { name: 'Tichete de suport', to: '/tickets', icon: Ticket },
      { name: 'Aplicații staff', to: '/applications', icon: ClipboardList },
      { name: 'Reguli și regulamente', to: '/rules', icon: BookOpen },
      { name: 'Sancțiuni', to: '/punishments', icon: Gavel },
      { name: 'Anunțuri', to: '/announcements', icon: Megaphone }
    ]
  },
  {
    label: 'ADMINISTRARE',
    items: [
      { name: 'Jurnal de activitate', to: '/activity', icon: Activity },
      { name: 'Administrație', to: '/administration', icon: ShieldCheck },
      { name: 'Permisiuni staff', to: '/permissions', icon: SlidersHorizontal },
      { name: 'Setări website', to: '/settings', icon: Settings }
    ]
  }
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, profile, rank, data, error, refresh } = useCommunity();
  const path = useRouterState({ select: s => s.location.pathname });

  const [collapsed, setCollapsed] = useState(false);
  const [mobileReady, setMobileReady] = useState(false);

  const current =
    groups.flatMap(g => [...g.items]).find(i => i.to === path)?.name ??
    (path === '/auth' ? 'Cont' :
     path === '/account' ? 'Contul meu' :
     path === '/notifications' ? 'Notificări' :
     'VOID CRAFT');

  const unread =
    data?.records.filter(r => r.kind === 'notifications' && r.status === 'Unread').length ?? 0;

  return (
    <div className={`void-shell ${collapsed ? 'collapsed' : ''} ${mobileReady ? 'mobile-ready' : ''}`}>

      <aside className="void-sidebar">

        <Link to="/" className="brand">
          <LogoMark />
          <div className="brand-text">
            <div className="brand-name">
              VOID <span className="text-primary">CRAFT</span>
            </div>
            <div className="brand-caption">PANOU COMUNITATE</div>
          </div>
        </Link>

        <nav className="overflow-y-auto pb-4">
          {groups.map(g => (
            <div key={g.label}>
              <div className="sidebar-label">{g.label}</div>

              {g.items.map(item => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`nav-link ${path === item.to ? 'active' : ''}`}
                  onClick={() => {
                    if (window.innerWidth < 801) setCollapsed(true);
                  }}
                >
                  <item.icon />
                  <span className="nav-label">{item.name}</span>

                  {item.to === '/tickets' &&
                    Boolean(data?.records.filter(r => r.kind === 'tickets' && r.status !== 'Closed').length) &&
                    <span className="nav-count nav-label">
                      {data?.records.filter(r => r.kind === 'tickets' && r.status !== 'Closed').length}
                    </span>
                  }
                </Link>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-foot">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck size={15} className="text-primary" />
            <span>Rețeaua VOID CRAFT</span>
          </div>

          <span className="online-dot" />
          Comunitate conectată

          <div className="mt-3 text-[9px]">
            Panou comunitate · v1.0
          </div>
        </div>

      </aside>

      <div className="void-main">

        <header className="void-header">

          <div className="header-crumb">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Comută bara laterală"
              title="Comută bara laterală"
              onClick={() => {
                setCollapsed(window.innerWidth < 801 && !mobileReady ? false : !collapsed);
                setMobileReady(true);
              }}
            >
              <PanelLeftClose />
            </Button>

            <span>Panou comunitate</span>
            <ChevronRight size={12} />
            <span className="text-foreground">{current}</span>
          </div>

          <div className="header-right">

            <Link to="/tickets" className="header-search">
              <Search size={14} />
              <span>Caută un tichet...</span>
              <span className="ml-auto text-[9px]">↗</span>
            </Link>

            <Button asChild variant="ghost" size="icon" aria-label="Notificări" title="Notificări">
              <Link to="/notifications" className="relative">
                <Bell />
                {unread > 0 &&
                  <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-primary" />
                }
              </Link>
            </Button>

            <span className="h-7 border-l border-border" />

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-auto px-1 py-1">
                    <Avatar {...(profile ? { name: profile.minecraft_username } : {})} />

                    <div className="header-user-text text-left">
                      <div className="text-[11px] mb-1">
                        {profile?.minecraft_username ?? 'Jucător'}
                      </div>
                      <RankBadge {...(rank ? { rank } : {})} />
                    </div>

                    <ChevronDown size={12} />
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link to="/account">Contul meu</Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem asChild>
                    <Link to="/notifications">Notificări</Link>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem onClick={() => { void supabase.auth.signOut(); }}>
                    <LogOut size={14} />
                    Deconectare
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button asChild size="sm">
                <Link to="/auth">
                  Autentificare <ChevronRight />
                </Link>
              </Button>
            )}

          </div>
        </header>

        <main className="page-content">

          {error && (
            <div className="mb-4 border border-destructive rounded-md p-3 flex justify-between gap-2 text-destructive">
              <span>Conexiune întreruptă: {error.message}</span>
              <Button variant="outline" size="sm" onClick={() => { void refresh(); }}>
                Reîncearcă
              </Button>
            </div>
          )}

          {children}

          <footer className="page-footer">
            <span>
              © {new Date().getFullYear()} VOID CRAFT. Toate drepturile rezervate.
            </span>

            <span className="flex items-center gap-2">
              <ShieldCheck size={11} />
              Administrare securizată a comunității
              <span className="mx-1">·</span>
              <span className="online-dot" />
              VOID CRAFT Cloud
            </span>
          </footer>

        </main>
      </div>
    </div>
  );
}
