export const inputClass = 'mt-2 w-full rounded-xl border border-line bg-ink px-4 py-3 text-sm text-white outline-none transition focus:border-ember';

export default function AdminField({ label, value, onChange, type = 'text', placeholder, required = false, ...props }) {
  return (
    <label className="block text-sm text-muted">
      {label}
      <input {...props} type={type} required={required} value={value ?? ''} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={inputClass} />
    </label>
  );
}
