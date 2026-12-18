"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

/**
 * next/image that shows a soft shimmer in its frame, then fades the photo in once it has
 * loaded. Drop-in: same props. Priority images (above the fold) render straight away, so
 * the page's main photo is never held back by the fade.
 */
export function FadeImage({ alt, className = "", onLoad, priority, ...props }: ImageProps) {
  const [loaded, setLoaded] = useState(false);
  if (priority)
    return <Image draggable={false} {...props} alt={alt} priority className={className} onLoad={onLoad} />;
  return (
    <>
      {!loaded && <span aria-hidden="true" className="skeleton skeleton-soft absolute inset-0" />}
      <Image
        draggable={false}
        {...props}
        alt={alt}
        // A photo already in the browser cache can finish before React is listening.
        ref={(img) => {
          if (img?.complete && img.naturalWidth > 0) setLoaded(true);
        }}
        onLoad={(e) => {
          setLoaded(true);
          onLoad?.(e);
        }}
        onError={() => setLoaded(true)}
        className={`${className} transition-[opacity,scale] duration-700 ease-out-quart ${loaded ? "opacity-100" : "opacity-0"}`}
      />
    </>
  );
}
