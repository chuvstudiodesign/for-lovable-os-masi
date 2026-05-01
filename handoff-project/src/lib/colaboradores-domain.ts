export const AREAS = ['MKT', 'Social', 'CS', 'Vendas', 'Produto', 'Tech', 'Administrativo', 'Financeiro'] as const;
export const SENIORIDADES = ['Estágio', 'Júnior', 'Pleno', 'Sênior', 'Especialista', 'Coordenador', 'Gerente', 'Diretor'] as const;
export const VINCULOS = ['Masi Negócios', 'ARA', 'Terceiro'] as const;
export const TIPOS_CONTRATO = ['CLT', 'PJ'] as const;
export const STATUS_COLAB = ['ativo', 'desligado'] as const;

export const MOTIVOS_DESLIGAMENTO = [
  { value: 'pedido_demissao', label: 'Pedido de demissão' },
  { value: 'demissao_sem_justa_causa', label: 'Demissão sem justa causa' },
  { value: 'demissao_justa_causa', label: 'Demissão por justa causa' },
  { value: 'fim_contrato', label: 'Fim de contrato' },
  { value: 'acordo_mutuo', label: 'Acordo mútuo' },
  { value: 'outro', label: 'Outro' },
] as const;

export const MOTIVOS_SALARIO = [
  { value: 'admissao', label: 'Admissão' },
  { value: 'promocao', label: 'Promoção' },
  { value: 'aumento', label: 'Aumento' },
  { value: 'ajuste', label: 'Ajuste' },
  { value: 'outro', label: 'Outro' },
] as const;

export const TIPOS_REEMBOLSO = [
  { value: 'alimentacao', label: 'Alimentação' },
  { value: 'transporte', label: 'Transporte' },
  { value: 'hospedagem', label: 'Hospedagem' },
  { value: 'material', label: 'Material' },
  { value: 'evento', label: 'Evento' },
  { value: 'cliente', label: 'Cliente' },
  { value: 'outro', label: 'Outro' },
] as const;

export const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

export const STATUS_REEMBOLSO_LABEL: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pendente: { label: 'Pendente', variant: 'outline' },
  aprovado: { label: 'Aprovado', variant: 'secondary' },
  rejeitado: { label: 'Rejeitado', variant: 'destructive' },
  pago: { label: 'Pago', variant: 'default' },
};
