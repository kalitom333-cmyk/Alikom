import React, { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";

export default function AuthCallback() {
  const [status, setStatus] = useState<"checking"|"ok"|"error">("checking");

  useEffect(() => {
    async function check() {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) {
          setStatus("error");
          return;
        }
        if (data?.session) {
          setStatus("ok");
          // Redireciona para a home ou dashboard após login
          window.location.replace("/");
        } else {
          setStatus("error");
        }
      } catch {
        setStatus("error");
      }
    }
    check();
  }, []);

  return (
    <main id="main-content" className="container mx-auto px-4 py-8">
      <h1 className="text-xl font-semibold mb-4">Autenticação</h1>
      {status === "checking" && <p>Verificando sessão...</p>}
      {status === "ok" && <p>Login confirmado. Redirecionando...</p>}
      {status === "error" && (
        <div className="space-y-2">
          <p>Não foi possível validar a sessão. Tente novamente.</p>
          <a href="/auth/login" className="underline">Ir para login</a>
        </div>
      )}
    </main>
  );
}
