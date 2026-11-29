import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { permissionKeys } from './model';
const recordSchema = z.object({ action: z.enum(['create','update','delete']), kind: z.enum(['tickets','applications','rules','announcements','punishments','notifications','settings']).optional(), id: z.uuid().optional(), title: z.string().trim().min(1).max(200).optional(), body: z.string().max(10000).optional(), category: z.string().max(80).optional(), status: z.string().max(30).optional(), assigned_to: z.uuid().nullable().optional(), payload: z.record(z.string(),z.json()).optional(), position: z.number().int().min(0).max(10000).optional() }).refine(v => v.action === 'create' ? Boolean(v.kind && v.title) : Boolean(v.id), 'Missing record details');
export const saveRecord = createServerFn({ method:'POST' }).middleware([requireSupabaseAuth]).inputValidator((input: z.input<typeof recordSchema>) => recordSchema.parse(input)).handler(async ({ data, context }) => {
  const { data: id, error } = await context.supabase.rpc('manage_record', { input: data });
  if (error) throw new Error(error.message); return id;
});
const messageSchema = z.object({ target: z.uuid(), content: z.string().trim().min(1).max(10000), staff_note: z.boolean() });
export const postMessage = createServerFn({ method:'POST' }).middleware([requireSupabaseAuth]).inputValidator((input: z.input<typeof messageSchema>) => messageSchema.parse(input)).handler(async ({ data, context }) => {
  const { data: id, error } = await context.supabase.rpc('send_message', data); if (error) throw new Error(error.message); return id;
});
const staffSchema = z.object({ user_id:z.uuid(), rank_id:z.uuid().nullable().optional(), action:z.enum(['rank','remove','permissions']), permission:z.enum(permissionKeys).optional(), allowed:z.boolean().optional() }).refine(v => v.action !== 'permissions' || (v.permission && typeof v.allowed === 'boolean'), 'Missing permission');
export const saveStaff = createServerFn({ method:'POST' }).middleware([requireSupabaseAuth]).inputValidator((input:z.input<typeof staffSchema>) => staffSchema.parse(input)).handler(async ({ data, context }) => { const { error } = await context.supabase.rpc('manage_staff',{ input:data }); if (error) throw new Error(error.message); return true; });
const rankSchema = z.object({ id:z.uuid().optional(), name:z.string().trim().min(2).max(40), color:z.enum(['violet','gold','pink','red','cyan','blue','green','mint']), weight:z.number().int().min(0).max(100), permissions:z.array(z.enum(permissionKeys)) });
export const saveRank = createServerFn({ method:'POST' }).middleware([requireSupabaseAuth]).inputValidator((input:z.input<typeof rankSchema>) => rankSchema.parse(input)).handler(async ({ data, context }) => { const { data: id,error }=await context.supabase.rpc('manage_rank',{ input:data }); if (error) throw new Error(error.message); return id; });
const moveSchema=z.object({target:z.uuid(),direction:z.union([z.literal(-1),z.literal(1)])});
export const moveRecord=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:z.input<typeof moveSchema>)=>moveSchema.parse(input)).handler(async({data,context})=>{const {error}=await context.supabase.rpc('move_record',data);if(error)throw new Error(error.message);return true;});
