export default function PageHeader(props) {
  const { title, description, actions } = props;

  return (
    <>
      {title && <title>{`${title} - MyWarehouse`}</title>}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-[26px] sm:text-[28px] font-semibold tracking-tight text-text-primary">
            {title}
          </h1>
          {description && (
            <p className="text-[13px] text-text-secondary mt-1">
              {description}
            </p>
          )}
        </div>
        {actions && (
          <div className="flex items-center gap-2 shrink-0">{actions}</div>
        )}
      </div>
    </>
  );
}
