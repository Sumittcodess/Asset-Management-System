'use client';

import { SidebarTrigger } from '@/components/ui/sidebar';
import NotificationBox from '../notifications/_components/NotificationBox';

export default function Navbar() {
  return (
    <div className="flex justify-between">
      <SidebarTrigger className="mt-5 ml-5  [&>svg]:!h-7 [&>svg]:!w-7" />
      <NotificationBox />
    </div>
  );
}
