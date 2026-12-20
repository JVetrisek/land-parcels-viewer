interface IconButtonProps {
  icon: string;
  label: string;
  onClick: () => void;
  className?: string;
}

export function IconButton({ icon, label, onClick, className = 'btn btn-light' }: IconButtonProps) {
  return (
    <button type="button" className={className} aria-label={label} title={label} onClick={onClick}>
      <i className={`bi bi-${icon}`} aria-hidden="true" />
    </button>
  );
}
