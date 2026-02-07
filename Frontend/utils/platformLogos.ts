// Platform logo imports
// import amazonLogo from "figma:asset/592f185aef6050aae70a9d3ef998c19b9985e635.png";
// import zeptoLogo from "figma:asset/2dcf8c041dc66ed171ae4547575a087baed74e9e.png";
// import instamartLogo from "figma:asset/e2bb8e03e4f5d53c598b3e291ab90e8eb0caccac.png";
// import blinkitLogo from "figma:asset/32a1837730e872381c141248a789a147aac44c9f.png";
// import flipkartLogo from "figma:asset/45c3463c29bf7a45bb3bb30329dae6a967b0453e.png";
// import bigbasketLogo from "figma:asset/12cd3f9b1ee031a2e260bfc746b6735e7c11f2d3.png";

// import amazonLogo from "/platformLogos/amazonLogo.png";

export const platformLogos: Record<string, string> = {
  'Amazon': "/amzonLogo.png",
  'amazon': "/amzonLogo.png",
  'Blinkit': "/blinkitlogo.png",
  'blinkit': "/blinkitlogo.png",
  'Zepto': "/zeptologo.png",
  'zepto': "/zeptologo.png",
  'BigBasket': "/bigbasketlogo.png",
  'bigbasket': "/bigbasketlogo.png",
  'Flipkart': "/flipkartlogo.jpeg",
  'flipkart': "/flipkartlogo.jpeg",
  'Instamart': "/instamartlogo.png",
  'instamart': "/instamartlogo.png",
  'Swiggy Instamart': "/swiggylogo.png",
  'swiggy instamart': "/swiggylogo.png",
};


// D:\vibeCode\frontendFigma\public\instamartlogo.png

export const platformColors: Record<string, { bg: string; text: string; border: string }> = {
  'Amazon': { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
  'amazon': { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
  'Blinkit': { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200' },
  'blinkit': { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200' },
  'Zepto': { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  'zepto': { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  'BigBasket': { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
  'bigbasket': { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
  'Flipkart': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  'flipkart': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  'Instamart': { bg: 'bg-pink-50', text: 'text-pink-700', border: 'border-pink-200' },
  'instamart': { bg: 'bg-pink-50', text: 'text-pink-700', border: 'border-pink-200' },
  'Swiggy Instamart': { bg: 'bg-pink-50', text: 'text-pink-700', border: 'border-pink-200' },
  'swiggy instamart': { bg: 'bg-pink-50', text: 'text-pink-700', border: 'border-pink-200' },
};

export function getPlatformLogo(platform: string): string {
  // Try exact match first, then lowercase
  return platformLogos[platform] || platformLogos[platform?.toLowerCase()] || '';
}

export function getPlatformColors(platform: string) {
  // Try exact match first, then lowercase
  return platformColors[platform] || platformColors[platform?.toLowerCase()] || { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200' };
}