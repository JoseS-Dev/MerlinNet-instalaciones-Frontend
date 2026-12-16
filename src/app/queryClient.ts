import { QueryClient } from "@tanstack/react-query";

// Cliente global de TanStack Query.
// `fetchWithToken` ya reintenta los GET, así que aquí no se repiten.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: false,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
    },
  },
});
