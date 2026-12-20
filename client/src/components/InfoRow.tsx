interface InfoRowProps {
  label: string;
  value: string | null;
}

export function InfoRow({ label, value }: InfoRowProps) {
  return (
    <div className="d-flex justify-content-between align-items-baseline gap-3 py-2">
      <span className="text-body-secondary">{label}</span>
      {value ? (
        <span className="fw-medium text-end">{value}</span>
      ) : (
        <span className="text-body-secondary">neuvedeno</span>
      )}
    </div>
  );
}
