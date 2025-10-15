import React from "react";
import AppleSignInButton from "../../features/auth/AppleSignInButton";

export default function LoginPage() {
  return (
    <main id="main-content" className="container mx-auto px-4 py-8">
      <h1 className="text-xl font-semibold mb-4">Login</h1>
      <p className="mb-4">Escolha um provedor para entrar:</p>
      <div className="flex gap-3">
        <AppleSignInButton />
        {/* Opcional: adicionar email/senha aqui se já existir o formulário */}
      </div>
    </main>
  );
}
