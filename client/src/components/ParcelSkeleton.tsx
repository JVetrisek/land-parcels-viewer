export function ParcelSkeleton() {
  return (
    <div className="placeholder-glow" aria-busy="true" aria-label="Načítám parcelu">
      <span className="placeholder col-6 display-6 mb-2 d-block" />
      <span className="placeholder col-4 me-2 rounded-pill" />
      <span className="placeholder col-4 rounded-pill" />
      <span className="placeholder col-12 rounded-3 mt-4 d-block" style={{ height: '5.5rem' }} />
      <span className="placeholder col-8 mt-4 d-block" />
      <span className="placeholder col-7 mt-3 d-block" />
      <span className="placeholder col-9 mt-3 d-block" />
    </div>
  );
}
