import { DesignSystemProvider } from "@senvenli/react";
import { themeScript } from "@senvenli/react/action";
import { useCallback, type ReactNode } from "react";
import { Links, Meta, Outlet, Scripts, ScrollRestoration, isRouteErrorResponse, useLocation, useNavigate, type LinksFunction, type NavigateOptions } from "react-router";
import type { Route } from "./+types/root";
import { isFileHref } from "./lib/file-href";
import { orderComponents } from "./lib/manifest";
import { loadIndex } from "./lib/manifest.server";
import { listDocs } from "./lib/docs.server";
import { useRestoreVisitedUrl } from "./lib/not-found-document";
import { presetScriptSource } from "./lib/theme-head";
import { NotFoundPage } from "./pages/NotFoundPage";
import { SiteShell } from "./pages/SiteShell";
import { SiteDataContext } from "./lib/site-data";
import "./tailwind.css";
import "./styles.css";

export const links: LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
  { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Geist:wght@400;500&family=Geist+Mono:wght@400;500&family=Sora:wght@600&display=swap" },
  // The Senvenli mark, as on senvenli.com.
  { rel: "icon", type: "image/png", sizes: "192x192", href: "/icon.png" },
  { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-icon.png" },
];

/** The document. The two head scripts run before the first paint: light or dark first, the preset after the stylesheets. */
export function Layout({ children }: { children: ReactNode }) {
  return (
    // The head scripts set data-theme (and data-preset-pending) before React hydrates.
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {themeScript()}
        <Meta />
        <Links />
        {/* After the stylesheets: the preset's variables have the same specificity as the default theme's, so order decides. */}
        <script data-slot="preset-script" dangerouslySetInnerHTML={{ __html: presetScriptSource }} />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

/** Every component, for the site search: prerendered into each page's data. */
export async function loader() {
  return { components: orderComponents(await loadIndex()), docs: listDocs().map(({ slug, title, description }) => ({ slug, title, description })) };
}

export default function Root({ loaderData }: Route.ComponentProps) {
  // The library's links (Link, Breadcrumbs, Navbar…) route through the host router.
  // No `useHref`: the site has no basename, and the router's useHref resolves every href against the
  // current location. That turns "#" into the page path and "https://example.com" into a path under it,
  // and the page path differs between the prerender ("/create/") and the browser ("/create").
  const routerNavigate = useNavigate();
  // A file (a page's Markdown or JSON twin, llms.txt) is not a route: the browser loads it, the router would show
  // "Page not found".
  const navigate = useCallback((href: string, options?: NavigateOptions) => {
    if (isFileHref(href)) window.location.assign(href);
    else void routerNavigate(href, options);
  }, [routerNavigate]);
  useRestoreVisitedUrl();
  // The top link to mark: "components" anywhere under /docs/components, otherwise the first path segment ("docs",
  // "create"). Segments, not the raw path: the prerender renders "/create/" and the browser "/create".
  const pathname = useLocation().pathname;
  const [first, second] = pathname.split("/").filter(Boolean);
  const section = first === "docs" && second === "components" ? "components" : first;
  return (
    <DesignSystemProvider locale="en" navigate={navigate}>
      <SiteShell section={section} components={loaderData.components} docs={loaderData.docs} onNavigate={(href) => navigate(href)}>
        <SiteDataContext.Provider value={{ components: loaderData.components, docs: loaderData.docs, path: pathname.replace(/\/$/, "") || "/" }}>
          <Outlet />
        </SiteDataContext.Provider>
      </SiteShell>
    </DesignSystemProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <DesignSystemProvider locale="en">
      {/* The boundary replaces the route, its meta included: it names the page itself. */}
      <title>{notFound ? "Page not found · Senvenli UI" : "Something went wrong · Senvenli UI"}</title>
      <SiteShell>{notFound ? <NotFoundPage /> : <p role="alert">Something went wrong. Reload the page.</p>}</SiteShell>
    </DesignSystemProvider>
  );
}
