import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { SEARCH_MIN_LENGTH, SEARCH_WIDTH_PX } from '../constants';
import { useSearch } from '../hooks/useSearch';
import { LAND_TYPES } from '../landTypes';
import type { Bounds, SearchItem } from '../types';
import { toSearchItems } from '../utils/searchItems';
import { IconButton } from './IconButton';
import { LandTypeFilter } from './LandTypeFilter';
import { optionId, SearchResults } from './SearchResults';

interface SearchBoxProps {
  visibleLandTypes: string[];
  onLandTypesChange: (visible: string[]) => void;
  onPickParcel: (id: number) => void;
  onPickArea: (bounds: Bounds) => void;
}

const LISTBOX_ID = 'search-results';

export function SearchBox({
  visibleLandTypes,
  onLandTypesChange,
  onPickParcel,
  onPickArea,
}: SearchBoxProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const search = useSearch(query);
  const items = useMemo(() => toSearchItems(search.data), [search.data]);

  const showResults = open && !filterOpen && query.trim().length >= SEARCH_MIN_LENGTH;
  const filterActive = visibleLandTypes.length !== LAND_TYPES.length;

  useEffect(() => {
    setActiveIndex(0);
  }, [items]);

  useEffect(() => {
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const typing = target.matches('input, textarea, select, [contenteditable="true"]');

      if (event.key === '/' && !typing) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const reset = () => {
    setQuery('');
    setOpen(false);
    inputRef.current?.blur();
  };

  const pick = (item: SearchItem) => {
    reset();
    if (item.kind === 'area') {
      onPickArea(item.area.bbox);
    } else {
      onPickParcel(item.parcel.id);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape' && showResults) {
      event.stopPropagation();
      setOpen(false);
    } else if (event.key === 'ArrowDown' && items.length > 0) {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => (index + 1) % items.length);
    } else if (event.key === 'ArrowUp' && items.length > 0) {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + items.length) % items.length);
    } else if (event.key === 'Enter' && showResults && items[activeIndex]) {
      pick(items[activeIndex]);
    }
  };

  return (
    <div
      className="position-absolute top-0 start-0 m-3 z-3"
      style={{ width: SEARCH_WIDTH_PX, maxWidth: 'calc(100% - 2rem)' }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
          setFilterOpen(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && filterOpen) {
          event.stopPropagation();
          setFilterOpen(false);
        }
      }}
    >
      <div className="search-bubble d-flex align-items-center gap-2 ps-3 pe-2">
        <i className="bi bi-search text-body-secondary" aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label="Hledání parcel a katastrálních území"
          aria-expanded={showResults}
          aria-controls={LISTBOX_ID}
          aria-activedescendant={showResults && items.length > 0 ? optionId(LISTBOX_ID, activeIndex) : undefined}
          autoComplete="off"
          className="search-input form-control border-0 bg-transparent px-0 py-3"
          placeholder="Parcely okresu Jičín"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            setOpen(true);
            setFilterOpen(false);
          }}
          onKeyDown={handleKeyDown}
        />
        {query && (
          <IconButton
            icon="x-lg"
            label="Smazat hledání"
            className="btn btn-sm btn-light rounded-circle"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
          />
        )}
        <button
          type="button"
          className={`btn btn-sm rounded-circle ${filterActive ? 'btn-primary' : 'btn-light'}`}
          aria-label="Filtrovat druhy pozemků"
          title={filterActive ? 'Filtr druhů pozemků je zapnutý' : 'Filtrovat druhy pozemků'}
          aria-pressed={filterActive}
          aria-expanded={filterOpen}
          onClick={() => {
            setFilterOpen((current) => !current);
            setOpen(false);
          }}
        >
          <i className={`bi ${filterActive ? 'bi-funnel-fill' : 'bi-funnel'}`} aria-hidden="true" />
        </button>
      </div>
      {filterOpen && <LandTypeFilter visible={visibleLandTypes} onChange={onLandTypesChange} />}
      {showResults && (
        <SearchResults
          id={LISTBOX_ID}
          state={search}
          items={items}
          query={query}
          activeIndex={activeIndex}
          onHover={setActiveIndex}
          onPick={pick}
        />
      )}
    </div>
  );
}
