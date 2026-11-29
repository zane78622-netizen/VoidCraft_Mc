import { createFileRoute } from '@tanstack/react-router';
import { Dashboard } from '@/components/void/dashboard';
import { meta } from '@/components/void/shared';
export const Route = createFileRoute('/')({ head:()=>meta('Dashboard','VOID CRAFT community dashboard. Connect with staff, get support, and follow the latest Minecraft community updates.'), component:Dashboard });
