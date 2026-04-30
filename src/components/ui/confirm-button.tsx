"use client";

type ConfirmButtonProps = {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  message?: string;
};

export function ConfirmButton({
  children,
  className,
  style,
  message = "Are you sure you want to continue?",
}: ConfirmButtonProps) {
  return (
    <button
      type="submit"
      className={className}
      style={style}
      onClick={(e) => {
        if (!window.confirm(message)) {
          e.preventDefault();
        }
      }}
    >
      {children}
    </button>
  );
}