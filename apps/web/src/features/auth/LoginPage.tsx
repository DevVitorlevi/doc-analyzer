import { LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

import { LogoMark } from "@/components/brand/LogoMark";
import { Button } from "@/components/ui/button";
import { API_BASE_URL } from "@/lib/http";

import { DocumentPreview } from "./components/DocumentPreview";
import { useSession } from "./use-session";

function GoogleIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      className="size-5 shrink-0 2xl:size-6"
    >
      <path
        fill="#4285F4"
        d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.9 6.1-15Z"
      />
      <path
        fill="#34A853"
        d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z"
      />
      <path
        fill="#FBBC05"
        d="M12.6 27.7a12 12 0 0 1 0-7.4V15H5.8a20 20 0 0 0 0 17.9l6.8-5.2Z"
      />
      <path
        fill="#EA4335"
        d="M24 12.1c3 0 5.7 1 7.8 3.1l5.8-5.8A19.4 19.4 0 0 0 24 4 20 20 0 0 0 5.8 15l6.8 5.3c1.6-4.8 6.1-8.2 11.4-8.2Z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const session = useSession();
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    function handlePageShow(event: PageTransitionEvent) {
      if (event.persisted) {
        setIsRedirecting(false);
      }
    }

    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  function handleGoogleSignIn() {
    if (isRedirecting) {
      return;
    }

    setIsRedirecting(true);
    window.location.assign(`${API_BASE_URL}/auth/google`);
  }

  if (session.isPending) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-surface px-4">
        <LogoMark className="size-10" />
        <p role="status" className="text-sm font-medium text-text-secondary">
          Carregando sessão...
        </p>
      </main>
    );
  }

  if (session.isSuccess) {
    return <Navigate to="/app/documentos" replace />;
  }

  return (
    <main className="grid min-h-dvh bg-surface lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <section
        aria-labelledby="login-title"
        className="flex flex-col px-6 py-8 sm:px-12 lg:px-16 xl:px-24 2xl:px-32 2xl:py-12"
      >
        <header className="flex items-center gap-3 2xl:gap-4">
          <LogoMark className="2xl:size-10" />
          <span
            translate="no"
            className="text-base font-semibold tracking-tight text-text-primary 2xl:text-xl"
          >
            Doc Analyzer
          </span>
        </header>

        <div className="my-auto max-w-md py-12 2xl:max-w-xl">
          <h1
            id="login-title"
            className="font-display text-4xl leading-[1.1] font-medium tracking-tight text-balance text-text-primary sm:text-5xl 2xl:text-6xl"
          >
            Entenda seus documentos em minutos
          </h1>

          <p className="mt-5 text-base leading-7 text-text-secondary 2xl:mt-6 2xl:text-xl 2xl:leading-8">
            Envie um PDF e receba os pontos principais, prazos e valores.
          </p>

          <Button
            type="button"
            variant="secondary"
            aria-busy={isRedirecting}
            disabled={isRedirecting}
            onClick={handleGoogleSignIn}
            className="mt-10 min-h-12 w-full cursor-pointer touch-manipulation gap-3 rounded-(--radius-input) border border-border bg-surface-white px-4 text-base text-text-primary shadow-sm enabled:hover:bg-preview enabled:active:bg-control-secondary sm:max-w-sm 2xl:mt-12 2xl:min-h-14 2xl:max-w-md 2xl:text-lg"
          >
            {isRedirecting ? (
              <LoaderCircle
                aria-hidden="true"
                className="size-5 animate-spin motion-reduce:animate-none 2xl:size-6"
              />
            ) : (
              <GoogleIcon />
            )}
            <span>
              {isRedirecting ? "Redirecionando…" : "Continuar com Google"}
            </span>
          </Button>

          <p className="mt-4 text-sm leading-6 text-text-secondary 2xl:mt-5 2xl:text-base">
            Você será redirecionado ao Google. Não pedimos senha.
          </p>
        </div>
      </section>

      <aside
        aria-hidden="true"
        className="hidden items-center justify-center overflow-hidden bg-primary p-12 lg:flex 2xl:p-20"
      >
        <DocumentPreview />
      </aside>
    </main>
  );
}
