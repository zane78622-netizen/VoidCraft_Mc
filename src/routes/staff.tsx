import { createFileRoute } from '@tanstack/react-router';
import { StaffPage } from '@/components/void/staff';
import { meta } from '@/components/void/shared';
export const Route=createFileRoute('/staff')({head:()=>meta('Staff Management','Staff Management for your VOID CRAFT community account.'),component:StaffPage});
