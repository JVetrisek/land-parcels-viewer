import { useState } from 'react';
import { LAND_TYPES } from '../landTypes';
import { IconButton } from './IconButton';

export function Legend() {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <IconButton
        icon="layers"
        label="Zobrazit legendu"
        className="surface btn btn-light rounded-circle position-absolute bottom-0 start-0 mb-5 ms-3 z-1"
        onClick={() => setOpen(true)}
      />
    );
  }

  return (
    <section
      className="surface position-absolute bottom-0 start-0 mb-5 ms-3 z-1 small user-select-none"
      aria-label="Legenda"
    >
      <div className="d-flex justify-content-between align-items-center gap-4 px-3 pt-2">
        <h2 className="h6 mb-0">Druh pozemku</h2>
        <button
          type="button"
          className="btn-close"
          aria-label="Zavřít legendu"
          onClick={() => setOpen(false)}
        />
      </div>
      <ul className="list-unstyled mb-0 px-3 py-2">
        {LAND_TYPES.map((type) => (
          <li key={type.code} className="d-flex align-items-center gap-2 py-1">
            <span className="swatch" style={{ backgroundColor: type.color }} />
            {type.name}
          </li>
        ))}
      </ul>
    </section>
  );
}
