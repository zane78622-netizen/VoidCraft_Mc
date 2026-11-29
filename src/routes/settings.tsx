import { createFileRoute } from '@tanstack/react-router';
import { SettingsPage } from '@/components/void/admin';
import { meta } from '@/components/void/shared';
export const Route=createFileRoute('/settings')({head:()=>meta('Website & System Settings','Website & System Settings for your VOID CRAFT community account.'),component:SettingsPage});
