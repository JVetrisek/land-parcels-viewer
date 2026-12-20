import { ALL_LAND_TYPE_CODES, LAND_TYPES } from '../landTypes';

interface LandTypeFilterProps {
  visible: string[];
  onChange: (visible: string[]) => void;
}

export function LandTypeFilter({ visible, onChange }: LandTypeFilterProps) {
  const allVisible = visible.length === LAND_TYPES.length;

  const toggle = (code: string) =>
    onChange(visible.includes(code) ? visible.filter((item) => item !== code) : [...visible, code]);

  return (
    <div className="surface mt-2 p-3" tabIndex={-1}>
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h2 className="h6 mb-0">Zobrazit druhy pozemků</h2>
        <button
          type="button"
          className="btn btn-outline-primary btn-sm py-0"
          disabled={allVisible}
          onClick={() => onChange(ALL_LAND_TYPE_CODES)}
        >
          Zobrazit vše
        </button>
      </div>
      <ul className="list-unstyled mb-0">
        {LAND_TYPES.map((type) => (
          <li key={type.code} className="d-flex align-items-center gap-2 py-1">
            <input
              id={`land-type-${type.code}`}
              type="checkbox"
              className="form-check-input mt-0"
              checked={visible.includes(type.code)}
              onChange={() => toggle(type.code)}
            />
            <label
              htmlFor={`land-type-${type.code}`}
              className="d-flex align-items-center gap-2 flex-grow-1"
            >
              <span className="swatch" style={{ backgroundColor: type.color }} />
              {type.name}
            </label>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm py-0"
              aria-label={`Zobrazit pouze ${type.name}`}
              onClick={() => onChange([type.code])}
            >
              pouze
            </button>
          </li>
        ))}
      </ul>
      {visible.length === 0 && (
        <div className="small text-body-secondary mt-2">Žádný druh pozemku není zobrazen.</div>
      )}
    </div>
  );
}
