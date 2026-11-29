import { createFileRoute } from '@tanstack/react-router';
import { AccountPage } from '@/components/void/auth';
import { meta } from '@/components/void/shared';
export const Route=createFileRoute('/account')({head:()=>meta('My Account','My Account for your VOID CRAFT community account.'),component:AccountPage});
