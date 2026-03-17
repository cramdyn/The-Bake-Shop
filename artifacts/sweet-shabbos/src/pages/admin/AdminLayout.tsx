import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { ListOrdered, Receipt, UtensilsCrossed, Settings, Package } from "lucide-react";
import { useAdmin } from "@/store/use-store";
import { cn } from "@/lib/utils";
import Login from "./Login";

interface AdminLayoutProps {
  children: ReactNode;
}

const tabs = [
  { name: "Orders", path: "/admin/orders", icon: ListOrdered },
  { name: "Billing", path: "/admin/billing", icon: Receipt },
  { name: "Products", path: "/admin/products", icon: Package },
  { name: "Menu", path: "/admin/menu", icon: UtensilsCrossed },
  { name: "Settings", path: "/admin/settings", icon: Settings },
];

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [location] = useLocation();
  const { isAuthenticated } = useAdmin();

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-[#F2F2F7] flex flex-col pb-[58px]">
      <div className="flex-1 overflow-y-auto max-w-2xl mx-auto w-full">
        {children}
      </div>

      {/* iOS-style bottom tab bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-black/10 z-50 safe-area-bottom">
        <div className="flex items-stretch h-[58px] max-w-2xl mx-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              location === tab.path ||
              (location === "/admin" && tab.path === "/admin/orders");
            return (
              <Link
                key={tab.name}
                href={tab.path}
                className={cn(
                  "flex-1 flex flex-col items-center justify-center gap-0.5 transition-all active:opacity-60",
                  isActive ? "text-[#0071E3]" : "text-[#8E8E93]"
                )}
              >
                <Icon
                  className="w-[22px] h-[22px]"
                  strokeWidth={isActive ? 2.5 : 1.8}
                />
                <span className={cn(
                  "text-[10px] font-medium tracking-tight",
                  isActive ? "font-bold" : ""
                )}>
                  {tab.name}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
