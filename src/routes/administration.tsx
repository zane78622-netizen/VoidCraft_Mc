import { createFileRoute } from '@tanstack/react-router';
import { AdministrationPage } from '@/components/void/admin';
import { meta } from '@/components/void/shared';
export const Route=createFileRoute('/administration')({head:()=>meta('Administration','Administration for your VOID CRAFT community account.'),component:AdministrationPage});
