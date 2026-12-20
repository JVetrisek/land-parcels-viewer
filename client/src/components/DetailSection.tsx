import type { ReactNode } from 'react';

interface DetailSectionProps {
  icon: string;
  title: string;
  children: ReactNode;
}

export function DetailSection({ icon, title, children }: DetailSectionProps) {
  return (
    <section className="mb-3">
      <h3 className="small text-uppercase text-body-secondary fw-semibold mb-2">
        <i className={`bi bi-${icon} me-2`} aria-hidden="true" />
        {title}
      </h3>
      <div className="info-rows rounded-3 border bg-body-tertiary px-3">{children}</div>
    </section>
  );
}
