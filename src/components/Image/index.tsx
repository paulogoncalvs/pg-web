import type { FunctionalComponent, HTMLAttributes, JSX } from "preact";

import { useEffect, useRef, useState } from "preact/hooks";

import { classNames } from "@/utils/classNames";

interface ImageProps extends HTMLAttributes<HTMLImageElement> {
  src: string;
  alt?: string;

  srcset?: string;
  sizes?: string;

  width?: number | string;
  height?: number | string;

  lazy?: boolean;

  blur?: boolean;
  class?: string;

  fetchpriority?: "high" | "low" | "auto";
}

export const Image: FunctionalComponent<ImageProps> = ({
  src,
  alt = "",

  srcset,
  sizes,

  width,
  height,

  lazy = true,

  blur = false,

  class: classes = "",
  fetchpriority = "auto",

  onLoad,
  ...props
}) => {
  const imgRef = useRef<HTMLImageElement>(null);

  const [isLoaded, setIsLoaded] = useState(false);

  /**
   * A cached image can finish loading before hydration attaches the load
   * listener, so check the DOM node as well. Reset the state when the source
   * changes so the new image gets the same loading treatment.
   */
  useEffect(() => {
    const img = imgRef.current;

    if (img) {
      setIsLoaded(img.complete && img.naturalWidth > 0);
    }
  }, [src, srcset, sizes]);

  return (
    <img
      ref={imgRef}
      {...(props as Omit<JSX.IntrinsicElements["img"], "role">)}
      alt={alt}
      width={width}
      height={height}
      src={src}
      srcset={srcset}
      sizes={sizes}
      loading={lazy ? "lazy" : "eager"}
      decoding="async"
      fetchpriority={fetchpriority}
      onLoad={(event) => {
        onLoad?.(event);
        setIsLoaded(true);
      }}
      class={classNames(
        "transition-opacity duration-500 ease-out motion-reduce:transition-none",
        !lazy && "animate-image-in",
        {
          "opacity-100": isLoaded,
          "opacity-60": !isLoaded && lazy,
          "blur-0 scale-100": blur && isLoaded,
          "scale-105 blur-xs": blur && !isLoaded,
        },
        classes,
      )}
    />
  );
};
