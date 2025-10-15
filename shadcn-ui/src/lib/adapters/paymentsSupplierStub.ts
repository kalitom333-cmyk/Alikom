export type SupplierPaymentMethod = {
  id: string;
  name: string;
  auth_type: '3DS' | 'OAuth' | 'API Key' | 'None' | 'Account';
  compliance_notes: string;
  region_notes?: string;
};

export const SUPPLIER_PAYMENT_METHODS: SupplierPaymentMethod[] = [
  { id: 'card_3ds', name: 'Cartão Corporativo (3-D Secure)', auth_type: '3DS', compliance_notes: 'PCI-DSS com 3DS; reconciliar fatura e recibos do fornecedor.' },
  { id: 'swift', name: 'Transferência Bancária Internacional (SWIFT)', auth_type: 'Account', compliance_notes: 'Anexar comprovantes; atenção a câmbio e tempos de liquidação.' },
  { id: 'paypal_biz', name: 'PayPal Business', auth_type: 'OAuth', compliance_notes: 'Políticas de chargeback; API payouts; ver limites regionais.' },
  { id: 'alipay', name: 'Alipay', auth_type: 'API Key', compliance_notes: 'Particularmente útil para fornecedores na Ásia; conformidade local.' },
  { id: 'wise', name: 'Wise Business', auth_type: 'Account', compliance_notes: 'Multi-moeda; taxas e países suportados variam.' },
  { id: 'revolut', name: 'Revolut Business', auth_type: 'Account', compliance_notes: 'Integrações de pagamentos B2B e cartões corporativos.' },
  { id: 'pix_regional', name: 'Pix/Transferência Local (parceiro regional)', auth_type: 'None', compliance_notes: 'Só onde aplicável; atenção à reconciliação e notas fiscais.', region_notes: 'Brasil e países com sistemas similares.' },
];