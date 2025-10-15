import React from "react";

export default function TermsOfUse() {
  return (
    <main id="main-content" className="container mx-auto px-4 py-8 prose">
      <h1>Termos de Uso</h1>
      <p>Estes termos regulam o uso do marketplace global de dropshipping operado por <strong>{"COMPANY_NAME"}</strong>.</p>
      <h2>Conta e Autenticação</h2>
      <p>Você concorda em manter suas credenciais seguras. Oferta de login: email/senha e Apple (Google opcional).</p>
      <h2>Transações e Pagamentos</h2>
      <p>Pagamentos a fornecedores seguem as políticas publicadas. Taxas e impostos podem se aplicar conforme a jurisdição.</p>
      <h2>Logística e SLA</h2>
      <p>SLAs de entrega e devolução conforme políticas em /app/public/mock/policies.json.</p>
      <h2>Limitação de Responsabilidade</h2>
      <p>O serviço é fornecido como está, sem garantias implícitas.</p>
      <h2>Contato</h2>
      <p>Suporte: {"CONTACT_EMAIL"}</p>
      <p>Última atualização: {new Date().toISOString().slice(0,10)}</p>
    </main>
  );
}
