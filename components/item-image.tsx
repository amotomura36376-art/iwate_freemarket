import Image from "next/image";
import { ImageOff } from "lucide-react";
import { isSupabaseImage } from "@/lib/format";

export function ItemImage({
  src,
  alt,
  sizes,
  priority = false,
}: {
  src: string | null;
  alt: string;
  sizes: string;
  priority?: boolean;
}) {
  if (!src) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-sand text-sold">
        <ImageOff aria-hidden className="h-8 w-8" />
        <span className="sr-only">画像なし</span>
      </div>
    );
  }

  if (isSupabaseImage(src)) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        className="object-cover"
      />
    );
  }

  return (
    // External URLs outside the configured Storage host stay unoptimized.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className="h-full w-full object-cover" />
  );
}
