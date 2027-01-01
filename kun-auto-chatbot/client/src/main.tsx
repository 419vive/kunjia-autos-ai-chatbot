import { trpc } from "@/lib/trpc";
import { UNAUTHED_ERR_MSG, NOT_ADMIN_ERR_MSG } from '@shared/const';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { httpBatchLink, TRPCClientError } from "@trpc/client";
import { createRoot } from "react-dom/client";
import superjson from "superjson";
import App from "./App";
import { getLoginUrl } from "./const";
import "./index.css";
import "./inner-pages.css";
import "./motion.css";
import { applyMotionDataset } from "./lib/motionPolicy";

const queryClient = new QueryClient();

const redirectToLoginIfUnauthorized = (error: unknown) => {
  if (!(error instanceof TRPCClientError)) return;
  if (typeof window === "undefined") return;

  const isUnauthorized = error.message === UNAUTHED_ERR_MSG || error.message === NOT_ADMIN_ERR_MSG;

  if (!isUnauthorized) return;

  window.location.href = getLoginUrl();
};

queryClient.getQueryCache().subscribe(event => {
  if (event.type === "updated" && event.action.type === "error") {
    const error = event.query.state.error;
    redirectToLoginIfUnauthorized(error);
    console.error("[API Query Error]", error);
  }
});

queryClient.getMutationCache().subscribe(event => {
  if (event.type === "updated" && event.action.type === "error") {
    const error = event.mutation.state.error;
    redirectToLoginIfUnauthorized(error);
    console.error("[API Mutation Error]", error);
  }
});

const trpcClient = trpc.createClient({
  links: [
    httpBatchLink({
      url: "/api/trpc",
      transformer: superjson,
      fetch(input, init) {
        return globalThis.fetch(input, {
          ...(init ?? {}),
          credentials: "include",
        });
      },
    }),
  ],
});

applyMotionDataset();
const finePointer = window.matchMedia("(pointer:fine) and (min-width:1024px)").matches;
if (finePointer) {
  const loadBoot = () => { void import("./effects/boot").then((mod) => mod.bootEffects()); };
  if ("requestIdleCallback" in window) window.requestIdleCallback(loadBoot, { timeout: 1200 });
  else loadBoot();
}
if (typeof window !== "undefined") {
  window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", () => applyMotionDataset());
  const desktopMq = window.matchMedia("(pointer: fine) and (min-width: 1024px)");
  const loadDesktopEffects = () => {
    if (desktopMq.matches) void import("./desktopEffects").then((mod) => mod.mountDesktopEffects());
  };
  loadDesktopEffects();
  desktopMq.addEventListener("change", loadDesktopEffects);
}

createRoot(document.getElementById("root")!).render(
  <trpc.Provider client={trpcClient} queryClient={queryClient}>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </trpc.Provider>
);
