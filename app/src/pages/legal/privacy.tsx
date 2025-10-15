import React from "react";

export default function PrivacyPolicy() {
  return (
    <main id="main-content" className="container mx-auto px-4 py-8 prose">
      <h1>Política de Privacidade</h1>
      <p>Empresa: <strong>{"COMPANY_NAME"}</strong> — ID: <strong>{"COMPANY_ID"}</strong> — País: <strong>{"COUNTRY"}</strong></p>
      <p>Endereço: {"ADDRESS"} — Contato: {"CONTACT_EMAIL"}</p>
      <h2>Coleta de Dados</h2>
      <p>Coletamos dados de uso para operar o marketplace global de dropshipping, conforme descrito nesta política.</p>
      <h2>Uso de Cookies e Analytics</h2>
      <p>Utilizamos Google Analytics (GA4) para métricas. Você pode desabilitar cookies no navegador.</p>
      <h2>Direitos dos Titulares</h2>
      <p>Você pode solicitar acesso, correção ou exclusão dos seus dados.</p>
      <h2>Contato</h2>
      <p>Para dúvidas, envie email para {"CONTACT_EMAIL"}.</p>
      <p>Última atualização: {new Date().toISOString().slice(0,10)}</p>
    </main>
  );
}
