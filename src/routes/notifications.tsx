import { createFileRoute } from '@tanstack/react-router';
import { NotificationsPage } from '@/components/void/admin';
import { meta } from '@/components/void/shared';
export const Route=createFileRoute('/notifications')({head:()=>meta('Notifications','Notifications for your VOID CRAFT community account.'),component:NotificationsPage});
