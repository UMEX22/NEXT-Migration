export const BRAND_CONTACT = {
  branch: 'فرع عين شمس',
  address: 'عين شمس - أول شارع مؤسسة الزكاة — مول الاسناوي',
  mapsUrl: 'https://maps.app.goo.gl/sFT44XbBdk7DjQ7m6',
  phonePrimary: '01112556677',
  phoneSecondary: '01000075465',
  whatsappDisplay: '01112556677',
  whatsappNumber: '201112556677',
  whatsappMessage: 'مرحبًا، أريد الاستفسار عن أجهزة اللابتوب.',
} as const;

export const BRAND_WHATSAPP_URL =
  buildWhatsAppUrl(BRAND_CONTACT.whatsappNumber);

export function buildWhatsAppUrl(phone: string, message: string = BRAND_CONTACT.whatsappMessage) {
  const digits = phone.replace(/\D/g, "");
  const internationalNumber = digits.startsWith("0") ? `2${digits.slice(1)}` : digits;
  return `https://wa.me/${internationalNumber}?text=${encodeURIComponent(message)}`;
}