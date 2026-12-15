import { createRootRoute, Outlet, useLocation } from '@tanstack/react-router';
import { useEffect } from 'react';
import { getToken, isAuthConfigured, login } from '@/shared/auth';
import { Header } from '@/widgets/header';
import { Sidebar } from '@/widgets/sidebar';
import { Footer } from '@/widgets/footer';

function RootLayout() {
    const isDirectoryListPage = useLocation({
        select: (location) => ['/universities', '/courses', '/activity-logs'].includes(location.pathname),
    });

    return (
        <div className={`flex ${isDirectoryListPage ? 'h-dvh overflow-hidden' : 'min-h-screen'} bg-slate-50 text-slate-900`}>
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
            >
                Skip to main content
            </a>
            <Sidebar />
            <div className={`flex ${isDirectoryListPage ? 'h-full min-h-0 overflow-hidden' : 'min-h-screen'} min-w-0 flex-1 flex-col`}>
                <div className="shrink-0 lg:hidden">
                    <Header />
                </div>
                <div className={isDirectoryListPage ? 'flex min-h-0 flex-1 flex-col overflow-hidden' : 'flex-1'}>
                    <Outlet />
                </div>
                <div className="shrink-0">
                    <Footer />
                </div>
            </div>
        </div>
    );
}

export const Route = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  const isCallback = useLocation({ select: (l) => l.pathname === '/callback' });
  const authConfigured = isAuthConfigured();
  const allowed = !authConfigured || isCallback || getToken() !== null;

  useEffect(() => {
    if (authConfigured && !allowed) login();
  }, [allowed, authConfigured]);

  if (isCallback) return <Outlet />;
  if (!allowed) {
    return (
      <div className="grid min-h-dvh place-items-center bg-slate-50 px-4">
        <p className="m-0 text-sm font-medium text-slate-600">Redirecting to sign in…</p>
      </div>
    );
  }

  return <RootLayout />;
}
