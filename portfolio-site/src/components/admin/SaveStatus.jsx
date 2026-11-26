export default function SaveStatus({ message, error = false }) {
  if (!message) return null;
  return <p role={error ? 'alert' : 'status'} className={`mt-4 text-sm ${error ? 'text-red-300' : 'text-emerald-300'}`}>{message}</p>;
}
