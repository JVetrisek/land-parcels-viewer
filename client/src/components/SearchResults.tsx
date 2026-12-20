import type { ApiState } from '../hooks/useApi';
import type { SearchData, SearchItem } from '../types';
import { formatArea } from '../utils/format';
import { HighlightedText } from './HighlightedText';

interface SearchResultsProps {
  id: string;
  state: ApiState<SearchData>;
  items: SearchItem[];
  query: string;
  activeIndex: number;
  onHover: (index: number) => void;
  onPick: (item: SearchItem) => void;
}

export function optionId(id: string, index: number): string {
  return `${id}-option-${index}`;
}

export function SearchResults({
  id,
  state,
  items,
  query,
  activeIndex,
  onHover,
  onPick,
}: SearchResultsProps) {
  const { loading, error, data } = state;
  const empty = data !== null && items.length === 0;

  return (
    <div
      className="surface mt-2 overflow-auto"
      style={{ maxHeight: '60vh' }}
      onMouseDown={(event) => event.preventDefault()}
    >
      {loading && <div className="px-3 py-2 text-body-secondary">Hledám…</div>}
      {error && <div className="px-3 py-2 text-danger">Hledání se nepodařilo.</div>}
      {empty && <div className="px-3 py-2 text-body-secondary">Nic nenalezeno.</div>}

      {items.length > 0 && (
        <ul id={id} role="listbox" aria-label="Výsledky hledání" className="list-unstyled mb-0 py-1">
          {items.map((item, index) => (
            <li
              key={item.key}
              id={optionId(id, index)}
              role="option"
              aria-selected={index === activeIndex}
              className={`d-flex align-items-center gap-3 px-3 py-2 ${index === activeIndex ? 'bg-primary-subtle' : ''}`}
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => onHover(index)}
              onClick={() => onPick(item)}
            >
              {item.kind === 'area' ? (
                <>
                  <i className="bi bi-map fs-5 text-primary" aria-hidden="true" />
                  <div className="flex-grow-1 text-truncate">
                    <div className="fw-medium text-truncate">
                      <HighlightedText text={item.area.name} query={query} />
                    </div>
                    <div className="small text-body-secondary">Katastrální území</div>
                  </div>
                </>
              ) : (
                <>
                  <i
                    className={`bi ${item.parcel.isBuilding ? 'bi-building' : 'bi-pentagon'} fs-5 text-primary`}
                    aria-hidden="true"
                  />
                  <div className="flex-grow-1 text-truncate">
                    <div className="fw-medium tabular-nums text-truncate">
                      <HighlightedText text={item.parcel.label} query={query} />
                    </div>
                    <div className="small text-body-secondary text-truncate">
                      k. ú. <HighlightedText text={item.parcel.cadastralArea.name} query={query} />
                      <span className="tabular-nums"> · {formatArea(item.parcel.areaM2)}</span>
                    </div>
                  </div>
                  <span
                    className={`badge rounded-pill ${item.parcel.isBuilding ? 'text-bg-secondary' : 'text-bg-light border'}`}
                  >
                    {item.parcel.isBuilding ? 'stavební' : 'pozemková'}
                  </span>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
