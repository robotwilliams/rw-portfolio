// Covers a window's content while it opens
export default function WindowLoader() {
  return (
    <div className="window-loader-overlay" role="status">
      <div className="window-loader" aria-hidden="true" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
