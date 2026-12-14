import type { ErrorComponentProps } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "sonner";

import appCss from "../styles.css?url";

const ADMIN_PREFIXES = [
  "/dashboard",
  "/produtos",
  "/pedidos",
  "/clientes",
  "/marketing",
  "/admin",
  "/estoque",
  "/categorias",
  "/login",
];
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { LeadPopup } from "@/components/LeadPopup";
import { useCartSync } from "@/hooks/useCartSync";
import { useHydrateStores } from "@/hooks/useHydrateStores";
import { supabase, isSupabaseAvailable } from "@/integrations/supabase/client";

/** Sincroniza router/cache com o estado de autenticação e conclui o retorno do OAuth. */
function useAuthSync() {
  const router = useRouter();
  const { queryClient } = Route.useRouteContext();

  useEffect(() => {
    if (!isSupabaseAvailable()) return;
    try {
      const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
        if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
        router.invalidate();
        if (event !== "SIGNED_OUT") queryClient.invalidateQueries();

        if (event === "SIGNED_IN" && session) {
          let target: string | null = null;
          try {
            target = sessionStorage.getItem("js_post_login_redirect");
            sessionStorage.removeItem("js_post_login_redirect");
          } catch { /* ignore */ }
          if (target && target.startsWith("/") && !target.startsWith("//")) {
            router.navigate({ to: target });
          }
        }
      });
      return () => sub.subscription.unsubscribe();
    } catch (e) {
      console.error("[useAuthSync] Failed to subscribe to auth state:", e);
    }
  }, [router, queryClient]);
}

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-7xl">404</h1>
        <span className="gold-rule mt-6 inline-block" />
        <p className="mt-6 text-sm text-muted-foreground">Esta página não existe ou foi movida.</p>
        <div className="mt-8">
          <Link to="/" className="inline-block bg-foreground text-background px-8 py-3 text-[11px] tracking-[0.25em] uppercase hover:bg-foreground/85 transition">
            Voltar à loja
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  useEffect(() => { reportLovableError(error, { boundary: "tanstack_root_error_component" }); }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-2xl">Algo deu errado</h1>
        <p className="mt-3 text-sm text-muted-foreground">Tente novamente em instantes.</p>
        <button
          onClick={() => { router.invalidate(); reset(); }}
          className="mt-6 inline-block bg-foreground text-background px-8 py-3 text-[11px] tracking-[0.25em] uppercase hover:bg-foreground/85"
        >
          Tentar novamente
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "J&S Store — Moda Masculina e Feminina em Joinville/SC" },
      { name: "description", content: "J&S Store: moda masculina e feminina em Joinville. Camisas polo, camisetas peruanas, calças jeans e bermudas de sarja." },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "J&S Store" },
      { property: "og:locale", content: "pt_BR" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@jesstorejoinville" },
      { name: "theme-color", content: "#0A0A0A" },
      { name: "format-detection", content: "telephone=no" },
      { property: "og:title", content: "J&S Store — Moda Masculina e Feminina em Joinville/SC" },
      { name: "twitter:title", content: "J&S Store — Moda Masculina e Feminina em Joinville/SC" },
      { property: "og:description", content: "J&S Store: moda masculina e feminina em Joinville. Camisas polo, camisetas peruanas, calças jeans e bermudas de sarja." },
      { name: "twitter:description", content: "J&S Store: moda masculina e feminina em Joinville. Camisas polo, camisetas peruanas, calças jeans e bermudas de sarja." },
      { property: "og:image", content: `${SITE_URL}/og-image.jpg` },
      { name: "twitter:image", content: `${SITE_URL}/og-image.jpg` },
    ],
    links: [
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Inter:wght@300;400;500;600&display=swap" },
      { rel: "alternate", hrefLang: "pt-BR", href: "https://www.jesstorejoinville.com.br/" },
      { rel: "alternate", hrefLang: "x-default", href: "https://www.jesstorejoinville.com.br/" },

    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

const GA_ID = import.meta.env.VITE_GA_ID as string | undefined;
const META_PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID as string | undefined;

const SITE_URL = "https://www.jesstorejoinville.com.br";
const LOGO_URL = `${SITE_URL}/logo-js.jpg`;

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: "J&S Store",
  url: `${SITE_URL}/`,
  logo: {
    "@type": "ImageObject",
    url: LOGO_URL,
  },
  description:
    "J&S Store — moda masculina e feminina em Joinville/SC. Camisas polo, camisetas peruanas, bermudas de sarja e calças jeans importadas.",
  telephone: "+55 47 99146-4684",
  email: "contato@jsstore.com.br",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Rua Carlos Emílio Alexandre Schwartz, 335",
    addressLocality: "Joinville",
    addressRegion: "SC",
    postalCode: "89235-188",
    addressCountry: "BR",
  },
  sameAs: ["https://www.instagram.com/jes.storejoinvilleoficial/"],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: `${SITE_URL}/`,
  name: "J&S Store",
  inLanguage: "pt-BR",
  publisher: { "@id": `${SITE_URL}/#organization` },
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/colecao?c={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": "ClothingStore",
  "@id": `${SITE_URL}/#store`,
  name: "J&S Store",
  description:
    "Loja de moda masculina e feminina em Joinville/SC. Camisas polo, camisetas, bermudas de sarja e calças jeans importadas.",
  image: LOGO_URL,
  logo: LOGO_URL,
  url: `${SITE_URL}/`,
  telephone: "+55 47 99146-4684",
  priceRange: "$$",
  currenciesAccepted: "BRL",
  paymentAccepted: "Pix, Cartão de crédito, Boleto",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Rua Carlos Emílio Alexandre Schwartz, 335",
    addressLocality: "Joinville",
    addressRegion: "SC",
    postalCode: "89235-188",
    addressCountry: "BR",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: -26.2543,
    longitude: -48.8112,
  },
  hasMap:
    "https://www.google.com/maps?q=Rua+Carlos+Em%C3%ADlio+Alexandre+Schwartz+335%2C+Joinville%2C+Santa+Catarina%2C+Brazil+89235-188",
  areaServed: [
    { "@type": "City", name: "Joinville" },
    { "@type": "AdministrativeArea", name: "Santa Catarina" },
  ],
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "08:00",
      closes: "22:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Saturday", "Sunday"],
      opens: "08:00",
      closes: "20:00",
    },
  ],
  sameAs: ["https://www.instagram.com/jes.storejoinvilleoficial/"],
};


function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }} />
        {GA_ID && (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />
            <script dangerouslySetInnerHTML={{ __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');` }} />
          </>
        )}
        {META_PIXEL_ID && (
          <script dangerouslySetInnerHTML={{ __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL_ID}');fbq('track','PageView');` }} />
        )}
      </head>
      <body>
        {META_PIXEL_ID && (
          <noscript>
            <img
              height="1"
              width="1"
              style={{ display: "none" }}
              src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
              alt=""
            />
          </noscript>
        )}
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function AppShell() {
  useCartSync();
  useHydrateStores();
  useAuthSync();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isAdminArea = ADMIN_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(p + "/"),
  );

  if (isAdminArea) {
    return (
      <>
        <main id="conteudo" tabIndex={-1} className="min-h-screen">
          <Outlet />
        </main>
        <Toaster position="top-center" />
      </>
    );
  }

  const isCheckout = pathname.startsWith("/checkout");

  return (
    <>
      <a href="#conteudo" className="skip-link">Pular para o conteúdo</a>
      <Header />
      <main id="conteudo" tabIndex={-1} className="min-h-[60vh]">
        <Outlet />
      </main>
      <Footer />
      {!isCheckout && <WhatsAppFloat />}
      <LeadPopup />
      <Toaster position="top-center" />
    </>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <AppShell />
    </QueryClientProvider>
  );
}
