import Image from "next/image";
import type { Photo } from "@/lib/types";

export function PhotoTile({ photo, className }: { photo: Photo; className: string }) {
  const { src, alt, width, height } = photo;
  return (
    <div className={`relative overflow-hidden bg-surface ${className}`}>
      {/* unoptimized: the file is already resized, and Next's optimizer has no session cookie to fetch it with. */}
      <Image unoptimized src={src} alt={alt || "Photo"} width={width} height={height} className="size-full object-cover" />
      {alt && (
        <span aria-hidden className="absolute bottom-2 left-2 max-w-[calc(100%-16px)] truncate bg-bg px-2 py-0.5 font-mono text-[11px] text-muted">
          {alt}
        </span>
      )}
    </div>
  );
}

export function Photos({ photos }: { photos: Photo[] }) {
  if (photos.length === 0) return null;
  if (photos.length === 1) {
    const [photo] = photos;
    return (
      <div className="mt-3" style={{ aspectRatio: Math.max(photo.width / photo.height, 0.8) }}>
        <PhotoTile photo={photo} className="size-full" />
      </div>
    );
  }
  return (
    <div className="mt-3 grid grid-cols-2 gap-[3px]">
      {photos.map((photo) => (
        <PhotoTile key={photo.src} photo={photo} className="aspect-16/11" />
      ))}
    </div>
  );
}
