/* ============================================================
   Site Configuration
   Edit these once — used across the landing page for the
   WhatsApp button, footer, and booking messages.
   ============================================================ */

// WhatsApp number in E.164 format WITHOUT the "+" (e.g. Bangladesh: 8801576922769)
export const WHATSAPP_NUMBER = "8801576922769";

export const SUPPORT_EMAIL = "mdasifalibiswas@gmail.com";
export const FACEBOOK_URL = "https://www.facebook.com/share/195gDATYnt/";
export const SITE_NAME = "Student Service Hub";

/** Builds a wa.me link with a pre-filled, URL-encoded message. */
export function buildWhatsAppLink(message, number = WHATSAPP_NUMBER) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
