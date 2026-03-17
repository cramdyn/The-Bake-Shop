import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AnimatePresence } from "framer-motion";
import NotFound from "@/pages/not-found";

// App Pages
import Menu from "@/pages/customer/Menu";
import Checkout from "@/pages/customer/Checkout";
import Success from "@/pages/customer/Success";
import AdminLayout from "@/pages/admin/AdminLayout";
import Login from "@/pages/admin/Login";
import Orders from "@/pages/admin/Orders";
import Billing from "@/pages/admin/Billing";
import Products from "@/pages/admin/Products";
import AdminMenu from "@/pages/admin/AdminMenu";
import Settings from "@/pages/admin/Settings";

const queryClient = new QueryClient();

function AdminRoute({ component: Component }: { component: React.ComponentType }) {
  return (
    <AdminLayout>
      <Component />
    </AdminLayout>
  );
}

function Router() {
  return (
    <div className="w-full min-h-screen bg-[#F2F2F7]">
      <AnimatePresence mode="wait">
        <Switch>
          {/* Customer Routes */}
          <Route path="/" component={Menu} />
          <Route path="/checkout" component={Checkout} />
          <Route path="/success" component={Success} />

          {/* Admin Auth Route */}
          <Route path="/admin/login" component={Login} />

          {/* Admin Routes */}
          <Route path="/admin" component={() => <AdminRoute component={Orders} />} />
          <Route path="/admin/orders" component={() => <AdminRoute component={Orders} />} />
          <Route path="/admin/billing" component={() => <AdminRoute component={Billing} />} />
          <Route path="/admin/products" component={() => <AdminRoute component={Products} />} />
          <Route path="/admin/menu" component={() => <AdminRoute component={AdminMenu} />} />
          <Route path="/admin/settings" component={() => <AdminRoute component={Settings} />} />

          {/* 404 */}
          <Route component={NotFound} />
        </Switch>
      </AnimatePresence>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
