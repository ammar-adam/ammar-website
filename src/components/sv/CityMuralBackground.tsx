import "./city-mural.css";

export function CityMuralBackground({ className = "" }: { className?: string }) {
  return <div className={`city-mural-background ${className}`} aria-hidden="true" data-ready="true" data-motion="still" />;
}
