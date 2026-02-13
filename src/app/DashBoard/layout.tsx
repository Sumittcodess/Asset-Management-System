import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
// Note: The import path changes because we are now inside the DashBoard folder
import SideToggle from "./_components/SideToggle" 

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <SideToggle />
      <main className="w-full">
        {/* We add w-full to ensure the main content stretches correctly */}
        <SidebarTrigger />
        {children}
      </main>
    </SidebarProvider>
  )
}