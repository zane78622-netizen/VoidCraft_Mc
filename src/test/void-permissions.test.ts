import { describe,it,expect } from 'vitest';
import { defaultRanks,ticketCategories,hasPermission,ticketTransitions,getQuestions } from '@/lib/void/model';
import type { Rank } from '@/lib/void/model';
const rank:Rank={id:'r',name:'Helper',color:'green',weight:20,permissions:['tickets'],system_key:'helper'};
describe('VOID CRAFT access rules',()=>{
 it('contains the eight requested default staff ranks',()=>{expect([...defaultRanks]).toEqual(['T-Helper','Helper','Moderator','Admin','Supervisor','Manager','Co-Founder','Founder']);});
 it('offers the six requested ticket categories',()=>{expect([...ticketCategories]).toEqual(['Technical Support','Complaints','Player Reports','Unban Requests','General Questions','Other Issues']);});
 it('denies management to ordinary unsigned members',()=>{expect(hasPermission(undefined,[],'staff')).toBe(false);});
 it('enforces rank-scoped permissions',()=>{expect(hasPermission(rank,[],'tickets')).toBe(true);expect(hasPermission(rank,[],'staff')).toBe(false);});
 it('supports individual permission denial and grants',()=>{expect(hasPermission(rank,[{permission:'tickets',allowed:false}],'tickets')).toBe(false);expect(hasPermission(rank,[{permission:'staff',allowed:true}],'staff')).toBe(true);});
 it('gives Founder full access despite overrides',()=>{expect(hasPermission({...rank,system_key:'founder'},[{permission:'staff',allowed:false}],'staff')).toBe(true);});
 it('allows closed tickets to be reopened',()=>{expect(ticketTransitions('Closed')).toEqual(['Open']);});
 it('allows open tickets to be claimed or closed',()=>{expect(ticketTransitions('Open')).toEqual(['In progress','Closed']);});
 it('reads customizable application questions from persisted configuration',()=>{expect(getQuestions({questions:['Why join?',42,'Experience?']})).toEqual(['Why join?','Experience?']);});
});