import clsx from "clsx";

export default function Card(props) {
  const { className = "", children, ...rest } = props;

  return (
    <div
      className={clsx(
        "bg-surface rounded-[20px] border border-border-subtle p-6",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
