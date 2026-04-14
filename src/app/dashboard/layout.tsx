import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
// Note: The import path changes because we are now inside the DashBoard folder
import SideToggle from "../../custom-components/SideToggle"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <SideToggle />
      <main className="w-full">
        {/* We add w-full to ensure the main content stretches correctly */}
        <SidebarTrigger className="mt-5 ml-5 [&>svg]:!h-7 [&>svg]:!w-7"/>
        {children}
      </main>
    </SidebarProvider>
  )
}