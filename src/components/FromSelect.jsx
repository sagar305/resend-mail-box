/**
 * The sender. A plain line when the mailbox has one address, a menu when it has
 * several (MAILBOX_ADDRESSES on the backend). `value` is the bare email.
 */
export default function FromSelect({ addresses, value, onChange }) {
  if (!addresses || addresses.length <= 1) {
    return (
      <span className="truncate text-sm text-slate-500">
        {addresses?.[0]?.address ?? ''}
      </span>
    );
  }
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="min-w-0 flex-1 truncate bg-transparent text-sm text-slate-900 focus:outline-none"
    >
      {addresses.map((entry) => (
        <option key={entry.email} value={entry.email}>
          {entry.address}
        </option>
      ))}
    </select>
  );
}
