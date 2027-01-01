/** Desktop-only photo sequence. The listing gallery stays the photo viewer. Phones never import this module. */
export default function VehicleDesktopFx({
  photos,
}: {
  photos: string[];
  currentPhoto: number;
  onIndex: (index: number) => void;
}) {
  return (
    <div className="fx-seq" data-effect="sequence" data-photos={photos.join("|")} aria-hidden="true">
      <div className="fx-seq-pin" />
    </div>
  );
}
