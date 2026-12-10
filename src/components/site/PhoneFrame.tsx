export default function PhoneFrame({ src, className = "", children }: { src?: string; className?: string; children?: React.ReactNode }) {
  return (
    <div className={`relative mx-auto aspect-[9/19] w-[300px] rounded-[44px] bg-ink p-3 shadow-2xl ${className}`}>
      <div className="absolute left-1/2 top-4 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-ink" />
      <div className="relative h-full w-full overflow-hidden rounded-[34px] bg-white">
        {src ? <iframe src={src} title="Invitation preview" className="h-full w-full border-0" /> : children}
      </div>
    </div>
  );
}
