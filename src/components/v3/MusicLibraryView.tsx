import { Heart, Music2, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { MusicTrack } from '../../types/v3';
import { v3Audio } from '../../utils/v3audio';

interface MusicLibraryViewProps {
  tracks: MusicTrack[];
  favoriteTrackIds: string[];
  onToggleFavoriteTrack: (id: string) => void;
  activeTrackId: string | null;
  onPlayTrack: (track: MusicTrack) => void;
  onStopMusic: () => void;
}

export function MusicLibraryView({
  tracks,
  favoriteTrackIds,
  onToggleFavoriteTrack,
  activeTrackId,
  onPlayTrack,
  onStopMusic,
}: MusicLibraryViewProps) {
  const [muted, setMuted] = useState(() => v3Audio.isMuted());
  const [moodFilter, setMoodFilter] = useState('All');

  const moods = ['All', ...Array.from(new Set(tracks.map((t) => t.mood)))];
  const visible =
    moodFilter === 'All' ? tracks : tracks.filter((t) => t.mood === moodFilter);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    v3Audio.setMuted(next);
    if (next) onStopMusic();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 pb-24 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#9333EA] dark:text-purple-300">
            100% Free Royalty-Free Soundtracks
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold">
            Romantic Music Library
          </h1>
          <p className="text-sm text-[#5C3A48] dark:text-rose-200/80">
            Preview tracks, favorite melodies for your surprises, and manage audio settings.
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleMute}
          className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-800 bg-white dark:bg-[#1D0F18] text-xs font-medium self-start sm:self-auto"
        >
          {muted ? <VolumeX className="w-4 h-4 text-[#BE123C]" /> : <Volume2 className="w-4 h-4 text-[#9333EA]" />}
          <span>{muted ? 'Audio Muted (Click to Enable)' : 'Audio Enabled'}</span>
        </button>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {moods.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMoodFilter(m)}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 ${
              moodFilter === m
                ? 'bg-[#9333EA] text-white'
                : 'bg-white dark:bg-[#1D0F18] border border-rose-200 dark:border-rose-900'
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {visible.map((trk) => {
          const isPlaying = activeTrackId === trk.id;
          const isFav = favoriteTrackIds.includes(trk.id);
          return (
            <div
              key={trk.id}
              className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-4 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <button
                  type="button"
                  onClick={() => (isPlaying ? onStopMusic() : onPlayTrack(trk))}
                  aria-label={isPlaying ? `Pause ${trk.title}` : `Play ${trk.title}`}
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                    isPlaying
                      ? 'bg-[#BE123C] text-white'
                      : 'bg-rose-50 dark:bg-rose-950/60 text-[#BE123C] dark:text-rose-300'
                  }`}
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                </button>
                <div className="min-w-0">
                  <div className="font-medium text-sm truncate">{trk.title}</div>
                  <div className="text-xs text-[#5C3A48] dark:text-rose-200/75 flex items-center gap-1.5">
                    <Music2 className="w-3 h-3" aria-hidden="true" />
                    <span>{trk.mood} · {trk.artist}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggleFavoriteTrack(trk.id)}
                aria-label={isFav ? 'Remove favorite track' : 'Favorite track'}
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/60"
              >
                <Heart
                  className={`w-4 h-4 ${
                    isFav ? 'fill-[#E11D48] text-[#E11D48]' : 'text-[#715562] dark:text-rose-300'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
