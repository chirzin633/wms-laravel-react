import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination(props) {
  const { meta, onPageChange } = props;

  if (!meta || meta.last_page <= 1) return null;

  const { current_page, last_page, total, per_page } = meta;
  const from = total === 0 ? 0 : (current_page - 1) * per_page + 1;
  const to = Math.min(current_page * per_page, total);

  // Buat deret halaman ringkas: 1 ... 4 5 [6] 7 8 ... 20
  function pageNumbers() {
    const pages = [];
    const delta = 1;
    const range = {
      start: Math.max(2, current_page - delta),
      end: Math.min(last_page - 1, current_page + delta),
    };

    pages.push(1);
    if (range.start > 2) pages.push("…");
    for (let p = range.start; p <= range.end; p++) pages.push(p);
    if (range.end < last_page - 1) pages.push("…");
    if (last_page > 1) pages.push(last_page);
    return pages;
  }

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4">
      <p className="text-[12px] text-text-secondary">
        Menampilkan{" "}
        <span className="font-semibold text-text-primary">{from}</span>–
        <span className="font-semibold text-text-primary">{to}</span> dari{" "}
        <span className="font-semibold text-text-primary">{total}</span> data
      </p>

      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(current_page - 1)}
          disabled={current_page <= 1}
          className="w-8 h-8 rounded-full border border-border-subtle bg-surface flex items-center justify-center text-text-secondary hover:bg-surface-subtle disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          aria-label="Halaman sebelumnya"
        >
          <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
        </button>

        {pageNumbers().map((p, idx) =>
          p === "…" ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-1.5 text-[12px] text-text-muted"
            >
              …
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              className={clsx(
                "min-w-8 h-8 px-2 rounded-full text-[12px] font-semibold transition-colors",
                p === current_page
                  ? "bg-brand text-white"
                  : "text-text-secondary hover:bg-surface-subtle",
              )}
            >
              {p}
            </button>
          ),
        )}

        <button
          onClick={() => onPageChange(current_page + 1)}
          disabled={current_page >= last_page}
          className="w-8 h-8 rounded-full border border-border-subtle bg-surface flex items-center justify-center text-text-secondary hover:bg-surface-subtle disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          aria-label="Halaman berikutnya"
        >
          <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
