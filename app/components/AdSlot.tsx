// Reserved space for a Google AdSense unit. The fixed min-height stops the
// page from jumping when the ad loads. Once AdSense is approved, put the
// <ins class="adsbygoogle"> code inside this box.
export default function AdSlot({
  name,
  height = 250,
}: {
  name: string;
  height?: number;
}) {
  return (
    <aside
      className="ad-slot"
      data-ad-slot={name}
      style={{ minHeight: height }}
      aria-label="Advertisement"
    >
      <span>Advertisement</span>
    </aside>
  );
}
