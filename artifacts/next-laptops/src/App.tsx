import { useEffect } from "react";
import { Switch, Route, Router as WouterRouter, Redirect } from 'wouter';
import { QueryClientProvider } from "@tanstack/react-query";
import { getGetNextAdminMeQueryKey } from "@workspace/api-client-react";
import { queryClient } from "@/lib/queryClient";
import { CartProvider } from "@/store/cartStore";
import { ThemeProvider } from 'next-themes';
import { RouteTransitionEffects } from '@/components/RouteTransitionEffects';
import { Toaster } from '@/components/ui/toaster';

// Layouts
import { PublicLayout } from "@/components/layout/PublicLayout";
import { AdminLayout } from "@/components/layout/AdminLayout";

// Pages will be imported here
import Home from "@/pages/Home";
import Products from "@/pages/Products";
import ProductDetail from "@/pages/ProductDetail";
import Cart from "@/pages/Cart";
import Checkout from "@/pages/Checkout";
import OrderConfirmation from "@/pages/OrderConfirmation";
import AdminDashboard from "@/pages/admin/Dashboard";
import AdminProducts from "@/pages/admin/Products";
import AdminProductForm from "@/pages/admin/ProductForm";
import AdminOrders from "@/pages/admin/Orders";
import AdminOrderDetail from "@/pages/admin/OrderDetail";
import AdminCustomers from "@/pages/admin/Customers";
import AdminSettings from "@/pages/admin/Settings";
import AdminLogin from "@/pages/admin/Login";
import NotFound from "@/pages/not-found";

import Faq from "@/pages/Faq";
import About from "@/pages/About";
import Contact from "@/pages/Contact";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

import { useGetNextAdminMe } from "@/hooks/use-api";

function AdminAuthShell({ children, entry = false }: { children: React.ReactNode; entry?: boolean }) {
  const { data, isLoading, error } = useGetNextAdminMe({
    query: {
      queryKey: getGetNextAdminMeQueryKey(),
      retry: false,
      staleTime: 0,
    },
    request: { credentials: 'same-origin' },
  });

  if (isLoading) {
    return <div className="flex min-h-[100dvh] items-center justify-center bg-background"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" aria-label="جارٍ التحقق من الجلسة"></div></div>;
  }

  if (error || !data) return entry ? <AdminLogin /> : <Redirect to="/admin" />;

  return <AdminLayout>{children}</AdminLayout>;
}

function AdminProtect({ children, entry = false }: { children: React.ReactNode; entry?: boolean }) {
  return <AdminAuthShell entry={entry}>{children}</AdminAuthShell>;
}

function AppRoutes() {
  useEffect(() => {
    document.documentElement.dir = 'rtl';
    document.documentElement.lang = 'ar';
  }, []);

  return (
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} storageKey="next-laptops-theme">
       <QueryClientProvider client={queryClient}>
        <CartProvider>
          <RouteTransitionEffects />
          <Toaster />
          <Switch>
            {/* Public Routes */}
            <Route path="/">
              <PublicLayout><Home /></PublicLayout>
            </Route>
            <Route path="/products">
              <PublicLayout><Products /></PublicLayout>
            </Route>
            <Route path="/product/:slug">
              <PublicLayout><ProductDetail /></PublicLayout>
            </Route>
            <Route path="/cart">
              <PublicLayout><Cart /></PublicLayout>
            </Route>
            <Route path="/checkout">
              <PublicLayout><Checkout /></PublicLayout>
            </Route>
            <Route path="/order/:id">
              <PublicLayout><OrderConfirmation /></PublicLayout>
            </Route>
            
            {/* Static Pages */}
            <Route path="/faq"><PublicLayout><Faq /></PublicLayout></Route>
            <Route path="/about"><PublicLayout><About /></PublicLayout></Route>
            <Route path="/contact"><PublicLayout><Contact /></PublicLayout></Route>

            {/* Admin Routes */}
            <Route path="/admin">
              <AdminProtect entry><AdminDashboard /></AdminProtect>
            </Route>
            <Route path="/admin/products">
              <AdminProtect><AdminProducts /></AdminProtect>
            </Route>
            <Route path="/admin/products/new">
              <AdminProtect><AdminProductForm /></AdminProtect>
            </Route>
            <Route path="/admin/products/:id/edit">
              <AdminProtect><AdminProductForm /></AdminProtect>
            </Route>
            <Route path="/admin/orders">
              <AdminProtect><AdminOrders /></AdminProtect>
            </Route>
            <Route path="/admin/orders/:id">
              <AdminProtect><AdminOrderDetail /></AdminProtect>
            </Route>
            <Route path="/admin/customers">
              <AdminProtect><AdminCustomers /></AdminProtect>
            </Route>
            <Route path="/admin/settings">
              <AdminProtect><AdminSettings /></AdminProtect>
            </Route>

            <Route>
              <PublicLayout><NotFound /></PublicLayout>
            </Route>
          </Switch>
        </CartProvider>
      </QueryClientProvider>
      </ThemeProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <AppRoutes />
    </WouterRouter>
  );
}

export default App;
