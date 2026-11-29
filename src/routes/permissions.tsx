import { createFileRoute } from '@tanstack/react-router';
import { PermissionsPage } from '@/components/void/staff';
import { meta } from '@/components/void/shared';
export const Route=createFileRoute('/permissions')({head:()=>meta('Ranks & Permissions','Ranks & Permissions for your VOID CRAFT community account.'),component:PermissionsPage});
