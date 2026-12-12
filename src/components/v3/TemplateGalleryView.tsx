import { Heart, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { TemplateItem } from '../../types/v3';
import { ArtworkRenderer } from './ArtworkRenderer';

interface TemplateGalleryViewProps {
  categories: string[];
  templates: TemplateItem[];
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
  onUseTemplate: (tpl: TemplateItem) => void;
  onPreviewSample: (tpl: TemplateItem) => void;
}

export function TemplateGalleryView({
  categories,
  templates,
  favoriteIds,
  onToggleFavorite,
  onUseTemplate,
  onPreviewSample,
}: TemplateGalleryViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sampleModal, setSampleModal] = useState<TemplateItem | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return templates.filter((tpl) => {
      const catMatch = selectedCategory === 'All' || tpl.category === selectedCategory;
      const qMatch =
        !q ||
        tpl.title.toLowerCase().includes(q) ||
        tpl.description.toLowerCase().includes(q) ||
        tpl.category.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [templates, selectedCategory, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6 pb-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1219] dark:text-white">
            Creative Template Gallery
          </h1>
          <p className="text-sm text-[#5C3A48] dark:text-rose-200/80">
            {templates.length} free templates across {categories.length} romantic &amp; celebration categories.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#715562] dark:text-rose-300/70 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search templates..."
            aria-label="Search templates"
            className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] text-sm focus:outline-none focus:ring-2 focus:ring-[#E11D48]"
          />
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2">
        {['All', ...categories].map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#BE123C] text-white'
                  : 'bg-white dark:bg-[#1D0F18] border border-rose-200/80 dark:border-rose-900/60 text-[#5C3A48] dark:text-rose-200 hover:bg-rose-50 dark:hover:bg-rose-950/50'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <p className="text-xs text-[#715562] dark:text-rose-300/75 font-mono-num">
        Showing {filtered.length} templates
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-12 text-center space-y-3">
          <p className="font-display text-xl">No matching templates</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#BE123C] text-white text-xs font-medium"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((tpl) => {
            const isFav = favoriteIds.includes(tpl.id);
            return (
              <article
                key={tpl.id}
                className="rounded-2xl border border-rose-200/80 dark:border-rose-900/60 bg-white dark:bg-[#1D0F18] overflow-hidden flex flex-col justify-between shadow-xs"
              >
                <div>
                  <div className="relative aspect-[4/3] w-full overflow-hidden">
                    <ArtworkRenderer
                      artworkKey={tpl.artwork_key}
                      alt={tpl.title}
                      accentColor={tpl.accent_color}
                    />
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(tpl.id)}
                      aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
                      className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/90 dark:bg-[#190D15]/90 flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isFav ? 'fill-[#E11D48] text-[#E11D48]' : 'text-[#5C3A48] dark:text-rose-200'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="p-5 space-y-1.5">
                    <div className="text-xs text-[#715562] dark:text-rose-300/75">
                      {tpl.category} · 100% Free
                    </div>
                    <h2 className="font-display text-lg font-medium text-[#1F1219] dark:text-white">
                      {tpl.title}
                    </h2>
                    <p className="text-xs text-[#5C3A48] dark:text-rose-200/75 leading-relaxed">
                      {tpl.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-rose-100 dark:border-rose-950 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onUseTemplate(tpl)}
                    className="flex-1 min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white text-xs font-medium hover:opacity-95 transition-opacity"
                  >
                    Make It
                  </button>
                  <button
                    type="button"
                    onClick={() => setSampleModal(tpl)}
                    className="min-h-[40px] px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/60 text-xs font-medium transition-colors"
                  >
                    Live Sample
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Sample Preview Modal */}
      {sampleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#190D15] border border-rose-200 dark:border-rose-900 overflow-hidden shadow-xl">
            <div className="relative aspect-[16/10] w-full">
              <ArtworkRenderer
                artworkKey={sampleModal.artwork_key}
                alt={sampleModal.title}
                accentColor={sampleModal.accent_color}
              />
              <button
                type="button"
                onClick={() => setSampleModal(null)}
                aria-label="Close sample"
                className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/90 dark:bg-[#190D15]/90 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="text-xs text-[#BE123C] dark:text-rose-300 font-medium">
                {sampleModal.category} · Live Sample Preview
              </div>
              <h3 className="font-display text-2xl font-semibold text-[#1F1219] dark:text-white">
                {sampleModal.title}
              </h3>
              <p className="text-sm text-[#5C3A48] dark:text-rose-200/80 leading-relaxed">
                {sampleModal.description}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const chosen = sampleModal;
                    setSampleModal(null);
                    onUseTemplate(chosen);
                  }}
                  className="flex-1 min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white text-sm font-medium"
                >
                  Customize This Template Free
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const chosen = sampleModal;
                    setSampleModal(null);
                    onPreviewSample(chosen);
                  }}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-rose-200 dark:border-rose-800 text-sm font-medium"
                >
                  Open Full Experience
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
