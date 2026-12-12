export type ToolType =
  | 'birthday'
  | 'letter'
  | 'card'
  | 'animation'
  | 'story'
  | 'memory'
  | 'surprise';

export type CakeDesign =
  | 'Strawberry Princess'
  | 'Chocolate Cake'
  | 'Red Velvet'
  | 'Birthday Special'
  | 'Custom Cake Design';

export type BondType =
  | 'Best Friend'
  | 'Bestie'
  | 'Brother'
  | 'Sister'
  | 'Lover'
  | 'Mother'
  | 'Father'
  | 'Forever Friend'
  | 'Custom Relationship';

export type AppSection =
  | 'home'
  | 'templates'
  | 'birthday'
  | 'letter'
  | 'card'
  | 'animation'
  | 'story'
  | 'memory'
  | 'surprise'
  | 'music'
  | 'reminders'
  | 'creations'
  | 'dashboard'
  | 'admin'
  | 'view-surprise';

export type LanguageCode = 'en' | 'es' | 'fr' | 'hi';

export interface TemplateItem {
  id: string;
  category: string;
  title: string;
  description: string;
  tool_type: ToolType;
  accent_color: string;
  artwork_key: string;
  sample_payload_json: string;
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  mood: string;
  synth_preset: 'sine' | 'triangle';
  tempo_ms: number;
  notes_json: string;
}

export interface PhotoItem {
  id: string;
  dataUrl: string;
  caption: string;
}

export type LetterFontId =
  | 'serif'
  | 'italic'
  | 'script'
  | 'handwritten'
  | 'elegant'
  | 'playful'
  | 'vintage'
  | 'sans';

export type LetterFrameId =
  | 'blush-lace'
  | 'lavender-dream'
  | 'cherry-blossom'
  | 'vintage-wax'
  | 'berry-kawaii'
  | 'starry-velvet'
  | 'gold-botanical'
  | 'sunbeam-daisy';

export interface BirthdayPayload {
  cakeStyle: CakeDesign;
  customCakeColor: string;
  customFrostingColor: string;
  bond: BondType;
  customBondLabel: string;
  recipientName: string;
  nickname: string;
  greeting: string;
  senderName: string;
  timerEnabled: boolean;
  birthdayDateTime: string;
  passcodeEnabled: boolean;
  letterTitle: string;
  letterBody: string;
  letterFont: LetterFontId;
  letterFrame?: LetterFrameId;
  quizQuestion?: string;
  quizOptions?: string[];
  quizCorrectIndex?: number;
  videoUrl?: string;
  videoTitle?: string;
  musicEnabled: boolean;
  musicTrackId: string;
  customAudioDataUrl?: string;
  customAudioName?: string;
  photos: PhotoItem[];
  galleryAnimation: 'fade' | 'polaroid' | 'heart-frame';
  finalSurpriseMessage: string;
}

export interface ReminderItem {
  id: string;
  title: string;
  person_name: string;
  occasion: string;
  event_date: string;
  notes: string;
  created_at: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'owner';
}

export interface SavedCreationSummary {
  id: string;
  slug: string;
  type: ToolType;
  title: string;
  recipient_name: string;
  photo_count: number;
  views_count: number;
  has_passcode: number;
  created_at: string;
  updated_at: string;
}
