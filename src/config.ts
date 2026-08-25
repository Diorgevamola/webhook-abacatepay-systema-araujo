/**
 * Configuração central. Tudo vem de variável de ambiente — nada de valor
 * fixo no código. Falha cedo e alto quando falta algo obrigatório.
 */

function opt(name: string, fallback = ''): string {
  return process.env[name]?.trim() || fallback;
}

/**
 * Como `opt`, mas distingue "variável ausente" de "variável definida e vazia".
 * Sem isso não há como DESLIGAR um texto que tem default: `opt` cairia no
 * fallback e o rodapé de um produto vazaria no e-mail de outro.
 */
function optText(name: string, fallback = ''): string {
  const v = process.env[name];
  return v === undefined ? fallback : v.trim();
}

function bool(name: string, fallback: boolean): boolean {
  const v = process.env[name]?.trim().toLowerCase();
  if (v === undefined || v === '') return fallback;
  return v === '1' || v === 'true' || v === 'sim';
}

export const config = {
  port: Number(opt('PORT', '3000')),

  /** URL pública do serviço (subdomínio do EasyPanel ou domínio próprio). */
  publicUrl: opt('PUBLIC_URL', '').replace(/\/+$/, ''),

  abacate: {
    /** Secret do webhook, definido por você no painel da AbacatePay. */
    webhookSecret: opt('ABACATEPAY_WEBHOOK_SECRET'),
    /**
     * Quando true (padrão), rejeita requisição que não passe na verificação.
     * Deixe false SÓ no primeiro teste, para ver nos logs o formato que a
     * AbacatePay envia — o serviço registra o que chegou. Volte para true.
     */
    strictSignature: bool('ABACATEPAY_STRICT_SIGNATURE', true),
    /**
     * Se preenchido, só processa webhooks deste produto (prod_...).
     * Mantido por compatibilidade — na prática o bill da AbacatePay não expõe
     * productId (ver `productName` abaixo, que é o filtro que realmente vale).
     */
    productId: opt('ABACATEPAY_PRODUCT_ID'),
    /**
     * Filtro principal. A cobrança da AbacatePay embute o produto por NOME,
     * sem id estável — por isso a comparação é por igualdade exata (não
     * "contém"), incluindo o caractere de travessão. A conta AbacatePay do
     * Portal DPA tem produtos quase-duplicados com nomes quase idênticos
     * (ex.: um usa "-" e outro "—"); comparação frouxa cruzaria produtos.
     */
    productName: opt(
      'ABACATEPAY_PRODUCT_NAME',
      '54 Dias Mais Preparado - Systema Araújo'
    ),
  },

  smtp: {
    host: opt('SMTP_HOST'),
    port: Number(opt('SMTP_PORT', '587')),
    secure: bool('SMTP_SECURE', false), // true para porta 465
    user: opt('SMTP_USER'),
    pass: opt('SMTP_PASS'),
    fromName: opt('MAIL_FROM_NAME', '54 Dias Mais Preparado — Systema Araújo'),
    fromEmail: opt('MAIL_FROM_EMAIL'),
    /**
     * Nome anunciado no EHLO. Default: o domínio do remetente, que sempre
     * resolve e combina com o envelope. Só precisa ser sobrescrito se o
     * servidor de saída exigir um hostname específico.
     */
    heloName: opt('SMTP_HELO_NAME') || opt('MAIL_FROM_EMAIL').split('@')[1] || 'localhost',
    replyTo: opt('MAIL_REPLY_TO'),
    /** Cópia oculta para você acompanhar as entregas. Opcional. */
    bcc: opt('MAIL_BCC'),
  },

  /** Link de entrega do produto (pasta ou arquivo do Google Drive). */
  delivery: {
    url: opt('DELIVERY_URL'),
    bonusUrl: opt('DELIVERY_BONUS_URL'),
    supportWhatsapp: opt('SUPPORT_WHATSAPP'),
    supportEmail: opt('SUPPORT_EMAIL'),
  },

  /** Identidade do produto no e-mail de entrega. */
  product: {
    name: opt('PRODUCT_NAME', '54 Dias Mais Preparado'),
    subtitle: optText('PRODUCT_SUBTITLE', 'Systema Araújo'),
    emoji: opt('PRODUCT_EMOJI', '🥋'),
    /** Cor do cabeçalho e do rodapé do e-mail. */
    colorDark: opt('PRODUCT_COLOR_DARK', '#111826'),
    /** Cor do botão e dos destaques. */
    colorAccent: opt('PRODUCT_COLOR_ACCENT', '#e01f27'),
    subject: opt('MAIL_SUBJECT', 'Seus 54 Cards estão prontos 🥋'),
    ctaLabel: opt('CTA_LABEL', 'BAIXAR MEUS 54 CARDS'),
    /** Frase que antecede o link na versão em texto puro do e-mail. */
    textLinkLabel: opt('MAIL_TEXT_LINK_LABEL', 'Baixe aqui os 54 cards em PDF:'),
    intro: optText(
      'MAIL_INTRO',
      'Obrigado pela compra. Está tudo pronto para você baixar, imprimir e começar os 54 dias de treinamento com o Systema Araújo.'
    ),
    /**
     * Passos do "como começar", no formato `titulo::corpo` separados por `|`.
     * Vazio omite a seção inteira.
     */
    steps: optText(
      'MAIL_STEPS',
      '1. Baixe o PDF.::Clique no botão abaixo e salve o arquivo.' +
        '|2. Imprima os cards.::Use sua impressora ou uma gráfica — o formato de corte já vem marcado.' +
        '|3. Escolha um card por dia.::Durante 54 dias, treine o princípio daquele card.'
    ),
    /**
     * Passos na versao em texto puro. Sao redigidos de forma diferente do HTML
     * de proposito: sem negrito, a frase precisa se sustentar sozinha.
     * Mesmo formato de `steps`; vazio reaproveita `steps`.
     */
    stepsText: optText(
      'MAIL_STEPS_TEXT',
      '1. Baixe o PDF e salve no seu computador ou celular.' +
        '|2. Imprima os cards — o formato de corte já vem marcado.' +
        '|3. Escolha um card por dia e treine o princípio dele durante 54 dias.'
    ),
    tipTitle: opt('MAIL_TIP_TITLE', 'Antes de imprimir'),
    tipBody: optText(
      'MAIL_TIP_BODY',
      'Use escala 100%. Marcar “ajustar à página” encolhe tudo e as marcas de corte param de bater. Papel de 180 g deixa o card firme — sulfite comum também funciona.'
    ),
    /**
     * Titulo e corpo da dica na versao em texto puro — tambem redigidos de
     * forma propria. Vazio reaproveita `tipTitle` / `tipBody`.
     */
    tipTitleText: optText('MAIL_TIP_TITLE_TEXT', 'DICA DE IMPRESSÃO'),
    tipBodyText: optText(
      'MAIL_TIP_BODY_TEXT',
      'Imprima em escala 100%. Se marcar "ajustar à página", as marcas de corte\n' +
        'param de bater. Papel de 180 g deixa o card firme, mas sulfite comum funciona.'
    ),
    /** Linha extra no rodapé. Vazio omite. */
    footerNote: optText(
      'MAIL_FOOTER_NOTE',
      'Conteúdo criado por Rodrigo Araújo, instrutor internacional de Systema (linhagem Vasiliev).'
    ),
    /** Rótulo do bônus. Só aparece se DELIVERY_BONUS_URL estiver preenchido. */
    bonusTitle: optText('BONUS_TITLE', ''),
    bonusText: optText('BONUS_TEXT', ''),
  },

  /** Onde guardar o registro de entregas (para idempotência). */
  dataDir: opt('DATA_DIR', '/data'),
};

/** Valida o que é indispensável para o serviço cumprir sua função. */
export function validateConfig(): string[] {
  const problemas: string[] = [];
  if (!config.smtp.host) problemas.push('SMTP_HOST não configurado — nenhum e-mail será enviado');
  if (!config.smtp.user) problemas.push('SMTP_USER não configurado');
  if (!config.smtp.pass) problemas.push('SMTP_PASS não configurado');
  if (!config.smtp.fromEmail) problemas.push('MAIL_FROM_EMAIL não configurado');
  if (!config.delivery.url) problemas.push('DELIVERY_URL não configurado — o e-mail sairia sem o link do produto');
  if (!config.abacate.webhookSecret) {
    problemas.push('ABACATEPAY_WEBHOOK_SECRET não configurado — impossível validar o webhook');
  }
  return problemas;
}
