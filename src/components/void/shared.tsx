import { Link } from '@tanstack/react-router';
import { Shield, Inbox, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Rank } from '@/lib/void/model';
export function LogoMark(){return <svg className="brand-mark" viewBox="0 0 36 40" fill="none" aria-hidden="true"><path d="M2 4L10 1L18 22L26 1L34 4L24 33L18 39L12 33L2 4Z" fill="currentColor"/><path d="M11 6L18 25L25 6L21 28L18 32L15 28L11 6Z" fill="var(--background)"/><path d="M2 4L12 33L18 39L10 32L0 10L2 4Z" fill="var(--accent-foreground)"/></svg>}
export function Avatar({name,size=34}:{name?:string;size?:number}) { return name ? <img src={`https://mc-heads.net/avatar/${encodeURIComponent(name)}/${size}`} alt={`${name}'s Minecraft avatar`} width={size} height={size} className="avatar" loading="lazy" onError={e=>{e.currentTarget.style.visibility='hidden';}}/> : <div className="pixel-avatar" aria-label="Community avatar">{Array.from({length:16},(_,i)=><span key={i}/>)}</div>; }
export function RankBadge({rank}:{rank?:Rank | undefined}) { return <span className="rank-badge" data-color={rank?.color ?? 'blue'}><Shield size={10}/>{rank?.name ?? 'Member'}</span>; }
export function StatusBadge({status}:{status:string}) { return <span className="status-badge" data-status={status}><span>•</span>{status}</span>; }
export function EmptyState({title,detail}:{title:string;detail?:string}) { return <div className="empty-state"><Inbox/><p>{title}</p>{detail&&<small>{detail}</small>}</div>; }
export function SignInPrompt({what}:{what:string}) {return <div className="empty-state"><Shield/><p>Sign in to {what}</p><Button asChild size="sm"><Link to="/auth">Sign in</Link></Button></div>;}
export function Loading(){return <div className="empty-state"><LoaderCircle className="animate-spin"/><p>Connecting to VOID CRAFT…</p></div>;}
export function PageTitle({title,subtitle,children}:{title:string;subtitle:string;children?:React.ReactNode}) { return <div className="page-heading"><div><h1>{title}</h1><p>{subtitle}</p></div>{children}</div>; }
export function meta(title:string,description:string){return {meta:[{title:`${title} · VOID CRAFT`},{name:'description',content:description},{property:'og:title',content:`${title} · VOID CRAFT`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]};}
