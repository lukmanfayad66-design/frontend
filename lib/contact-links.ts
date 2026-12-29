function internationalDigits(phone: string) {
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  else if (digits.startsWith('0') && digits.length === 10) digits = `233${digits.slice(1)}`;
  return digits;
}

export function getTelephoneHref(phone: string) {
  return `tel:+${internationalDigits(phone)}`;
}

export function getWhatsAppHref(phone: string, equipmentName: string) {
  const message = `Hi, I'm interested in ${equipmentName}.`;
  return `https://wa.me/${internationalDigits(phone)}?text=${encodeURIComponent(message)}`;
}
