import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
// Note: The import path changes because we are now inside the DashBoard folder
import SideToggle from '../../custom-components/SideToggle';
import Navbar from './_components/Navbar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <SideToggle />
      <main className="w-full">
        {/* We add w-full to ensure the main content stretches correctly */}
        <Navbar />
        {children}
      </main>
    </SidebarProvider>
  );
}
