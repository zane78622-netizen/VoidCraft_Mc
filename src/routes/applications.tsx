import { createFileRoute } from '@tanstack/react-router';
import { RecordsPage } from '@/components/void/records';
import { meta } from '@/components/void/shared';
export const Route=createFileRoute('/applications')({head:()=>meta('Staff Applications','Staff Applications for the VOID CRAFT Minecraft community.'),component:Page});
function Page(){return <RecordsPage section="applications"/>;}
