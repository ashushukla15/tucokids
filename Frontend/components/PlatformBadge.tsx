import { getPlatformLogo } from '../utils/platformLogos';

interface PlatformBadgeProps {
  platform: string;
  size?: 'sm' | 'md' | 'lg';
}

export function PlatformBadge({ platform, size = 'md' }: PlatformBadgeProps) {
  const logo = getPlatformLogo(platform);
  
  if (logo) {
    return (
      <img 
        src={logo} 
        alt={platform}
        className={`object-contain ${
          size === 'sm' ? 'h-5' : size === 'lg' ? 'h-8' : 'h-6'
        }`}
      />
    );
  }

  // Platform-specific styled badges when logo is not available
  const platformStyles: Record<string, { bg: string; text: string; logo: string }> = {
    'BigBasket': { 
      bg: 'bg-[#84C225]', 
      text: 'text-white',
      logo: 'BigBasket'
    },
    'Blinkit': { 
      bg: 'bg-[#F8CB46]', 
      text: 'text-gray-900',
      logo: 'blinkit'
    },
    'Zepto': { 
      bg: 'bg-[#8B00FF]', 
      text: 'text-white',
      logo: 'Zepto'
    },
    'Amazon': { 
      bg: 'bg-[#FF9900]', 
      text: 'text-gray-900',
      logo: 'amazon'
    },
    'Flipkart': { 
      bg: 'bg-[#2874F0]', 
      text: 'text-white',
      logo: 'Flipkart'
    },
    'Instamart': { 
      bg: 'bg-[#E23744]', 
      text: 'text-white',
      logo: 'Instamart'
    },
  };

  const style = platformStyles[platform] || { 
    bg: 'bg-gray-200', 
    text: 'text-gray-700',
    logo: platform
  };

  const padding = size === 'sm' ? 'px-2 py-0.5' : size === 'lg' ? 'px-4 py-2' : 'px-3 py-1';
  const textSize = size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-sm' : 'text-xs';

  return (
    <span className={`inline-flex items-center justify-center ${padding} ${textSize} font-bold rounded-md ${style.bg} ${style.text}`}>
      {style.logo}
    </span>
  );
}
