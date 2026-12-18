import { useState } from 'react';

export default function LogoImage({ className = 'h-9 w-auto' }: { className?: string }) {
  const [src, setSrc] = useState('/logo-header.png');
  return (
    <img
      src={src}
      alt="ФотоШкола — ВРОО «Мир искусства»"
      className={`${className} object-contain`}
      onError={() => {
        if (src === '/logo-header.png') setSrc('/logo-header.jpg');
        else if (src === '/logo-header.jpg') setSrc('/logo-fallback.svg');
      }}
    />
  );
}