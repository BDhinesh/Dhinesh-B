import { CalendarHeart, Plus, Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { ReminderItem } from '../../types/v3';

interface RemindersViewProps {
  reminders: ReminderItem[];
  onAddReminder: (input: {
    title: string;
    personName: string;
    occasion: string;
    eventDate: string;
    notes: string;
  }) => Promise<void>;
  onDeleteReminder: (id: string) => Promise<void>;
  onCreateSurpriseFor: (personName: string, occasion: string) => void;
}

function daysUntil(dateStr: string): { label: string; isSoon: boolean } {
  const target = new Date(`${dateStr}T00:00:00`).getTime();
  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const diffDays = Math.round((target - todayMidnight) / 86400000);
  if (diffDays === 0) return { label: 'Today!', isSoon: true };
  if (diffDays === 1) return { label: 'Tomorrow', isSoon: true };
  if (diffDays > 1) return { label: `${diffDays} days left`, isSoon: diffDays <= 7 };
  return { label: `${Math.abs(diffDays)} days ago`, isSoon: false };
}

export function RemindersView({
  reminders,
  onAddReminder,
  onDeleteReminder,
  onCreateSurpriseFor,
}: RemindersViewProps) {
  const [personName, setPersonName] = useState('');
  const [title, setTitle] = useState('');
  const [occasion, setOccasion] = useState('Birthday');
  const [eventDate, setEventDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!personName.trim() || !eventDate) return;
    setSubmitting(true);
    try {
      await onAddReminder({
        title: title.trim() || `${personName.trim()}’s ${occasion}`,
        personName: personName.trim(),
        occasion,
        eventDate,
        notes: notes.trim(),
      });
      setPersonName('');
      setTitle('');
      setEventDate('');
      setNotes('');
    } finally {
      setSubmitting(false);
    }
  };

  const upcomingCount = reminders.filter((r) => daysUntil(r.event_date).isSoon).length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 pb-24 space-y-6">
      <div className="space-y-1">
        <p className="text-xs font-medium text-[#BE123C] dark:text-rose-300">
          Free Special-Day Planner
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold">
          Birthdays &amp; Anniversary Reminders
        </h1>
        <p className="text-sm text-[#5C3A48] dark:text-rose-200/80">
          Never forget an important day—track countdowns and launch a surprise in one click.
        </p>
      </div>

      {upcomingCount > 0 && (
        <div className="p-4 rounded-2xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 text-xs sm:text-sm font-medium text-[#9F1239] dark:text-rose-200">
          Reminder Alert: You have {upcomingCount} upcoming celebration{upcomingCount > 1 ? 's' : ''} within the next 7 days!
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="lg:col-span-5 rounded-3xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-6 space-y-4"
        >
          <h2 className="font-display text-xl font-medium">Add New Reminder</h2>

          <div className="space-y-1">
            <label className="block text-xs font-medium">Person’s Name</label>
            <input
              type="text"
              required
              value={personName}
              onChange={(e) => setPersonName(e.target.value)}
              placeholder="Ananya"
              className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-medium">Occasion</label>
              <select
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] text-sm"
              >
                <option value="Birthday">Birthday</option>
                <option value="Anniversary">Anniversary</option>
                <option value="Friendship Day">Friendship Day</option>
                <option value="Special Date">Special Date</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium">Date</label>
              <input
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium">Reminder Title (Optional)</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Send Strawberry Princess Birthday Site"
              className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium">Gift / Note Idea</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Upload 5 road trip photos"
              className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>{submitting ? 'Saving...' : 'Save Reminder Free'}</span>
          </button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          {reminders.length === 0 ? (
            <div className="rounded-3xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-10 text-center space-y-2">
              <CalendarHeart className="w-10 h-10 mx-auto text-[#E11D48]" />
              <p className="font-display text-xl">No reminders saved yet</p>
              <p className="text-xs text-[#5C3A48] dark:text-rose-200/75">
                Add birthdays or anniversaries on the left to track live countdowns.
              </p>
            </div>
          ) : (
            reminders.map((rem) => {
              const countdown = daysUntil(rem.event_date);
              return (
                <div
                  key={rem.id}
                  className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-[#715562] dark:text-rose-300/75">
                      <span>{rem.occasion}</span>
                      <span>·</span>
                      <span className="font-mono-num">{rem.event_date}</span>
                      <span>·</span>
                      <span className={`font-mono-num font-semibold ${countdown.isSoon ? 'text-[#E11D48]' : 'text-[#9333EA]'}`}>
                        {countdown.label}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-medium">{rem.title}</h3>
                    {rem.notes && (
                      <p className="text-xs text-[#5C3A48] dark:text-rose-200/75">{rem.notes}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onCreateSurpriseFor(rem.person_name, rem.occasion)}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#BE123C] text-white text-xs font-medium whitespace-nowrap"
                    >
                      Make Surprise
                    </button>
                    <button
                      type="button"
                      onClick={() => void onDeleteReminder(rem.id)}
                      aria-label="Delete reminder"
                      className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-xl border border-rose-200 dark:border-rose-800 text-[#BE123C]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
