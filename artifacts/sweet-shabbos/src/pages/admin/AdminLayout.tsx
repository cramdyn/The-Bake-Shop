import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { ListOrdered, Receipt, UtensilsCrossed, Settings, LogOut } from "lucide-react";
import { useAdmin } from "@/store/use-store";
import { cn } from "@/lib/utils";
import Login from "./Login";

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [location] = useLocation();
  const { isAuthenticated, logout } = useAdmin();

  if (!isAuthenticated) {
    return <Login />;
  }

  const tabs = [
    { name: "Orders", path: "/admin/orders", icon: ListOrdered },
    { name: "Billing", path: "/admin/billing", icon: Receipt },
    { name: "Menu", path: "/admin/menu", icon: UtensilsCrossed },
    { name: "Settings", path: "/admin/settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F2F2F7] flex flex-col pb-[84px]">
      <div className="flex-1 overflow-y-auto">
        {children}
      </div>

      {/* Admin Tab Bar */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-white border-t-[0.5px] border-black/10 pb-safe pt-2 flex justify-around z-50">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = location === tab.path || (location === '/admin' && tab.name === 'Orders');
          return (
            <Link key={tab.name} href={tab.path} className="flex flex-col items-center gap-1 w-16 active:opacity-50 transition-opacity">
              <Icon 
                className={cn("w-6 h-6", isActive ? "text-[#0071E3]" : "text-[#86868B]")} 
                strokeWidth={isActive ? 2.5 : 2}
              />
              <span className={cn("text-[10px] font-medium", isActive ? "text-[#0071E3]" : "text-[#86868B]")}>
                {tab.name}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
