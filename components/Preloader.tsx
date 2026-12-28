/** shown only while <html data-preload> is set by the script in app/layout.tsx */
export default function Preloader() {
  return (
    <div className="preloader" aria-hidden>
      <p className="display text-[clamp(3rem,14vw,7rem)]">ATOMZ</p>
      <span><i /></span>
    </div>
  );
}
