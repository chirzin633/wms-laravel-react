import clsx from "clsx";
import EmptyState from "./EmptyState";

export default function Table(props) {
  const {
    columns = [],
    data,
    isLoading = false,
    isError = false,
    errorMessage,
    onRetry,
    emptyTitle = "Belum ada data.",
    emptyDescription,
    emptyAction,
    rowKey = (row) => row.id,
    className = "",
  } = props;

  const rows = Array.isArray(data) ? data : [];
  const colCount = Math.max(columns.length, 1);

  return (
    <div
      className={clsx(
        "overflow-x-auto rounded-2xl border border-border-subtle bg-surface",
        className,
      )}
    >
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-surface-subtle">
            {columns.map((col) => (
              <th
                key={col.key}
                className={clsx(
                  "px-4 py-3 text-[11.5px] font-semibold uppercase tracking-wider text-text-secondary whitespace-nowrap",
                  col.headerClassName,
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {/* Loading */}
          {isLoading &&
            Array.from({ length: 5 }).map((_, i) => (
              <tr key={`skel-${i}`} className="border-t border-border-subtle">
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3">
                    <div
                      className="h-3.5 rounded bg-surface-subtle animate-pulse"
                      style={{ width: `${60 + ((i * 7) % 35)}%` }}
                    />
                  </td>
                ))}
              </tr>
            ))}

          {/* Error */}
          {!isLoading && isError && (
            <tr>
              <td colSpan={colCount}>
                <EmptyState
                  variant="error"
                  title="Gagal memuat data"
                  description={
                    errorMessage ?? "Terjadi kesalahan saat memuat data."
                  }
                  action={
                    onRetry && (
                      <button
                        onClick={onRetry}
                        className="px-4 py-2 rounded-full bg-brand text-white text-[12px] font-semibold hover:bg-brand/90"
                      >
                        Coba Lagi
                      </button>
                    )
                  }
                />
              </td>
            </tr>
          )}

          {/* Empty */}
          {!isLoading && !isError && rows.length === 0 && (
            <tr>
              <td colSpan={colCount}>
                <EmptyState
                  title={emptyTitle}
                  description={emptyDescription}
                  action={emptyAction}
                />
              </td>
            </tr>
          )}

          {/* Data */}
          {!isLoading &&
            !isError &&
            rows.map((row) => (
              <tr
                key={rowKey(row)}
                className="border-t border-border-subtle hover:bg-surface-subtle/50 transition-colors"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={clsx(
                      "px-4 py-3 text-[13px] text-text-primary align-middle",
                      col.className,
                    )}
                  >
                    {col.render ? col.render(row) : (row[col.key] ?? "-")}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
