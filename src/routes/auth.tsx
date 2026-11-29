import { createFileRoute } from '@tanstack/react-router';
import { AuthPage } from '@/components/void/auth';
import { meta } from '@/components/void/shared';
export const Route=createFileRoute('/auth')({head:()=>meta('Sign In & Registration','Sign In & Registration for your VOID CRAFT community account.'),component:AuthPage});
