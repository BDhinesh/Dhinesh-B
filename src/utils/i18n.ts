import { LanguageCode } from '../types/v3';

export const LANGUAGES: Array<{ code: LanguageCode; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'hi', label: 'हिन्दी' },
];

const DICTIONARY: Record<LanguageCode, Record<string, string>> = {
  en: {
    heroTitle: 'Create Something Beautiful with Love ❤️',
    heroSubtitle: 'Turn Your Feelings Into Beautiful Memories.',
    startCreating: 'Start Creating',
    exploreTemplates: 'Explore 100+ Free Templates',
    freeBadge: '100% Free Forever · No Hidden Fees · Unlimited Creations',
    navHome: 'Home',
    navMusic: 'Music',
    navReminders: 'Reminders',
    navCreations: 'My Creations',
    playMusic: 'Play Music',
    pauseMusic: 'Pause Music',
    toolsHeading: 'Six Free Romantic Studios',
    templatesHeading: '100+ Curated Celebration & Love Templates',
  },
  es: {
    heroTitle: 'Crea Algo Hermoso con Amor ❤️',
    heroSubtitle: 'Convierte Tus Sentimientos en Hermosos Recuerdos.',
    startCreating: 'Empezar a Crear',
    exploreTemplates: 'Explorar 100+ Plantillas Gratis',
    freeBadge: '100% Gratis Para Siempre · Sin Suscripciones · Ilimitado',
    navHome: 'Inicio',
    navMusic: 'Música',
    navReminders: 'Recordatorios',
    navCreations: 'Mis Creaciones',
    playMusic: 'Reproducir Música',
    pauseMusic: 'Pausar Música',
    toolsHeading: 'Seis Estudios Románticos Gratis',
    templatesHeading: '100+ Plantillas de Amor y Celebración',
  },
  fr: {
    heroTitle: 'Créez Quelque Chose de Beau avec Amour ❤️',
    heroSubtitle: 'Transformez Vos Sentiments en Beaux Souvenirs.',
    startCreating: 'Commencer à Créer',
    exploreTemplates: 'Explorer 100+ Modèles Gratuits',
    freeBadge: '100% Gratuit Pour Toujours · Sans Abonnement · Illimité',
    navHome: 'Accueil',
    navMusic: 'Musique',
    navReminders: 'Rappels',
    navCreations: 'Mes Créations',
    playMusic: 'Jouer la Musique',
    pauseMusic: 'Mettre en Pause',
    toolsHeading: 'Six Studios Romantiques Gratuits',
    templatesHeading: '100+ Modèles de Célébration et d’Amour',
  },
  hi: {
    heroTitle: 'प्यार से कुछ खूबसूरत बनाएं ❤️',
    heroSubtitle: 'अपनी भावनाओं को सुंदर यादों में बदलें।',
    startCreating: 'बनाना शुरू करें',
    exploreTemplates: '100+ मुफ्त टेम्पलेट देखें',
    freeBadge: '100% हमेशा के लिए मुफ्त · कोई शुल्क नहीं · असीमित रचनाएं',
    navHome: 'होम',
    navMusic: 'संगीत',
    navReminders: 'रिमाइंडर',
    navCreations: 'मेरी रचनाएं',
    playMusic: 'संगीत चलाएं',
    pauseMusic: 'संगीत रोकें',
    toolsHeading: 'छह मुफ्त रोमांटिक स्टूडियो',
    templatesHeading: '100+ प्रेम और उत्सव टेम्पलेट्स',
  },
};

export function t(lang: LanguageCode, key: string): string {
  return DICTIONARY[lang]?.[key] ?? DICTIONARY.en[key] ?? key;
}
