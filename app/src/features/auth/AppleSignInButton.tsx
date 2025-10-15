import React, { useState } from "react";
import { supabase } from "../../lib/supabaseClient";

export default function AppleSignInButton() {
  const [loading, setLoading] = useState(false);
  const handleAppleSignIn = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "apple",
        options: {
          redirectTo: window.location.origin + "/auth/callback",
        },
      });
      if (error) {
        console.error("Apple sign-in error:", error.message);
        alert("Falha na autenticação Apple: " + error.message);
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Erro inesperado na autenticação Apple";
      console.error(msg);
      alert(msg);
    } finally {
      setLoading(false);
    }
  };
  return (
    <button
      onClick={handleAppleSignIn}
      className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm hover:bg-gray-50"
      aria-label="Entrar com Apple"
      disabled={loading}
    >
      {loading ? "Conectando..." : "Entrar com Apple"}
    </button>
  );
}