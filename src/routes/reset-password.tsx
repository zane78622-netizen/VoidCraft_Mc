import { createFileRoute } from '@tanstack/react-router';
import { ResetPasswordPage } from '@/components/void/auth';
import { meta } from '@/components/void/shared';
export const Route=createFileRoute('/reset-password')({head:()=>meta('Reset Password','Reset Password for your VOID CRAFT community account.'),component:ResetPasswordPage});
