export interface SeedTemplate {
  id: string;
  category: string;
  title: string;
  description: string;
  tool_type: string;
  accent_color: string;
  artwork_key: string;
  sample_payload_json: string;
}

export interface SeedTrack {
  id: string;
  title: string;
  artist: string;
  mood: string;
  synth_preset: string;
  tempo_ms: number;
  notes_json: string;
}

export const CATEGORIES = [
  'Birthday Celebration',
  'Love Letter',
  'Friendship',
  'Romantic Surprise',
  'Anniversary',
  'Proposal',
  'Thank You',
  'Apology',
  'Friendship Memories',
  'Special Moments',
] as const;

const CATEGORY_SPEC: Record<
  string,
  {
    tool: string;
    artworks: string[];
    colors: string[];
    names: Array<[string, string]>;
  }
> = {
  'Birthday Celebration': {
    tool: 'birthday',
    artworks: ['princess_cake', 'birthday_cake', 'hero_romance', 'starlight'],
    colors: ['#EC4899', '#BE123C', '#9333EA', '#F43F5E'],
    names: [
      ['Strawberry Princess Wish', 'Pastel ribbons, fresh berries, and glowing taper candles to blow out.'],
      ['Midnight Starlight Party', 'Deep velvet sky with golden constellations and a birthday countdown timer.'],
      ['Red Velvet Midnight Toast', 'Rich crimson frosting and heartfelt birthday wishes for someone unforgettable.'],
      ['Chocolate Truffle Surprise', 'Warm cocoa cake reveal with interactive cake-cutting and photo gallery.'],
      ['Pink Confetti Pavilion', 'Playful floating hearts, balloons, and joyful birthday wishes.'],
      ['Bestie Golden Hour', 'Sunlit memories and playful celebration moments for your favorite person.'],
      ['Royal Rose Birthday', 'Floral crown framing, custom nickname greeting, and soft waltz chimes.'],
      ['Polaroid Birthday Keepsake', 'Five cherished snapshots arranged alongside an interactive birthday candle cake.'],
      ['Lavender Dream Wish', 'Soft lilac gradients, gentle harp notes, and a secret passcode surprise.'],
      ['Forever Twenty-Something', 'Upbeat celebration card with custom cake colors and heartfelt final reveal.'],
    ],
  },
  'Love Letter': {
    tool: 'letter',
    artworks: ['love_album', 'botanical_roses', 'hero_romance', 'starlight'],
    colors: ['#BE123C', '#E11D48', '#9333EA', '#EC4899'],
    names: [
      ['Crimson Velvet Confession', 'Classic wax-sealed love letter set on warm rose-tinted linen.'],
      ['Midnight Under the Stars', 'Poetic nocturnal note for late-night thoughts and quiet promises.'],
      ['Morning Chamomile Note', 'Soft sunlit letter celebrating small everyday moments together.'],
      ['Pressed Roses Manuscript', 'Botanical keepsake stationery with room for long heartfelt paragraphs.'],
      ['Across the Miles Letter', 'Long-distance love note with gentle piano chords and shared memories.'],
      ['First Love Keepsake', 'Sweet blushing pink letter capturing butterflies and first impressions.'],
      ['Violet Hour Poetry', 'Soft purple gradient letter framed for verses, lyrics, and tender notes.'],
      ['Fountain Pen Forever', 'Traditional serif typography with signature monogram and postscript.'],
      ['Whispered Secret Note', 'Passcode-locked private letter meant only for one pair of eyes.'],
      ['Sunday Coffee Love Note', 'Warm, relaxed letter celebrating quiet mornings and shared laughter.'],
    ],
  },
  Friendship: {
    tool: 'card',
    artworks: ['gratitude_cafe', 'princess_cake', 'hero_romance', 'botanical_roses'],
    colors: ['#EC4899', '#9333EA', '#BE123C', '#DB2777'],
    names: [
      ['Bestie Forever Badge', 'Bright celebratory card honoring inside jokes and late-night talks.'],
      ['Partner in Crime Card', 'Playful greeting card with custom nicknames and favorite snapshots.'],
      ['Coffee Date Invitation', 'Warm postcard aesthetic inviting your closest friend to catch up.'],
      ['Chosen Family Tribute', 'Heartfelt note celebrating the friend who always shows up.'],
      ['Soul Sister Spotlight', 'Soft rose-pink card with glowing hearts and personal appreciation.'],
      ['Brother from Another Day', 'Clean bold keepsake celebrating loyalty, adventures, and brotherhood.'],
      ['Cheerleader Always Card', 'Uplifting message card for exams, new jobs, or big leaps.'],
      ['Midnight Vent Session', 'Humorous & warm card thanking them for listening at 2 AM.'],
      ['Sunshine Crew Card', 'Bright pastel celebration for the friend who lights up every room.'],
      ['Forever Friend Pact', 'Timeless greeting card downloadable as an image to keep forever.'],
    ],
  },
  'Romantic Surprise': {
    tool: 'surprise',
    artworks: ['hero_romance', 'love_album', 'starlight', 'botanical_roses'],
    colors: ['#E11D48', '#9333EA', '#EC4899', '#BE123C'],
    names: [
      ['Rose Quartz Mystery Box', 'Interactive secret reveal with glowing crystal hearts and hidden note.'],
      ['Date Night Reveal Ticket', 'Turn dinner or weekend plans into a suspenseful digital surprise.'],
      ['Passcode Love Vault', 'Secret four-digit lock hiding a romantic confession and photo memory.'],
      ['Midnight Candlelight Clue', 'Three playful clues leading up to an unforgettable evening plan.'],
      ['Velvet Envelope Drop', 'Tactile unsealing animation with gentle music-box chimes.'],
      ['Reasons I Adore You', 'Series of floating surprise notes celebrating everything you love.'],
      ['Starry Balcony Wish', 'Soft purple night sky revealing a romantic invitation.'],
      ['Just Because Surprise', 'Unexpected mid-week love note crafted to brighten their afternoon.'],
      ['Secret Admirer Spark', 'Playful mystery reveal with custom nickname and floating hearts.'],
      ['Weekend Escape Reveal', 'Countdown and packing clues wrapped in a romantic digital card.'],
    ],
  },
  Anniversary: {
    tool: 'story',
    artworks: ['love_album', 'hero_romance', 'botanical_roses', 'starlight'],
    colors: ['#BE123C', '#9333EA', '#EC4899', '#881337'],
    names: [
      ['First Year Chronicles', 'Milestone timeline tracing 365 days from your first hello.'],
      ['Golden Three-Year Story', 'Linen memory book layout with dates, chapters, and rose accents.'],
      ['Five Years Together', 'Interactive love story celebrating half a decade of shared life.'],
      ['Monthiversary Sweet Note', 'Playful pink keepsake for celebrating every single month together.'],
      ['Our Favorite Chapters', 'Three-chapter story highlights paired with soft piano harmonies.'],
      ['Ruby & Rose Anniversary', 'Deep crimson celebration story with downloadable keepsake view.'],
      ['Under the Same Sky', 'Anniversary storybook crafted for couples celebrating across cities.'],
      ['Vows & Echoes Edition', 'Wedding anniversary keepsake honoring the day you said yes.'],
      ['Coffee to Forever Story', 'Lighthearted romantic timeline from first coffee to right now.'],
      ['Timeless Us Anthology', 'Clean editorial layout showcasing your favorite photos and milestones.'],
    ],
  },
  Proposal: {
    tool: 'surprise',
    artworks: ['hero_romance', 'starlight', 'love_album', 'botanical_roses'],
    colors: ['#BE123C', '#E11D48', '#7E22CE', '#EC4899'],
    names: [
      ['Forever Starts Tonight', 'Dramatic starlight proposal reveal with glowing heart animations.'],
      ['Will You Be Mine', 'Romantic pink & crimson keepsake crafted for a heartfelt confession.'],
      ['Be My Valentine Forever', 'Velvet ribbon reveal leading to the biggest question of the year.'],
      ['Rose Garden Promise', 'Pressed-rose stationery framing a timeless proposal letter.'],
      ['Ring & Starlight Secret', 'Passcode-protected surprise leading to a final heartfelt question.'],
      ['Our Next Chapter Begins', 'Storybook preamble culminating in a romantic proposal reveal.'],
      ['Midnight Pier Confession', 'Moody indigo and gold-foil keepsake for an evening proposal.'],
      ['Heartfelt Yes Moment', 'Minimalist crystal heart design focusing entirely on your words.'],
      ['Promising Always Card', 'Soft lavender keepsake for promise rings and future plans.'],
      ['Sunset Bouquet Proposal', 'Warm romantic glow with gentle harp accompaniment.'],
    ],
  },
  'Thank You': {
    tool: 'card',
    artworks: ['gratitude_cafe', 'botanical_roses', 'love_album', 'hero_romance'],
    colors: ['#EC4899', '#BE123C', '#9333EA', '#DB2777'],
    names: [
      ['Warmest Gratitude Note', 'Sunlit café postcard design expressing sincere appreciation.'],
      ['For Always Being There', 'Tender thank-you card for parents, mentors, or closest friends.'],
      ['Chamomile & Kindness', 'Calming floral card celebrating thoughtful gestures big and small.'],
      ['Mother’s Love Tribute', 'Heartfelt floral appreciation card with custom photo slots.'],
      ['Father’s Steadiness Note', 'Classic dignified card thanking Dad for quiet strength and care.'],
      ['Teacher & Mentor Thanks', 'Refined keepsake letter honoring guidance and patience.'],
      ['Hostess Bouquet Card', 'Soft pink floral thank-you card ready to share in seconds.'],
      ['Kindness Returned Card', 'Celebratory note acknowledging someone who saved the day.'],
      ['Heartfelt Merci Edition', 'Minimalist Parisian stationery aesthetic with crimson accents.'],
      ['Grateful Beyond Words', 'Clean editorial card with downloadable keepsake image.'],
    ],
  },
  Apology: {
    tool: 'letter',
    artworks: ['botanical_roses', 'gratitude_cafe', 'starlight', 'love_album'],
    colors: ['#9333EA', '#BE123C', '#EC4899', '#6B21A8'],
    names: [
      ['Sincere Olive Branch', 'Calm, honest apology letter focused on listening and care.'],
      ['I Am Truly Sorry', 'Gentle soft-purple stationery expressing regret without excuses.'],
      ['Making Things Right', 'Thoughtful keepsake letter asking for a quiet conversation.'],
      ['After the Storm Note', 'Soft rose-tinted letter celebrating patience and second chances.'],
      ['Missing Your Smile', 'Warm heartfelt note when pride got in the way of love.'],
      ['Humble Heart Letter', 'Simple, unhurried typography keeping focus on sincere words.'],
      ['Peace Offering Card', 'Sweet invitation to grab coffee and start fresh together.'],
      ['For My Best Friend', 'Honest apology note tailored for repairing a cherished friendship.'],
      ['Quiet Reflection Note', 'Moonlit purple-indigo aesthetic for late-night honesty.'],
      ['Always Worth Fixing', 'Reassuring love letter reminding them how much they matter.'],
    ],
  },
  'Friendship Memories': {
    tool: 'memory',
    artworks: ['love_album', 'gratitude_cafe', 'princess_cake', 'hero_romance'],
    colors: ['#EC4899', '#9333EA', '#F43F5E', '#BE123C'],
    names: [
      ['Polaroid Road Trip', 'Collage of five road-trip snapshots with dates and funny captions.'],
      ['Summer Nights Scrapbook', 'Sun-kissed memory board framed with glowing heart particles.'],
      ['College Years Reel', 'Throwback gallery capturing campus nights and graduation joy.'],
      ['Coffee & Chaos Album', 'Playful grid of candid everyday photos with your bestie.'],
      ['Golden Hour Snapshots', 'Warm pastel collage with custom captions and soft chimes.'],
      ['Sibling Throwback Board', 'Childhood-to-now photo keepsake for brothers and sisters.'],
      ['Festival & Concert Nights', 'Vibrant purple-pink collage preserving your favorite live shows.'],
      ['Rainy Day Laughs', 'Cozy indoor memories framed in linen polaroid borders.'],
      ['Birthday Throwback Wall', 'Five years of birthday selfies gathered in one animated gallery.'],
      ['Forever Squad Collage', 'Group photo showcase downloadable as a high-res keepsake.'],
    ],
  },
  'Special Moments': {
    tool: 'animation',
    artworks: ['hero_romance', 'starlight', 'princess_cake', 'love_album'],
    colors: ['#E11D48', '#9333EA', '#EC4899', '#BE123C'],
    names: [
      ['Glowing Hearts Symphony', 'Custom animated canvas bursting with floating crimson & pink hearts.'],
      ['Graduation Pride Spark', 'Celebratory heart & star particle shower for big achievements.'],
      ['New Home Warmth', 'Cozy keepsake celebrating keys to a brand-new chapter.'],
      ['Baby Arrival Welcome', 'Gentle pastel hearts welcoming the newest little miracle.'],
      ['Bon Voyage Keepsake', 'Starry send-off animation for someone starting a bold journey.'],
      ['Promotion Cheers Spark', 'Vibrant confetti & heart animation celebrating hard-earned success.'],
      ['Healing & Strength Glow', 'Warm uplifting animation sending comfort and positive energy.'],
      ['New Year Midnight Kiss', 'Golden & purple particle celebration for ringing in midnight.'],
      ['First Date Replay', 'Animated glowing hearts marking the exact date everything started.'],
      ['Everyday Magic Pulse', 'Calming rhythmic heartbeat animation crafted just to make them smile.'],
    ],
  },
};

export function buildSeedTemplates(): SeedTemplate[] {
  const templates: SeedTemplate[] = [];
  for (const category of CATEGORIES) {
    const spec = CATEGORY_SPEC[category];
    spec.names.forEach(([title, description], idx) => {
      const slugId = `tpl-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${idx + 1}`;
      const artwork_key = spec.artworks[idx % spec.artworks.length];
      const accent_color = spec.colors[idx % spec.colors.length];
      const samplePayload = {
        title,
        category,
        toolType: spec.tool,
        recipientName: idx % 2 === 0 ? 'Ananya' : 'Daniel',
        nickname: idx % 2 === 0 ? 'Sunshine' : 'Starlight',
        senderName: idx % 2 === 0 ? 'Aarav' : 'Maya',
        bond: category === 'Friendship' || category === 'Friendship Memories' ? 'Bestie' : 'Lover',
        cakeStyle: idx % 4 === 0 ? 'Strawberry Princess' : idx % 4 === 1 ? 'Red Velvet' : idx % 4 === 2 ? 'Chocolate Cake' : 'Birthday Special',
        headline: title,
        message: `${description}\n\nEvery feeling deserves a beautiful surprise, crafted freely with love and kept forever in memory.`,
        accentColor: accent_color,
        artworkKey: artwork_key,
      };
      templates.push({
        id: slugId,
        category,
        title,
        description,
        tool_type: spec.tool,
        accent_color,
        artwork_key,
        sample_payload_json: JSON.stringify(samplePayload),
      });
    });
  }
  return templates;
}

export const SEED_MUSIC_TRACKS: SeedTrack[] = [
  {
    id: 'trk-rose-waltz',
    title: 'Rose Quartz Waltz',
    artist: 'V3LOVECRAFT Studio',
    mood: 'Romantic',
    synth_preset: 'sine',
    tempo_ms: 420,
    notes_json: JSON.stringify([392.0, 493.88, 587.33, 493.88, 440.0, 523.25, 659.25, 523.25, 392.0, 493.88, 659.25, 587.33]),
  },
  {
    id: 'trk-birthday-chimes',
    title: 'Candlelight Birthday',
    artist: 'V3LOVECRAFT Studio',
    mood: 'Celebration',
    synth_preset: 'triangle',
    tempo_ms: 390,
    notes_json: JSON.stringify([261.63, 261.63, 293.66, 261.63, 349.23, 329.63, 261.63, 261.63, 293.66, 261.63, 392.0, 349.23]),
  },
  {
    id: 'trk-velvet-piano',
    title: 'Midnight Velvet Piano',
    artist: 'V3LOVECRAFT Studio',
    mood: 'Tender',
    synth_preset: 'triangle',
    tempo_ms: 520,
    notes_json: JSON.stringify([261.63, 329.63, 392.0, 493.88, 220.0, 261.63, 329.63, 392.0, 174.61, 220.0, 261.63, 349.23]),
  },
  {
    id: 'trk-lavender-harp',
    title: 'Lavender Sky Harp',
    artist: 'V3LOVECRAFT Studio',
    mood: 'Dreamy',
    synth_preset: 'sine',
    tempo_ms: 340,
    notes_json: JSON.stringify([329.63, 392.0, 493.88, 587.33, 783.99, 587.33, 493.88, 392.0]),
  },
  {
    id: 'trk-bestie-sunshine',
    title: 'Golden Hour Bestie',
    artist: 'V3LOVECRAFT Studio',
    mood: 'Joyful',
    synth_preset: 'sine',
    tempo_ms: 310,
    notes_json: JSON.stringify([440.0, 554.37, 659.25, 880.0, 659.25, 554.37, 493.88, 659.25]),
  },
  {
    id: 'trk-starlight-promise',
    title: 'Starlight Promise',
    artist: 'V3LOVECRAFT Studio',
    mood: 'Emotional',
    synth_preset: 'sine',
    tempo_ms: 480,
    notes_json: JSON.stringify([293.66, 369.99, 440.0, 587.33, 440.0, 369.99, 329.63, 493.88]),
  },
  {
    id: 'trk-morning-chamomile',
    title: 'Sunday Chamomile',
    artist: 'V3LOVECRAFT Studio',
    mood: 'Peaceful',
    synth_preset: 'triangle',
    tempo_ms: 460,
    notes_json: JSON.stringify([349.23, 440.0, 523.25, 659.25, 523.25, 440.0, 392.0, 523.25]),
  },
  {
    id: 'trk-crimson-heartbeat',
    title: 'Crimson Heartbeat',
    artist: 'V3LOVECRAFT Studio',
    mood: 'Passionate',
    synth_preset: 'sine',
    tempo_ms: 400,
    notes_json: JSON.stringify([246.94, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 440.0]),
  },
];
