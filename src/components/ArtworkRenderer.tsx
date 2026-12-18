import { useEffect, useState } from 'react';
import type { MarketItem, MediaAsset } from '../types';
import { resolveMediaObjectUrl } from '../services/mediaService';

export function useResolvedMediaUrl(asset?: MediaAsset): string | null {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let objectUrlToRevoke: string | null = null;

    if (!asset) {
      setUrl(null);
      return;
    }

    resolveMediaObjectUrl(asset).then((resolved) => {
      if (!active) {
        if (resolved && resolved.startsWith('blob:')) {
          URL.revokeObjectURL(resolved);
        }
        return;
      }
      if (resolved && resolved.startsWith('blob:')) {
        objectUrlToRevoke = resolved;
      }
      setUrl(resolved);
    });

    return () => {
      active = false;
      if (objectUrlToRevoke) {
        URL.revokeObjectURL(objectUrlToRevoke);
      }
    };
  }, [asset?.id, asset?.provider, asset?.publicUrl, asset?.localIndexedDbKey]);

  return url;
}

interface ResolvedAssetImageProps {
  asset?: MediaAsset;
  alt: string;
  className?: string;
  fallback?: React.ReactNode;
}

export function ResolvedAssetImage({
  asset,
  alt,
  className = 'h-full w-full object-cover',
  fallback = null,
}: ResolvedAssetImageProps) {
  const url = useResolvedMediaUrl(asset);

  if (!url) {
    return <>{fallback}</>;
  }

  return (
    <img
      src={url}
      alt={asset?.caption || alt}
      referrerPolicy="no-referrer"
      className={className}
    />
  );
}

interface ItemArtworkProps {
  item: MarketItem;
  mediaAssets: MediaAsset[];
  className?: string;
}

export function ItemVisualFrame({ item, mediaAssets, className = 'h-48 w-full' }: ItemArtworkProps) {
  const itemAssets = mediaAssets.filter((a) => item.mediaAssetIds.includes(a.id));
  const primaryAsset =
    itemAssets.find((a) => a.isPrimary) ?? itemAssets[0];

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 ${className}`}
    >
      <ResolvedAssetImage
        asset={primaryAsset}
        alt={item.title}
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        fallback={<BespokeCraftSvg item={item} />}
      />
    </div>
  );
}

export function BespokeCraftSvg({ item }: { item: MarketItem }) {
  const variant = item.judaicaMeta?.artworkVariant;

  if (item.department === 'stam') {
    return (
      <svg
        viewBox="0 0 320 200"
        className="h-full w-full"
        role="img"
        aria-label={item.title}
      >
        <defs>
          <linearGradient id={`parch-${item.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fdf8ec" />
            <stop offset="100%" stopColor="#efe4c8" />
          </linearGradient>
        </defs>
        <rect width="320" height="200" fill="#0f172a" />
        <circle cx="265" cy="40" r="70" fill="#312e81" opacity="0.35" />
        <rect
          x="52"
          y="28"
          width="216"
          height="144"
          rx="10"
          fill={`url(#parch-${item.id})`}
          stroke="#d4af37"
          strokeOpacity="0.6"
          strokeWidth="1.5"
        />
        <line x1="72" y1="54" x2="248" y2="54" stroke="#94a3b8" strokeOpacity="0.35" />
        <line x1="72" y1="74" x2="248" y2="74" stroke="#1e293b" strokeWidth="2.2" strokeDasharray="18 6 28 5" />
        <line x1="72" y1="94" x2="242" y2="94" stroke="#1e293b" strokeWidth="2.2" strokeDasharray="24 5 16 6" />
        <line x1="72" y1="114" x2="246" y2="114" stroke="#1e293b" strokeWidth="2.2" strokeDasharray="14 6 30 5" />
        <line x1="72" y1="134" x2="220" y2="134" stroke="#1e293b" strokeWidth="2.2" strokeDasharray="22 6 14 5" />
        <circle cx="242" cy="144" r="14" fill="none" stroke="#b45309" strokeWidth="1.5" />
        <circle cx="242" cy="144" r="8" fill="#d97706" fillOpacity="0.25" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 320 200"
      className="h-full w-full"
      role="img"
      aria-label={item.title}
    >
      <rect width="320" height="200" fill="#0b1120" />
      <circle cx="160" cy="100" r="86" fill="#1e1b4b" opacity="0.55" />
      {(variant === 'torah_mantle' || variant === 'parochet' || variant === 'tallit_bag') && (
        <g>
          <path
            d="M110 38 L210 38 L224 166 L96 166 Z"
            fill={variant === 'parochet' ? '#4c1d95' : '#1e3a8a'}
            stroke="#fbbf24"
            strokeWidth="1.8"
          />
          <path
            d="M142 66 Q160 50 178 66 L174 84 L146 84 Z"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="2"
          />
          <rect x="136" y="96" width="48" height="36" rx="4" fill="none" stroke="#fcd34d" strokeWidth="1.5" />
          <line x1="160" y1="96" x2="160" y2="132" stroke="#fcd34d" strokeWidth="1.2" />
        </g>
      )}
      {(variant === 'torah_crown' || variant === 'kiddush_cup' || variant === 'havdalah_set') && (
        <g>
          <path
            d="M126 54 L194 54 L180 112 C176 126 144 126 140 112 Z"
            fill="#cbd5e1"
            stroke="#f8fafc"
            strokeWidth="1.5"
          />
          <rect x="155" y="116" width="10" height="30" fill="#94a3b8" />
          <ellipse cx="160" cy="150" rx="34" ry="8" fill="#cbd5e1" stroke="#fbbf24" strokeWidth="1.2" />
          <circle cx="160" cy="46" r="6" fill="#fbbf24" />
        </g>
      )}
      {(variant === 'megillah_silver' || variant === 'megillah_wood' || variant === 'mezuzah_stone' || variant === 'torah_tik') && (
        <g>
          <rect
            x="136"
            y="34"
            width="48"
            height="132"
            rx="12"
            fill={variant === 'megillah_wood' || variant === 'torah_tik' ? '#78350f' : variant === 'mezuzah_stone' ? '#d6d3d1' : '#cbd5e1'}
            stroke="#fbbf24"
            strokeWidth="1.8"
          />
          <line x1="136" y1="62" x2="184" y2="62" stroke="#fbbf24" strokeWidth="1.5" />
          <line x1="136" y1="138" x2="184" y2="138" stroke="#fbbf24" strokeWidth="1.5" />
          <circle cx="160" cy="100" r="10" fill="none" stroke="#92400e" strokeWidth="1.6" />
        </g>
      )}
      {variant === 'hanukkiah' && (
        <g stroke="#e2e8f0" strokeWidth="2.5" fill="none">
          <line x1="76" y1="74" x2="76" y2="140" />
          <line x1="98" y1="74" x2="98" y2="140" />
          <line x1="120" y1="74" x2="120" y2="140" />
          <line x1="142" y1="74" x2="142" y2="140" />
          <line x1="160" y1="56" x2="160" y2="162" stroke="#fbbf24" />
          <line x1="178" y1="74" x2="178" y2="140" />
          <line x1="200" y1="74" x2="200" y2="140" />
          <line x1="222" y1="74" x2="222" y2="140" />
          <line x1="244" y1="74" x2="244" y2="140" />
          <line x1="76" y1="140" x2="244" y2="140" />
          <ellipse cx="160" cy="164" rx="34" ry="7" fill="#cbd5e1" stroke="none" />
        </g>
      )}
      {(variant === 'seder_plate' || variant === 'etrog_box' || variant === 'siddur_cover' || variant === 'judaica_generic') && (
        <g>
          <circle cx="160" cy="100" r="62" fill="#f8fafc" stroke="#fbbf24" strokeWidth="2.2" />
          <circle cx="160" cy="100" r="44" fill="none" stroke="#312e81" strokeWidth="1.2" strokeDasharray="5 4" />
          <circle cx="160" cy="68" r="9" fill="#e2e8f0" stroke="#94a3b8" />
          <circle cx="188" cy="86" r="9" fill="#e2e8f0" stroke="#94a3b8" />
          <circle cx="188" cy="116" r="9" fill="#e2e8f0" stroke="#94a3b8" />
          <circle cx="160" cy="132" r="9" fill="#e2e8f0" stroke="#94a3b8" />
          <circle cx="132" cy="116" r="9" fill="#e2e8f0" stroke="#94a3b8" />
          <circle cx="132" cy="86" r="9" fill="#e2e8f0" stroke="#94a3b8" />
        </g>
      )}
    </svg>
  );
}
