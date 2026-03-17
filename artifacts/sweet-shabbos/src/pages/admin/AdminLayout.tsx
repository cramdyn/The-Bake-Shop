import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { ListOrdered, Receipt, UtensilsCrossed, Settings, Package } from "lucide-react";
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
    { name: "Products", path: "/admin/products", icon: Package },
    { name: "Menu", path: "/admin/menu", icon: UtensilsCrossed },
    { name: "Settings", path: "/admin/settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F2F2F7] flex flex-col pb-[64px]">
      <div className="flex-1 overflow-y-auto max-w-5xl mx-auto w-full">
        {children}
      </div>

      {/* Admin Tab Bar */}
      <div className="fixed bottom-0 left-0 right-0 w-full bg-white border-t-[0.5px] border-black/10 pt-2 pb-2 flex justify-center gap-2 z-50">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = location === tab.path || (location === '/admin' && tab.name === 'Orders');
          return (
            <Link key={tab.name} href={tab.path} className={cn(
              "flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium transition-all active:opacity-60",
              isActive ? "bg-[#0071E3]/10 text-[#0071E3]" : "text-[#86868B] hover:text-[#1D1D1F]"
            )}>
              <Icon 
                className="w-[18px] h-[18px]" 
                strokeWidth={isActive ? 2.5 : 2}
              />
              <span>{tab.name}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
