
import { useEffect, useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import {
  UsersRound,
  Ticket,
  ClipboardList,
  CheckCheck,
  ChevronRight,
  Plus,
  ArrowUpRight,
  Activity,
  CalendarDays,
  ShieldCheck,
  Megaphone,
  Clock3,
  ArrowRight,
  MessageCircle
} from 'lucide-react';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';

import { Button } from '@/components/ui/button';
import world from '@/assets/void-world.jpg';
import { useCommunity } from '@/lib/void/context';
import { isOnline, relativeTime, recordNumber } from '@/lib/void/model';
import { Avatar, RankBadge, StatusBadge, EmptyState } from './shared';

export function Dashboard() {
  const { data, user, profile, can, rankFor } = useCommunity();
  const [range, setRange] = useState('7');

  // Statusul serverului Minecraft
  const [serverOnline, setServerOnline] = useState<boolean | null>(null);
  const [playersOnline, setPlayersOnline] = useState(0);
  const [playersMax, setPlayersMax] = useState(0);

  // Verificare automată a serverului
  useEffect(() => {
    let mounted = true;

    const checkServer = async () => {
      try {
        const response = await fetch(
          'https://api.mcstatus.io/v2/status/java/voidcraft.top?query=false'
        );

        if (!response.ok) {
          throw new Error('Nu s-a putut verifica serverul');
        }

        const result = await response.json();

        if (!mounted) return;

        setServerOnline(result.online === true);
        setPlayersOnline(result.players?.online ?? 0);
        setPlayersMax(result.players?.max ?? 0);
      } catch {
        if (!mounted) return;

        setServerOnline(null);
        setPlayersOnline(0);
        setPlayersMax(0);
      }
    };

    checkServer();

    const interval = setInterval(checkServer, 30000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const records = data?.records ?? [];

  const tickets = records.filter(r => r.kind === 'tickets');
  const open = tickets.filter(r => r.status !== 'Closed');

  const pending = records.filter(
    r => r.kind === 'applications' && r.status === 'Pending'
  );

  const closed = tickets.filter(r => r.status === 'Closed');

  const online =
    data?.profiles.filter(
      p =>
        isOnline(p.last_seen) &&
        data.roles.some(r => r.user_id === p.id)
    ) ?? [];

  const chart = useMemo(
    () =>
      Array.from({ length: Number(range) }, (_, i) => {
        const date = new Date();

        date.setDate(
          date.getDate() - Number(range) + 1 + i
        );

        const day = date.toDateString();

        return {
          day: date.toLocaleDateString('ro-RO', {
            weekday: 'short'
          }),

          Deschise: tickets.filter(
            r =>
              new Date(r.created_at).toDateString() === day
          ).length,

          Rezolvate: closed.filter(
            r =>
              new Date(r.updated_at).toDateString() === day
          ).length
        };
      }),
    [data, range]
  );

  const stats = [
    {
      label: 'Total membri Staff',
      value: user ? String(data?.roles.length ?? 0) : '—',
      icon: UsersRound,
      foot: user ? `${online.length} online acum` : 'Prezentarea echipei',
      color: 'text-success'
    },
    {
      label: 'Tichete deschise',
      value: user ? String(open.length) : '—',
      icon: Ticket,
      foot: user
        ? 'În așteptarea unui răspuns'
        : 'Solicitările tale de suport',
      color: 'text-warning'
    },
    {
      label: 'Cereri în așteptare',
      value: user ? String(pending.length) : '—',
      icon: ClipboardList,
      foot: user
        ? 'Pregătite pentru verificare'
        : 'Alătură-te echipei Staff',
      color: 'text-info'
    },
    {
      label: 'Tichete rezolvate',
      value: user ? String(closed.length) : '—',
      icon: CheckCheck,
      foot: user
        ? 'Finalizate cu succes'
        : 'Suportul comunității',
      color: 'text-success'
    }
  ];

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="flex items-center gap-2">
            <h1>Panou principal</h1>
            <span
              className="status-badge"
              data-status="Published"
            >
              Prezentare live
            </span>
          </div>

          <p>
            Bine ai revenit
            {profile ? `, ${profile.minecraft_username}` : ''}!
            Iată ce se întâmplă în comunitatea noastră.
          </p>
        </div>

        <div className="date-label text-muted-foreground text-[10px] flex items-center gap-2">
          <CalendarDays size={13} />

          {new Date().toLocaleDateString('ro-RO', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
          })}
        </div>
      </div>

      {/* STATUS SERVER MINECRAFT */}
      <div className="flex items-center gap-2 mb-4 text-sm text-muted-foreground">
        <span
          className={`inline-flex h-2.5 w-2.5 rounded-full ${
            serverOnline === true
              ? 'bg-green-500 animate-pulse'
              : serverOnline === false
                ? 'bg-red-500'
                : 'bg-gray-400'
          }`}
        />

        <span className="font-medium">
          Jucători Conectați
        </span>

        {serverOnline === true && (
          <span className="text-green-500 font-semibold">
            {playersOnline}/{playersMax}
          </span>
        )}

        {serverOnline === false && (
          <span className="text-red-500 font-semibold">
            Server Offline
          </span>
        )}

        {serverOnline === null && (
          <span className="text-muted-foreground">
            Se verifică...
          </span>
        )}
      </div>

      <section className="hero-world">
        <img
          src={world}
          alt="Portal VOIDCRAFT și insule Minecraft plutitoare"
          width={1536}
          height={512}
        />

        <div className="particles">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>

        <div className="hero-copy">
          <div className="hero-eyebrow">
            O SINGURĂ COMUNITATE. POSIBILITĂȚI INFINITE.
          </div>

          <h2>Lumea ta. Comunitatea ta.</h2>

          <p>
            Bine ai venit pe VOIDCRAFT! Un loc unde poți socializa,
            construi lucruri extraordinare și contribui la dezvoltarea
            comunității noastre.
          </p>

          <div className="hero-actions">
            <Button size="sm" asChild>
              <Link to="/tickets">
                <Plus />
                Deschide un tichet
              </Link>
            </Button>

            <Button size="sm" variant="outline" asChild>
              <Link to="/staff">
                Echipa Staff
                <ArrowUpRight />
              </Link>
            </Button>

            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                window.open(
                  'https://discord.gg/ReBdN5bgMQ',
                  '_blank',
                  'noopener,noreferrer'
                )
              }
            >
              <MessageCircle size={16} />
              Discord
            </Button>
          </div>
        </div>
      </section>

      <section className="stats-grid">
        {stats.map(s => (
          <article className="stat-card" key={s.label}>
            <div className="stat-top">
              <span>{s.label}</span>

              <div className="stat-icon">
                <s.icon size={17} />
              </div>
            </div>

            <div className="stat-number">{s.value}</div>

            <div className="stat-foot">
              <span className={s.color}>●</span>
              {s.foot}
            </div>
          </article>
        ))}
      </section>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>
                <Activity size={15} className="text-primary" />
                Activitatea tichetelor
              </h2>

              <p>
                Cererile de suport și rezolvările în timp
              </p>
            </div>

            <select
              aria-label="Intervalul graficului"
              className="void-select"
              value={range}
              onChange={e => setRange(e.target.value)}
            >
              <option value="7">Ultimele 7 zile</option>
              <option value="14">Ultimele 14 zile</option>
              <option value="30">Ultimele 30 de zile</option>
            </select>
          </div>

          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chart}
                margin={{
                  top: 10,
                  right: 15,
                  bottom: 0,
                  left: -25
                }}
              >
                <defs>
                  <linearGradient
                    id="ticketFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="var(--primary)"
                      stopOpacity={0.23}
                    />

                    <stop
                      offset="100%"
                      stopColor="var(--primary)"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  vertical={false}
                  stroke="var(--border)"
                  strokeDasharray="3 5"
                />

                <XAxis
                  dataKey="day"
                  tick={{
                    fill: 'var(--muted-foreground)',
                    fontSize: 9
                  }}
                  axisLine={false}
                  tickLine={false}
                  dy={8}
                  interval={
                    Number(range) > 7
                      ? Math.floor(Number(range) / 7)
                      : 0
                  }
                />

                <YAxis
                  allowDecimals={false}
                  domain={[0, 'auto']}
                  tick={{
                    fill: 'var(--muted-foreground)',
                    fontSize: 9
                  }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  content={({ active, payload, label }) =>
                    active ? (
                      <div className="chart-tooltip">
                        <strong>{label}</strong>

                        {payload?.map(p => (
                          <p key={p.name}>
                            {p.name}: {p.value}
                          </p>
                        ))}
                      </div>
                    ) : null
                  }
                />

                <Area
                  type="monotone"
                  dataKey="Deschise"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  fill="url(#ticketFill)"
                />

                <Area
                  type="monotone"
                  dataKey="Rezolvate"
                  stroke="var(--success)"
                  strokeWidth={2}
                  fill="transparent"
                  strokeDasharray="4 4"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-key">
            <span>
              <i className="chart-dot" />
              Tichete deschise
            </span>

            <span>
              <i className="chart-dot closed" />
              Tichete rezolvate
            </span>

            {!user && (
              <span className="ml-auto">
                Autentifică-te pentru a vedea activitatea
              </span>
            )}
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>
                <Activity size={15} className="text-primary" />
                Activitate recentă
              </h2>

              <p>Ultimele actualizări din partea echipei</p>
            </div>

            <Button
              asChild
              size="icon"
              variant="ghost"
              aria-label="Vezi jurnalul de activitate"
            >
              <Link to="/activity">
                <ArrowUpRight />
              </Link>
            </Button>
          </div>

          {data?.audit.length ? (
            data.audit.slice(0, 4).map(a => (
              <div className="activity-row" key={a.id}>
                <div className="activity-icon">
                  <ShieldCheck size={15} />
                </div>

                <div>
                  <p>
                    <span className="font-semibold text-foreground">
                      {data.profiles.find(
                        p => p.id === a.actor_id
                      )?.minecraft_username ?? 'Membru Staff'}
                    </span>

                    <br />

                    {a.action.replaceAll('.', ' · ')}
                  </p>

                  <small>{relativeTime(a.created_at)}</small>
                </div>
              </div>
            ))
          ) : (
            <EmptyState
              title={
                user
                  ? 'Nicio activitate momentan'
                  : 'Comunitatea ta, mereu conectată'
              }
              detail={
                user
                  ? 'Acțiunile administrative vor apărea aici pe măsură ce echipa își desfășoară activitatea.'
                  : 'Autentifică-te pentru a vedea ultimele actualizări și activitatea contului tău.'
              }
            />
          )}
        </section>

        <section className="panel">
          <div className="panel-heading mb-2">
            <div>
              <h2>
                <Ticket size={15} className="text-primary" />
                Tichete recente{' '}
                <span className="text-muted-foreground text-[10px]">
                  {user ? open.length : ''}
                </span>
              </h2>

              <p>Urmărește toate conversațiile comunității</p>
            </div>

            <Button size="sm" variant="ghost" asChild>
              <Link to="/tickets">
                Vezi toate
                <ChevronRight />
              </Link>
            </Button>
          </div>

          {tickets.length ? (
            <div className="table-wrap">
              <table className="void-table">
                <thead>
                  <tr>
                    <th>TICHET</th>
                    <th>CATEGORIE</th>
                    <th>STATUS</th>
                    <th>CREAT</th>
                  </tr>
                </thead>

                <tbody>
                  {tickets.slice(0, 4).map(t => (
                    <tr key={t.id}>
                      <td>
                        <Link
                          to="/tickets"
                          className="hover:text-primary"
                        >
                          <span className="text-muted-foreground text-[9px]">
                            {recordNumber(t)}
                          </span>

                          <div className="mt-1">{t.title}</div>
                        </Link>
                      </td>

                      <td>{t.category}</td>

                      <td>
                        <StatusBadge status={t.status} />
                      </td>

                      <td>{relativeTime(t.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              title="Nicio solicitare momentan"
              detail="Ai nevoie de ajutor? Deschide un tichet pentru a începe o conversație."
            />
          )}
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h2>
              <Megaphone size={15} className="text-primary" />
              Anunțuri
            </h2>

            <Button
              size="icon"
              variant="ghost"
              asChild
              aria-label="Vezi anunțurile"
            >
              <Link to="/announcements">
                <ArrowUpRight />
              </Link>
            </Button>
          </div>

          {records
            .filter(r => r.kind === 'announcements')
            .slice(0, 2)
            .map(a => (
              <div className="announcement" key={a.id}>
                <div className="flex gap-2 items-center">
                  <span className="status-badge">
                    {a.category}
                  </span>

                  <small className="text-muted-foreground text-[9px]">
                    {relativeTime(a.created_at)}
                  </small>
                </div>

                <h3>{a.title}</h3>
                <p>{a.body}</p>
              </div>
            ))}
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h2>
              <UsersRound size={15} className="text-primary" />
              Staff online{' '}
              <span
                className="status-badge"
                data-status="Published"
              >
                {online.length} online
              </span>
            </h2>

            <Button size="sm" variant="ghost" asChild>
              <Link to="/staff">
                Vezi echipa
                <ArrowRight />
              </Link>
            </Button>
          </div>

          {online.length ? (
            <div className="flex flex-wrap gap-6 p-5">
              {online.map(p => (
                <div
                  className="flex items-center gap-3"
                  key={p.id}
                >
                  <Avatar name={p.minecraft_username} />

                  <div>
                    <p className="text-[11px] mb-1">
                      {p.minecraft_username}
                    </p>

                    <RankBadge
                      {...(
                        rankFor(p.id)
                          ? { rank: rankFor(p.id) }
                          : {}
                      )}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state min-h-28">
              <UsersRound />

              <p>
                {user
                  ? 'Niciun membru Staff online momentan'
                  : 'Descoperă echipa VOIDCRAFT'}
              </p>
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h2>
              <ShieldCheck size={15} className="text-primary" />
              Gradele comunității
            </h2>
          </div>

          <div className="flex flex-wrap gap-2 p-5">
            {data?.ranks.map(r => (
              <RankBadge key={r.id} rank={r} />
            ))}
          </div>

          <div className="px-5 pb-5 text-[10px] text-muted-foreground flex items-center gap-2">
            <Clock3 size={12} />
            Fiecare contribuție contează.
          </div>
        </section>
      </div>
    </>
  );
}
