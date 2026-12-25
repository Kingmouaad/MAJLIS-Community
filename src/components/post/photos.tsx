import Image from "next/image";
import type { Photo } from "@/lib/types";

export function PhotoTile({ photo, className, eager = false }: { photo: Photo; className: string; eager?: boolean }) {
  const { src, alt, width, height } = photo;
  return (
    <div className={`relative overflow-hidden bg-surface ${className}`}>
      {/* unoptimized: the file is already resized, and Next's optimizer has no session cookie to fetch it with. */}
      <Image unoptimized src={src} alt={alt || "Photo"} width={width} height={height} loading={eager ? "eager" : "lazy"} className="size-full object-cover" />
    </div>
  );
}

/** `eager` is for photos that are on the screen from the start. */
export function Photos({ photos, eager }: { photos: Photo[]; eager?: boolean }) {
  if (photos.length === 0) return null;
  if (photos.length === 1) {
    const [photo] = photos;
    return (
      <div className="mt-3" style={{ aspectRatio: Math.max(photo.width / photo.height, 0.8) }}>
        <PhotoTile photo={photo} eager={eager} className="size-full" />
      </div>
    );
  }
  return (
    <div className="mt-3 grid grid-cols-2 gap-[3px]">
      {photos.map((photo, i) => (
        // With three, the first one takes the whole row, so no cell stays empty.
        <PhotoTile key={photo.src} photo={photo} eager={eager} className={`aspect-16/11 ${photos.length === 3 && i === 0 ? "col-span-2" : ""}`} />
      ))}
    </div>
  );
}
