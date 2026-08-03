const WHATSAPP_NUMBER = '250780188958';

export function generateWhatsAppLink(productName: string, price: number) {
  const formattedPrice = new Intl.NumberFormat('en-US').format(price);
  const message = `Hello Gura Nawe, I am interested in buying ${productName} priced at ${formattedPrice} RWF`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function generateServiceLink(serviceName: string, price: number) {
  const formattedPrice = new Intl.NumberFormat('en-US').format(price);
  const message = `Hello Gura Nawe, I am interested in buying ${serviceName} priced at ${formattedPrice} RWF`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
