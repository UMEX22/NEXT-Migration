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
  `https://wa.me/${BRAND_CONTACT.whatsappNumber}?text=${encodeURIComponent(BRAND_CONTACT.whatsappMessage)}`;