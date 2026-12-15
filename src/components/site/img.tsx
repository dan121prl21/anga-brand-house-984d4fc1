import { useEffect, useState, type CSSProperties, type ImgHTMLAttributes } from "react";

const fillStyle: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };

/** Plain image; `fill` covers its positioned parent, `priority` is for the first image seen. */
export function Img({
  fill = false,
  priority = false,
  alt = "",
  ...rest
}: ImgHTMLAttributes<HTMLImageElement> & { fill?: boolean; priority?: boolean }) {
  return (
    <img
      {...rest}
      alt={alt}
      {...(fill ? { style: fillStyle } : {})}
      {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
      decoding="async"
    />
  );
}

/** The current year, filled in after load so server and browser render the same page. */
export function CurrentYear() {
  const [year, setYear] = useState<number | null>(null);
  useEffect(() => setYear(new Date().getFullYear()), []);
  return <>{year}</>;
}
