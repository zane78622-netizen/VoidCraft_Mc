import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { ShieldCheck,UsersRound,Ticket,ClipboardList,BookOpen,Gavel,Activity,Settings,ArrowUpRight,Save,Bell,Check } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useCommunity } from '@/lib/void/context';
import { saveRecord } from '@/lib/void/actions.functions';
import { supabase } from '@/integrations/supabase/client';
import { getQuestions,relativeTime,payloadObject } from '@/lib/void/model';
import { PageTitle,EmptyState,SignInPrompt,RankBadge } from './shared';

export function AdministrationPage(){
 const {user,rank,can}=useCommunity();

 const features=[
  {name:'Gestionare staff',to:'/staff',icon:UsersRound,key:'staff'},
  {name:'Permisiuni ranguri',to:'/permissions',icon:ShieldCheck,key:'staff'},
  {name:'Tichete de suport',to:'/tickets',icon:Ticket,key:'tickets'},
  {name:'Aplicații',to:'/applications',icon:ClipboardList,key:'applications'},
  {name:'Regulamentul comunității',to:'/rules',icon:BookOpen,key:'rules'},
  {name:'Sancțiuni',to:'/punishments',icon:Gavel,key:'punishments'},
  {name:'Jurnal de activitate',to:'/activity',icon:Activity,key:'audit'},
  {name:'Setări sistem',to:'/settings',icon:Settings,key:'settings'}
 ] as const;

 return <><PageTitle title={rank?.system_key==='founder'?'Panou de control Founder':'Administrare'} subtitle="Comunitatea ta. Gestionată cu încredere."/>
 {!user?<SignInPrompt what="accesarea panoului de administrare"/>:!rank?<EmptyState title="Este necesar accesul de administrator" detail="Contul tău nu are permisiuni de staff."/>:<><div className="flex items-center gap-3 mb-6"><ShieldCheck className="text-primary" size={24}/><RankBadge rank={rank}/><span className="text-muted-foreground text-xs">{rank.system_key==='founder'?'Control complet asupra platformei':'Acces în funcție de rang'}</span></div><div className="rank-grid">{features.filter(f=>can(f.key)).map(f=><Link className="record-item group hover:border-primary transition-colors" key={f.to} to={f.to}><div className="flex justify-between"><f.icon className="text-primary" size={24}/><ArrowUpRight size={16} className="text-muted-foreground group-hover:text-primary"/></div><h3>{f.name}</h3><span className="text-muted-foreground text-xs">Gestionează {f.name.toLowerCase()}</span></Link>)}</div></>}</>;
}

export function ActivityPage(){
 const {user,data,can,profileFor}=useCommunity();
 const [filter,setFilter]=useState('All');
 const [search,setSearch]=useState('');

 const items=(data?.audit ?? []).filter(a=>(filter==='All'||a.action.startsWith(filter.toLowerCase()))&&`${a.action} ${profileFor(a.actor_id)?.minecraft_username ?? ''}`.toLowerCase().includes(search.toLowerCase()));

 return <><PageTitle title="Activitate și jurnal de acțiuni" subtitle="Un istoric transparent al fiecărei decizii administrative."/>
 {!user?<SignInPrompt what="vizualizarea jurnalului de activitate"/>:!can('audit')?<EmptyState title="Accesul la jurnalul de acțiuni este restricționat"/>:<><div className="filters"><div className="filter-tabs">{['All','Staff','Tickets','Applications','Rules','Rank'].map(f=><Button variant={filter===f?'secondary':'ghost'} size="sm" key={f} onClick={()=>setFilter(f)}>{f==='All'?'Toate':f==='Staff'?'Staff':f==='Tickets'?'Tichete':f==='Applications'?'Aplicații':f==='Rules'?'Reguli':'Rang'}</Button>)}</div><div className="field !m-0"><input aria-label="Caută în jurnalul de acțiuni" placeholder="Caută activitate…" value={search} onChange={e=>setSearch(e.target.value)}/></div></div><section className="panel"><div className="table-wrap"><table className="void-table"><thead><tr><th>UTILIZATOR</th><th>ACȚIUNE</th><th>DETALII</th><th>ORA</th></tr></thead><tbody>{items.map(a=><tr key={a.id}><td>{profileFor(a.actor_id)?.minecraft_username ?? 'Sistem'}</td><td><span className="status-badge">{a.action.replaceAll('.',' · ')}</span></td><td>{String(payloadObject(a.details)['title'] ?? (a.target_id?.slice(0,8) ?? '—'))}</td><td title={new Date(a.created_at).toLocaleString()}>{relativeTime(a.created_at)}</td></tr>)}</tbody></table></div>{!items.length&&<EmptyState title="Nu există activitate corespunzătoare" detail="Acțiunile sunt înregistrate automat pe măsură ce echipa ta gestionează comunitatea."/>}</section></>}</>;
}

export function NotificationsPage(){
 const {data,user,refresh}=useCommunity();
 const items=data?.records.filter(r=>r.kind==='notifications'&&r.owner_id===user?.id) ?? [];

 async function read(id:string){
  const {error}=await supabase.rpc('read_notification',{target:id});
  if(error)toast.error(error.message);
  else void refresh();
 }

 return <><PageTitle title="Notificări" subtitle="Cele mai recente actualizări despre contul și aplicațiile tale."/>
 {!user?<SignInPrompt what="vizualizarea notificărilor"/>:items.length?<div className="record-list">{items.map(r=><article className="record-item flex gap-4 items-start" key={r.id}><Bell size={19} className="text-primary mt-1"/><div className="flex-1"><h3 className="!mt-0">{r.title}</h3><p className="record-body">{r.body}</p><small className="text-muted-foreground">{relativeTime(r.created_at)}</small></div>{r.status==='Unread'&&<Button size="icon" variant="ghost" title="Marchează ca citită" aria-label={`Marchează notificarea ${r.title} ca citită`} onClick={()=>{void read(r.id);}}><Check/></Button>}</article>)}</div>:<EmptyState title="Ai verificat toate notificările" detail="Deciziile privind aplicațiile și actualizările importante ale contului vor apărea aici."/>}</>;
}

export function SettingsPage(){
 const {data,user,can,refresh}=useCommunity();
 const save=useServerFn(saveRecord);
 const config=data?.records.find(r=>r.kind==='settings'&&r.title==='Application questions');
 const settings=data?.records.find(r=>r.kind==='settings'&&r.title==='Community settings');
 const [questions,setQuestions]=useState<string|null>(null);
 const [serverAddress,setServerAddress]=useState<string|null>(null);
 const [motd,setMotd]=useState<string|null>(null);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 const payload=payloadObject(settings?.payload ?? null);

 async function submitQuestions(e:React.FormEvent){
  e.preventDefault();
  setBusy(true);
  try{
   const lines=(questions ?? getQuestions(config?.payload ?? null).join('\n')).split('\n').map(s=>s.trim()).filter(Boolean);
   if(!lines.length)throw new Error('Adaugă cel puțin o întrebare.');
   await save({data:{action:config?'update':'create',...(config?{id:config.id}:{}),kind:'settings',title:'Application questions',payload:{questions:lines}}});
   await refresh();
   setMessage('Întrebările pentru aplicație au fost salvate.');
  }catch(e){
   toast.error(e instanceof Error?e.message:'Nu s-a putut salva');
  }finally{
   setBusy(false);
  }
 }

 async function submitSettings(e:React.FormEvent){
  e.preventDefault();
  setBusy(true);
  try{
   await save({data:{action:settings?'update':'create',...(settings?{id:settings.id}:{}),kind:'settings',title:'Community settings',payload:{serverAddress:serverAddress ?? String(payload['serverAddress'] ?? ''),motd:motd ?? String(payload['motd'] ?? '')}}});
   await refresh();
   setMessage('Setările comunității au fost salvate.');
  }catch(e){
   toast.error(e instanceof Error?e.message:'Nu s-a putut salva');
  }finally{
   setBusy(false);
  }
 }

 return <><PageTitle title="Setările site-ului și ale sistemului" subtitle="Menține configurația comunității actualizată."/>
 {!user?<SignInPrompt what="gestionarea setărilor site-ului"/>:!can('settings')?<EmptyState title="Setările sistemului sunt restricționate"/>:<div className="max-w-2xl"><h2 className="text-lg font-semibold">Configurarea comunității</h2><form onSubmit={submitSettings}><div className="field"><label htmlFor="server-address">Adresa serverului Minecraft</label><input id="server-address" maxLength={200} value={serverAddress ?? String(payload['serverAddress'] ?? '')} onChange={e=>setServerAddress(e.target.value)}/></div><div className="field"><label htmlFor="server-motd">Mesajul comunității</label><textarea id="server-motd" maxLength={1000} value={motd ?? String(payload['motd'] ?? '')} onChange={e=>setMotd(e.target.value)}/></div><Button disabled={busy} type="submit"><Save/>Salvează configurația</Button></form><div className="border-t border-border mt-8 pt-7"><h2 className="text-lg font-semibold">Întrebări pentru aplicațiile staff</h2><form onSubmit={submitQuestions}><div className="field"><label htmlFor="application-questions">Întrebări · câte una pe fiecare rând</label><textarea className="!min-h-44" id="application-questions" required value={questions ?? getQuestions(config?.payload ?? null).join('\n')} onChange={e=>setQuestions(e.target.value)}/></div><Button disabled={busy} type="submit"><Save/>Salvează formularul de aplicare</Button></form></div><div className="border-t border-border mt-8 pt-7"><h2 className="text-lg font-semibold mb-4">Configurarea tichetelor</h2><div className="flex flex-wrap gap-2">{['Technical Support','Complaints','Player Reports','Unban Requests','General Questions','Other Issues'].map(c=><span className="status-badge" key={c}>{c==='Technical Support'?'Suport tehnic':c==='Complaints'?'Reclamații':c==='Player Reports'?'Raportări jucători':c==='Unban Requests'?'Cereri de debanare':c==='General Questions'?'Întrebări generale':'Alte probleme'}</span>)}</div><p className="text-muted-foreground text-xs mt-4">Accesul la tichete depinde de rang și de permisiunile individuale.</p><Button asChild size="sm" variant="outline" className="mt-4"><Link to="/permissions"><ShieldCheck/>Configurează permisiunile tichetelor</Link></Button></div>{message&&<p className="success-text mt-5" role="status">{message}</p>}</div>}</>;
}
