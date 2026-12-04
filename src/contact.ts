// Contact channels (D-052): nothing is published until FIARIL confirms it. When the WhatsApp number
// is confirmed, set it here in international format without "+" or spaces (e.g. '5215512345678'):
// every catalogue CTA then shows a WhatsApp action with the product preloaded. Until then: no button.
export const WHATSAPP: string | null = null;

export const whatsappHref = (text: string) =>
  WHATSAPP ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}` : null;
