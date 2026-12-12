import { useState } from 'react';

export const V3_ARTWORKS: Record<string, string> = {
  hero_romance: '/src/assets/images/v3_hero_romance_1797080232395.jpg',
  princess_cake: '/src/assets/images/cake_strawberry_princess_1797082428887.jpg',
  love_album: '/src/assets/images/v3_love_story_album_1797080232393.jpg',
  birthday_cake: '/src/assets/images/card_art_birthday_1797079876267.jpg',
  botanical_roses: '/src/assets/images/card_art_botanical_1797079878475.jpg',
  starlight: '/src/assets/images/card_art_starlight_1797079878287.jpg',
  gratitude_cafe: '/src/assets/images/card_art_gratitude_1797079878838.jpg',
};

export const REAL_CAKE_IMAGES: Record<string, string> = {
  'Strawberry Princess': '/src/assets/images/cake_strawberry_princess_1797082428887.jpg',
  'Chocolate Cake': '/src/assets/images/cake_chocolate_ganache_1797082415077.jpg',
  'Red Velvet': '/src/assets/images/cake_red_velvet_1797082414895.jpg',
  'Birthday Special': '/src/assets/images/cake_birthday_special_1797082415163.jpg',
};

interface ArtworkRendererProps {
  artworkKey: string;
  alt: string;
  accentColor?: string;
  className?: string;
}

export function ArtworkRenderer({
  artworkKey,
  alt,
  accentColor = '#BE123C',
  className = '',
}: ArtworkRendererProps) {
  const [failed, setFailed] = useState(false);
  const src = V3_ARTWORKS[artworkKey];

  if (!src || failed) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-rose-100 via-pink-50 to-purple-100 dark:from-[#2D1422] dark:via-[#22101B] dark:to-[#1E132B] ${className}`}
      >
        <svg viewBox="0 0 120 120" className="w-16 h-16 opacity-80" fill="none" aria-hidden="true">
          <path
            d="M60 96 C60 96 18 70 18 42 C18 28 29 18 42 18 C50 18 56 23 60 29 C64 23 70 18 78 18 C91 18 102 28 102 42 C102 70 60 96 60 96 Z"
            fill={accentColor}
            fillOpacity="0.22"
            stroke={accentColor}
            strokeWidth="2.5"
          />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
