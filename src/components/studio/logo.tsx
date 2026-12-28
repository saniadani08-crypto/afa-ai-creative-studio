import logo from "@/assets/afa-tech-logo.png.asset.json";

export function Logo({ className = "h-8 w-8" }: { className?: string }) {
  return <img src={logo.url} alt="AFA Tech" className={`${className} object-contain`} />;
}

// The brand name is the same in every language and reads left to right, Arabic included.
export function Wordmark() {
  return <span dir="ltr" className="whitespace-nowrap font-brand text-xl font-bold tracking-tight">AFA <span className="text-brand">Tech</span></span>;
}
