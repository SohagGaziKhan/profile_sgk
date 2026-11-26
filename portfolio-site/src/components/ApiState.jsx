export default function ApiState({ loading, error, empty, children }) {
  if (loading) {
    return <p className="py-12 text-center text-sm text-muted" role="status">Loading portfolio content…</p>;
  }
  if (error) {
    return <p className="py-12 text-center text-sm text-orange-300" role="alert">Could not load content: {error}</p>;
  }
  if (empty) {
    return <p className="py-12 text-center text-sm text-muted">{empty}</p>;
  }
  return children;
}
