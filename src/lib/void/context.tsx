import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { hasPermission } from './model';
import type { Profile, Rank, RecordRow } from './model';
function useCommunityData() {
  const queryClient = useQueryClient();
  const [user,setUser]=useState<User | null>(null);
  const [authReady,setAuthReady]=useState(false);
  useEffect(() => {
    let active=true;
    const {data:{subscription}} = supabase.auth.onAuthStateChange((event,session) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED' || event === 'INITIAL_SESSION') {
        setUser(session?.user ?? null); setAuthReady(true);
        if(event==='SIGNED_OUT') queryClient.removeQueries({queryKey:['community']});
        else if(event!=='INITIAL_SESSION') void queryClient.invalidateQueries({queryKey:['community']});
      }
    });
    void supabase.auth.getUser().then(({data}) => {if(active){setUser(data.user);setAuthReady(true);}});
    return () => {active=false;subscription.unsubscribe();};
  },[queryClient]);
  const query = useQuery({ queryKey:['community',user?.id ?? 'public'], enabled:authReady, refetchInterval:user ? 30000 : false, queryFn:async () => {
    const [records,ranks,profiles,roles,overrides,audit] = await Promise.all([
      supabase.from('records').select('*').order('position').order('created_at',{ascending:false}).limit(500),
      supabase.from('ranks').select('*').order('weight',{ascending:false}),
      user ? supabase.from('profiles').select('*').limit(500) : Promise.resolve({data:[],error:null}),
      user ? supabase.from('user_roles').select('*').limit(500) : Promise.resolve({data:[],error:null}),
      user ? supabase.from('permission_overrides').select('*').limit(500) : Promise.resolve({data:[],error:null}),
      user ? supabase.from('audit_logs').select('*').order('created_at',{ascending:false}).limit(100) : Promise.resolve({data:[],error:null}),
    ]);
    for (const result of [records,ranks,profiles,roles,overrides,audit]) { if(result.error) throw new Error(result.error.message); }
    return {records:records.data ?? [],ranks:ranks.data ?? [],profiles:profiles.data ?? [],roles:roles.data ?? [],overrides:overrides.data ?? [],audit:audit.data ?? []};
  }});
  const data=query.data;
  const profile=data?.profiles.find(p=>p.id===user?.id);
  const role=data?.roles.find(r=>r.user_id===user?.id);
  const rank=data?.ranks.find(r=>r.id===role?.rank_id);
  useEffect(() => {
    if(!user) return;
    const heartbeat=()=>{void supabase.from('profiles').update({last_seen:new Date().toISOString()}).eq('id',user.id).then(()=>{});};
    heartbeat();const timer=setInterval(heartbeat,120000);return ()=>clearInterval(timer);
  },[user?.id]);
  const can=(key:string)=>hasPermission(rank,data?.overrides.filter(o=>o.user_id===user?.id) ?? [],key);
  const refresh=()=>queryClient.invalidateQueries({queryKey:['community']});
  const rankFor=(id:string|null)=>data?.ranks.find(r=>r.id===data.roles.find(x=>x.user_id===id)?.rank_id);
  const profileFor=(id:string|null)=>data?.profiles.find(p=>p.id===id);
  return {user,profile,rank,can,refresh,rankFor,profileFor,authReady,loading:!authReady||query.isPending,error:query.error,data};
}
type CommunityContext = ReturnType<typeof useCommunityData>;
const Context=createContext<CommunityContext | null>(null);
export function CommunityProvider({children}:{children:ReactNode}) { const state=useCommunityData(); return <Context.Provider value={state}>{children}</Context.Provider>; }
export function useCommunity() { const context=useContext(Context); if(!context) throw new Error('Missing community context');return context; }
