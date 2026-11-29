import { createFileRoute } from '@tanstack/react-router';
import { ActivityPage } from '@/components/void/admin';
import { meta } from '@/components/void/shared';
export const Route=createFileRoute('/activity')({head:()=>meta('Activity & Audit Logs','Activity & Audit Logs for your VOID CRAFT community account.'),component:ActivityPage});
