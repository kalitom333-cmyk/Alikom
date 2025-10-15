export type ToastOptions = {
  title?: string;
  description?: string;
  variant?: "destructive" | string;
};

export function useToast() {
  function toast(_opts: ToastOptions) {
    // No-op in tests; in app runtime this would show a toast UI.
    // Keeping API compatible with shadcn-ui examples.
    if (typeof window !== "undefined") {
      // Optionally log to console for visibility during development.
      // console.debug("[toast]", _opts);
    }
  }
  return { toast };
}