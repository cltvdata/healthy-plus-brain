import React, { useState, useMemo } from 'react';
import { ImageOff } from 'lucide-react';

/**
 * SafeImage — componente de imagen blindada (prompt §3).
 * Carga con fallback multicapa; si TODAS las fuentes fallan, renderiza
 * un placeholder elegante (NUNCA deja un contenedor rotro/broken).
 */

// Placeholder SVG inline (sin red, sin HTTP): gradiente oscuro con glifo.
const PLACEHOLDER_DATA_URI = (() => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 480 320">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0B0E14"/>
      <stop offset="100%" stop-color="#05070B"/>
    </linearGradient>
  </defs>
  <rect width="480" height="320" fill="url(#g)"/>
  <circle cx="240" cy="138" r="46" fill="none" stroke="#00E5FF" stroke-width="2" opacity="0.55"/>
  <path d="M240 112 C 214 112 202 130 202 146 C 202 168 222 178 240 178 C 258 178 278 168 278 146 C 278 130 266 112 240 112 Z" fill="none" stroke="#00FF66" stroke-width="2" opacity="0.5"/>
  <text x="240" y="236" text-anchor="medium" fill="#6B7280" font-family="ui-sans-serif,system-ui" font-size="14" font-weight="700" letter-spacing="3">HEALTHY + BRAIN</text>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
})();

export interface SafeImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src?: string | null;
  /** Fuentes alternativas provadas en orden (despues de `src`). */
  fallbackSrc?: string[];
  /** Placeholder final (por defecto glifo interno de la marca). */
  placeholderSrc?: string;
  /** Mantiene el alt visible mientras no hay imagen valida. */
  hideOnError?: boolean;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  fallbackSrc = [],
  placeholderSrc = PLACEHOLDER_DATA_URI,
  className,
  alt = '',
  hideOnError = false,
  ...rest
}) => {
  const chain = useMemo(() => {
    const list: string[] = [];
    if (src) list.push(src);
    fallbackSrc.forEach((s) => s && !list.includes(s) && list.push(s));
    list.push(placeholderSrc);
    return list;
  }, [src, fallbackSrc, placeholderSrc]);

  const [index, setIndex] = useState(0);

  // Resetea la cadena si cambia la fuente principal (p.ej. cambio de track).
  const mainKey = src || '';
  const [lastKey, setLastKey] = useState(mainKey);
  if (lastKey !== mainKey) {
    setLastKey(mainKey);
    setIndex(0);
  }

  const failed = index >= chain.length - 1;

  if (failed && hideOnError) {
    return (
      <span className={`inline-flex ${className ?? ''}`} aria-hidden="true">
        <ImageOff className="w-6 h-6 text-gray-600" />
      </span>
    );
  }

  return (
    <img
      src={chain[index]}
      alt={alt}
      loading={rest.loading ?? 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => {
        // Avanza silenciosamente por la cadena; el ultimo es un data-URI
        // que NUNCA falla, asi que el contenedor jamas queda roto.
        setIndex((i) => (i + 1 < chain.length ? i + 1 : i));
      }}
      className={className}
      {...rest}
    />
  );
};

export default SafeImage;
