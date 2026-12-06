import Image from "next/image";

export function Monogram({ className }: { className?: string }) {
  return (
    <Image
      src="/media/rm-original.png"
      width={682}
      height={416}
      alt=""
      unoptimized
      className={className}
    />
  );
}

export function Brand() {
  return (
    <a className="brand" href="/#inicio" aria-label="Red Moon Software House, início">
      <Monogram className="brand-mark" />
      <span className="brand-type">RED MOON<small>SOFTWARE HOUSE</small></span>
    </a>
  );
}
