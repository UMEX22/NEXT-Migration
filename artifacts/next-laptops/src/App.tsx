import { useEffect, useRef } from "react";
import { ClerkProvider, SignIn, SignUp, Show, useClerk } from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';
import { Switch, Route, useLocation, Router as WouterRouter, Redirect } from 'wouter';
import { QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { CartProvider } from "@/store/cartStore";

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
import NotFound from "@/pages/not-found";

import Faq from "@/pages/Faq";
import About from "@/pages/About";
import Contact from "@/pages/Contact";

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!clerkPubKey) {
  throw new Error('Missing VITE_CLERK_PUBLISHABLE_KEY in .env file');
}

const clerkAppearance = {
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/brand/next-wordmark.png`,
  },
  variables: {
    colorPrimary: "hsl(219 98% 53%)",
    colorForeground: "hsl(240 33% 98%)",
    colorMutedForeground: "hsl(240 5% 65%)",
    colorDanger: "hsl(0 62% 30%)",
    colorBackground: "hsl(240 22% 5%)",
    colorInput: "hsl(240 15% 15%)",
    colorInputForeground: "hsl(240 33% 98%)",
    colorNeutral: "hsl(240 15% 15%)",
    fontFamily: "Tajawal, sans-serif",
    borderRadius: "0.5rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-secondary-dark rounded-2xl w-[440px] max-w-full overflow-hidden border border-text-on-dark/10 shadow-xl",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "text-text-on-dark font-bold",
    headerSubtitle: "text-text-on-dark/60",
    socialButtonsBlockButtonText: "text-text-on-dark font-medium",
    formFieldLabel: "text-text-on-dark/80",
    footerActionLink: "text-primary hover:text-primary/80",
    footerActionText: "text-text-on-dark/60",
    dividerText: "text-text-on-dark/40",
    identityPreviewEditButton: "text-primary",
    formFieldSuccessText: "text-green-500",
    alertText: "text-text-on-dark",
    logoBox: "mb-6 flex justify-center",
    logoImage: "h-8",
    socialButtonsBlockButton: "border-text-on-dark/10 hover:bg-text-on-dark/5",
    formButtonPrimary: "bg-primary hover:bg-primary/90 text-primary-foreground shadow-md",
    formFieldInput: "bg-secondary border-text-on-dark/10 text-text-on-dark focus:border-primary",
    footerAction: "bg-transparent",
    dividerLine: "bg-text-on-dark/10",
    alert: "bg-red-500/10 border-red-500/20",
    otpCodeFieldInput: "bg-secondary border-text-on-dark/10 text-text-on-dark",
    formFieldRow: "mb-4",
    main: "flex flex-col gap-4",
  },
};

function SignInPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-secondary-dark px-4" dir="ltr">
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-secondary-dark px-4" dir="ltr">
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </div>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const queryClientRef = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (
        prevUserIdRef.current !== undefined &&
        prevUserIdRef.current !== userId
      ) {
        queryClientRef.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, queryClientRef]);

  return null;
}

import { useGetNextAdminMe } from "@/hooks/use-api";
import { AlertTriangle, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

function AdminAuthShell({ children }: { children: React.ReactNode }) {
  const { data, isLoading, error } = useGetNextAdminMe();
  const { signOut } = useClerk();

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center bg-secondary-dark"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div></div>;
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-secondary-dark p-4 text-text-on-dark">
        <div className="bg-card text-card-foreground p-8 rounded-2xl max-w-md w-full text-center border shadow-xl">
          <AlertTriangle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">وصول مرفوض</h2>
          <p className="text-muted-foreground mb-8">عذراً، حسابك الحالي ليس لديه صلاحية الدخول كمسؤول.</p>
          <Button onClick={() => signOut({ redirectUrl: '/' })} className="w-full h-12">
            <LogOut className="w-4 h-4 ml-2" /> تسجيل الخروج
          </Button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return <AdminLayout>{children}</AdminLayout>;
}

function AdminProtect({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Show when="signed-in">
        <AdminAuthShell>{children}</AdminAuthShell>
      </Show>
      <Show when="signed-out">
        <Redirect to="/sign-in" />
      </Show>
    </>
  );
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  useEffect(() => {
    document.documentElement.dir = 'rtl';
    document.documentElement.lang = 'ar';
  }, []);

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "تسجيل الدخول",
            subtitle: "تسجيل الدخول كمدير أو عميل",
          },
        },
        signUp: {
          start: {
            title: "إنشاء حساب",
            subtitle: "سجل حسابك في المتجر",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <CartProvider>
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

            {/* Auth */}
            <Route path="/sign-in/*?" component={SignInPage} />
            <Route path="/sign-up/*?" component={SignUpPage} />
            <Route path="/admin/login">
              <Redirect to="/sign-in" />
            </Route>

            {/* Admin Routes */}
            <Route path="/admin">
              <AdminProtect><AdminDashboard /></AdminProtect>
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
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}

export default App;
