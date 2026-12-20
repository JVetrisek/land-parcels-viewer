import { useEffect, useState } from 'react';
import { COPY_CONFIRM_MS } from '../constants';
import { cadastreParcelUrl } from '../utils/links';

interface ParcelActionsProps {
  parcelId: number;
}

export function ParcelActions({ parcelId }: ParcelActionsProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }

    const timer = setTimeout(() => setCopied(false), COPY_CONFIRM_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
  };

  return (
    <div className="d-grid gap-2">
      <a
        className="btn btn-primary"
        href={cadastreParcelUrl(parcelId)}
        target="_blank"
        rel="noopener noreferrer"
      >
        <i className="bi bi-box-arrow-up-right me-2" aria-hidden="true" />
        Otevřít v Nahlížení do KN
      </a>
      <button type="button" className="btn btn-outline-secondary" onClick={copyLink}>
        <i className={`bi ${copied ? 'bi-check-lg' : 'bi-link-45deg'} me-2`} aria-hidden="true" />
        {copied ? 'Odkaz zkopírován' : 'Kopírovat odkaz'}
      </button>
    </div>
  );
}
