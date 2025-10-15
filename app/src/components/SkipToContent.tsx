import React from "react";

export default function SkipToContent() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 bg-black text-white px-3 py-2 rounded"
      aria-label="Pular para conteúdo principal"
    >
      Pular para conteúdo
    </a>
  );
}
