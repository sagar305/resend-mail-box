import {
  AlertIcon,
  CalendarIcon,
  ClockIcon,
  CloseIcon,
  DraftIcon,
  InboxIcon,
  PencilIcon,
  PeopleIcon,
  SentIcon,
} from './Icons.jsx';
import LimitsMeter from './LimitsMeter.jsx';

/*
 * Three stages of an outgoing mail, in the order it passes through them.
 *
 *   Future     still here, booked for a later date
 *   Scheduled  handed to Resend, going out today
 *   Sent       Resend has delivered it
 *
 * Scheduled and Future are separate folders rather than one list because the
 * difference decides what you can do: a future mail can be moved or dropped
 * freely, while a handed-over one is Resend's and cancelling it is final.
 */
const FOLDERS = [
  { key: 'inbox', label: 'Inbox', Icon: InboxIcon },
  { key: 'sent', label: 'Sent', Icon: SentIcon },
  { key: 'scheduled', label: 'Scheduled', Icon: ClockIcon },
  { key: 'future', label: 'Future', Icon: CalendarIcon },
  { key: 'drafts', label: 'Drafts', Icon: DraftIcon },
];

/**
 * Rendered twice: as a static column from `lg` up, and inside the slide-in
 * drawer below that. `className` is how the caller switches between the two.
 */
export default function Sidebar({
  folder,
  onSelectFolder,
  onCompose,
  onBulkCompose,
  unreadCount,
  draftCount,
  scheduledCount,
  futureCount,
  futureFailedCount,
  limits,
  className = '',
  onClose,
}) {
  const badgeFor = (key) => {
    if (key === 'inbox') return unreadCount > 0 ? unreadCount : null;
    if (key === 'drafts') return draftCount > 0 ? draftCount : null;
    if (key === 'scheduled') return scheduledCount > 0 ? scheduledCount : null;
    if (key === 'future') return futureCount > 0 ? futureCount : null;
    return null;
  };

  return (
    <nav className={`flex flex-col gap-1 bg-white p-3 ${className}`}>
      {/* Only rendered in the drawer. Tapping the scrim also closes it, but most
          of the scrim sits behind the drawer, so an explicit control is clearer. */}
      {onClose && (
        <div className="mb-1 flex items-center justify-between pl-1">
          <span className="text-sm font-semibold text-slate-900">Folders</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close folders"
            className="-mr-1 rounded-lg p-2.5 text-slate-500 active:bg-slate-100"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={onCompose}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-700"
      >
        <PencilIcon className="h-4 w-4" />
        Compose
      </button>

      {/* Separate from Compose rather than a mode inside it: the two write very
          different things, and a bulk send is not something to arrive at by
          accident from a normal message. */}
      <button
        type="button"
        onClick={onBulkCompose}
        className="mb-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
      >
        <PeopleIcon className="h-4 w-4" />
        Bulk send
      </button>

      {FOLDERS.map(({ key, label, Icon }) => {
        const active = folder === key;
        const badge = badgeFor(key);
        return (
          <button
            key={key}
            type="button"
            onClick={() => onSelectFolder(key)}
            aria-current={active ? 'page' : undefined}
            // min-h-11 keeps every row at a comfortable touch target size.
            className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors ${
              active ? 'bg-slate-100 font-semibold text-slate-900' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="flex-1 text-left">{label}</span>
            {/* Something the dispatcher could not place. Shown on the folder so
                it is noticed without opening it. */}
            {key === 'future' && futureFailedCount > 0 && (
              <AlertIcon className="h-4 w-4 shrink-0 text-red-600" />
            )}
            {badge !== null && (
              <span className="rounded-full bg-slate-900 px-2 py-0.5 text-xs font-semibold text-white">
                {badge}
              </span>
            )}
          </button>
        );
      })}

      {/* Below the folders, where it is visible before a long recipient list gets
          built rather than after the send is refused. */}
      <LimitsMeter limits={limits} className="mt-auto" />
    </nav>
  );
}
