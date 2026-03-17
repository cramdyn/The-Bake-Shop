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
import AdminMenu from "@/pages/admin/AdminMenu";
import Settings from "@/pages/admin/Settings";

const queryClient = new QueryClient();

// Main Router setup enforcing the Apple HIG App Container structure
function Router() {
  return (
    <div className="w-full min-h-screen bg-black flex justify-center">
      {/* Mobile constraint container simulating a phone screen on desktop */}
      <div className="w-full max-w-[480px] bg-[#F2F2F7] min-h-screen shadow-2xl relative overflow-x-hidden">
        <AnimatePresence mode="wait">
          <Switch>
            {/* Customer Routes */}
            <Route path="/" component={Menu} />
            <Route path="/checkout" component={Checkout} />
            <Route path="/success" component={Success} />

            {/* Admin Auth Route */}
            <Route path="/admin/login" component={Login} />

            {/* Admin Routes wrapped in Layout */}
            <Route path="/admin*">
              <AdminLayout>
                <Switch>
                  <Route path="/admin" component={Orders} />
                  <Route path="/admin/orders" component={Orders} />
                  <Route path="/admin/billing" component={Billing} />
                  <Route path="/admin/menu" component={AdminMenu} />
                  <Route path="/admin/settings" component={Settings} />
                </Switch>
              </AdminLayout>
            </Route>

            {/* 404 */}
            <Route component={NotFound} />
          </Switch>
        </AnimatePresence>
      </div>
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
