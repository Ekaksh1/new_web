import { Link } from "react-router-dom";
import { ArrowLeft, WifiOff } from "lucide-react";

export default function NotFound() {
  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-background text-foreground">
      {/* Background elements to match the theme */}
      <div className="pointer-events-none absolute inset-0">
        <div 
          className="absolute inset-0 opacity-[0.4]"
          style={{
            background: "radial-gradient(circle at center, hsl(var(--gold) / 0.05), transparent 70%), linear-gradient(180deg, hsl(var(--obsidian-deep)), hsl(var(--obsidian)))"
          }}
        />
        <div className="absolute inset-0 fog-overlay" />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center px-6">
        <div className="mb-8 flex flex-col items-center gap-4">
          <div className="relative">
            <WifiOff className="h-12 w-12 text-gold/40" strokeWidth={1} />
            <div className="absolute inset-0 border border-gold/20 animate-ping rounded-full" />
          </div>
          <div className="h-px w-24 bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
        </div>

        <h1 className="font-display font-light text-7xl md:text-9xl text-foreground mb-4">
          404
        </h1>
        
        <div className="flex flex-col gap-6 max-w-sm">
          <h2 className="font-display text-xl tracking-wider-3 text-gold uppercase">
            Connection Terminated
          </h2>
          <p className="font-sans text-muted-foreground leading-relaxed">
            The neural link to this sector has been severed. The requested node does not exist in the current organism.
          </p>

          <Link 
            to="/" 
            className="btn-palladia mt-6 inline-flex items-center justify-center gap-3"
          >
            <span className="corner tl" />
            <span className="corner br" />
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            Return to Core
          </Link>
        </div>

        <div className="mt-20 text-[10px] tracking-wider-4 text-muted-foreground/30 uppercase">
          Sector Unknown · Verification Failed
        </div>
      </div>
    </div>
  );
}
