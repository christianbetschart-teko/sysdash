type RefreshButtonProps = {
  source: string; // which data is reloaded, read out by screen readers
  loading: boolean;
  onClick: () => void;
};

// Reload button of a live panel.
export default function RefreshButton({ source, loading, onClick }: RefreshButtonProps) {
  return (
    <button
      type="button"
      // aria-disabled instead of disabled: a disabled button loses the keyboard focus.
      aria-disabled={loading}
      onClick={() => {
        if (!loading) onClick();
      }}
      className="rounded-lg bg-raised px-4 py-2 text-sm font-medium text-fg hover:bg-raised-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      {loading ? "Lädt…" : "Aktualisieren"}
      {/* Several buttons have the same visible text: this makes each name unique. */}
      <span className="sr-only">: {source}</span>
    </button>
  );
}
