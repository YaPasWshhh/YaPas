import { useEffect, useRef } from "react";
import { ClerkProvider, SignIn, SignUp, Show, useClerk } from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';
import { Switch, Route, useLocation, Router as WouterRouter } from 'wouter';
import { QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";

import Home from "@/pages/Home";
import Actualites from "@/pages/actualites";
import ArticleDetail from "@/pages/article-detail";
import Hardware from "@/pages/hardware";
import ComparerHardware from "@/pages/comparer";
import Outils from "@/pages/outils";
import FpsSimulator from "@/pages/simulateur-fps";
import Bottleneck from "@/pages/bottleneck";
import Alimentation from "@/pages/alimentation";
import Jeux from "@/pages/jeux";
import GameDetail from "@/pages/game-detail";
import Benchmarks from "@/pages/benchmarks";
import Configurations from "@/pages/configurations";
import Communaute from "@/pages/communaute";
import Premium from "@/pages/premium";
import Profil from "@/pages/profil";
import Admin from "@/pages/admin";
import NotFound from "@/pages/not-found";
import { Navbar } from "@/components/layout/Navbar";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SyncUser } from "@/components/auth/SyncUser";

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

function SignInPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </div>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const queryClient = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (
        prevUserIdRef.current !== undefined &&
        prevUserIdRef.current !== userId
      ) {
        queryClient.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, queryClient]);

  return null;
}

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <SyncUser />
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <ClerkQueryClientCacheInvalidator />
          <Switch>
            <Route path="/sign-in/*?" component={SignInPage} />
            <Route path="/sign-up/*?" component={SignUpPage} />
            <Route path="/">
              {() => <Layout><Home /></Layout>}
            </Route>
            <Route path="/actualites">
              {() => <Layout><Actualites /></Layout>}
            </Route>
            <Route path="/actualites/:id">
              {() => <Layout><ArticleDetail /></Layout>}
            </Route>
            <Route path="/hardware">
              {() => <Layout><Hardware /></Layout>}
            </Route>
            <Route path="/hardware/comparer">
              {() => <Layout><ComparerHardware /></Layout>}
            </Route>
            <Route path="/outils">
              {() => <Layout><Outils /></Layout>}
            </Route>
            <Route path="/outils/simulateur-fps">
              {() => <Layout><FpsSimulator /></Layout>}
            </Route>
            <Route path="/outils/bottleneck">
              {() => <Layout><Bottleneck /></Layout>}
            </Route>
            <Route path="/outils/alimentation">
              {() => <Layout><Alimentation /></Layout>}
            </Route>
            <Route path="/jeux">
              {() => <Layout><Jeux /></Layout>}
            </Route>
            <Route path="/jeux/:slug">
              {() => <Layout><GameDetail /></Layout>}
            </Route>
            <Route path="/benchmarks">
              {() => <Layout><Benchmarks /></Layout>}
            </Route>
            <Route path="/configurations">
              {() => <Layout><Configurations /></Layout>}
            </Route>
            <Route path="/communaute">
              {() => <Layout><Communaute /></Layout>}
            </Route>
            <Route path="/premium">
              {() => <Layout><Premium /></Layout>}
            </Route>
            <Route path="/profil">
              {() => <Layout><Profil /></Layout>}
            </Route>
            <Route path="/admin">
              {() => <Layout><Admin /></Layout>}
            </Route>
            <Route>
              {() => <Layout><NotFound /></Layout>}
            </Route>
          </Switch>
          <Toaster />
        </TooltipProvider>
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