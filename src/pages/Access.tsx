import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ShieldCheck, Fingerprint, KeyRound } from "lucide-react";
import { PalladiaFooter } from "@/components/PalladiaFooter";

export default function Access() {
  const [step, setStep] = useState<"credentials" | "verify">("credentials");

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-background text-foreground">
      {/* Ambient backdrop */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 opacity-[0.6]"
          style={{
            background:
              "radial-gradient(ellipse at 20% 10%, hsl(var(--gold) / 0.08), transparent 55%), radial-gradient(ellipse at 80% 90%, hsl(var(--gold-deep) / 0.06), transparent 60%), linear-gradient(180deg, hsl(var(--obsidian-deep)), hsl(var(--obsidian)))",
          }}
        />
        <div className="absolute inset-0 fog-overlay" />
        {/* Grid */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(hsl(var(--gold) / 0.4) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--gold) / 0.4) 1px, transparent 1px)",
            backgroundSize: "80px 80px",
            maskImage:
              "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          }}
        />
        {/* Vignette */}
        <div
          className="absolute inset-0"
          style={{ boxShadow: "inset 0 0 240px 40px hsl(220 24% 3% / 0.95)" }}
        />
      </div>

      {/* Header */}
      <header className="relative z-10 px-8 py-6 flex items-center justify-between font-display">
        <Link to="/" className="flex items-center gap-3 group">
          <ArrowLeft className="h-3 w-3 text-muted-foreground group-hover:text-gold transition-colors" strokeWidth={1.5} />
          <div className="h-6 w-6 border border-gold/60 rotate-45 relative">
            <div className="absolute inset-1 bg-gold/30" />
          </div>
          <span className="text-sm tracking-wider-3 text-foreground/90">PALLADIA</span>
        </Link>
        <div className="text-[10px] tracking-wider-2 text-muted-foreground hidden md:flex items-center gap-3">
          <span className="text-gold">●</span>
          <span>SECURE CHANNEL · TLS 1.3</span>
        </div>
      </header>

      {/* Main — Centered Portal Layout */}
      <main className="relative z-10 px-6 flex flex-col items-center justify-center pt-12 pb-32">
        <div className="w-full max-w-4xl flex flex-col gap-12 items-center">
          
          {/* Top narrative header */}
          <div className="flex flex-col items-center text-center gap-6 max-w-2xl">
            <div className="flex items-center gap-3 text-gold">
              <ShieldCheck className="h-4 w-4" strokeWidth={1.2} />
              <span className="font-display text-[11px] tracking-wider-4 uppercase">
                VIII / Trust Dashboard Access
              </span>
              <div className="h-px w-12 bg-gold/30 animate-drift" />
            </div>

            <h1 className="font-display font-light text-6xl md:text-8xl leading-[0.9] tracking-tight text-foreground">
              Step inside the <span className="font-serif-accent italic text-gold">organism</span>.
            </h1>

            <p className="font-sans text-lg text-muted-foreground/80 leading-relaxed max-w-lg">
              Analyst credentials required. Every alert carries its math. Every action waits for your authority.
            </p>
          </div>

          {/* Centered credential panel */}
          <div className="relative w-full max-w-xl">
            {/* Outer frame ornaments */}
            <div className="absolute -inset-6 pointer-events-none opacity-60">
              <span className="absolute top-0 left-0 w-16 h-px bg-gold/60" />
              <span className="absolute top-0 left-0 w-px h-16 bg-gold/60" />
              <span className="absolute bottom-0 right-0 w-16 h-px bg-gold/60" />
              <span className="absolute bottom-0 right-0 w-px h-16 bg-gold/60" />
            </div>

            <div className="glass-panel p-10 md:p-14 relative overflow-hidden">
              {/* Background scanning effect */}
              <div className="absolute inset-0 bg-gradient-to-b from-gold/5 to-transparent h-1/2 animate-shimmer opacity-20 pointer-events-none" style={{ backgroundSize: '100% 400%' }} />
              
              <div className="flex items-center justify-between mb-10 relative z-10">
                <div className="text-[11px] tracking-wider-4 text-gold font-display uppercase">
                  Terminal Authorization
                </div>
                <div className="text-[9px] tracking-wider-2 text-muted-foreground uppercase opacity-60">
                  Secure Node · SOC-2
                </div>
              </div>

              {/* Stepper */}
              <div className="flex items-center gap-3 mb-10 text-[10px] tracking-wider-3 relative z-10">
                <div className={`flex items-center gap-2 transition-colors duration-500 ${step === "credentials" ? "text-gold" : "text-muted-foreground/40"}`}>
                  <span className="h-5 w-5 border border-current grid place-items-center rounded-sm">01</span>
                  <span>IDENTITY</span>
                </div>
                <span className="h-px flex-1 bg-white/10" />
                <div className={`flex items-center gap-2 transition-colors duration-500 ${step === "verify" ? "text-gold" : "text-muted-foreground/40"}`}>
                  <span className="h-5 w-5 border border-current grid place-items-center rounded-sm">02</span>
                  <span>VERIFICATION</span>
                </div>
              </div>

              {step === "credentials" ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setStep("verify");
                  }}
                  className="flex flex-col gap-8 relative z-10"
                >
                  <div className="space-y-3">
                    <label className="text-[11px] tracking-wider-3 text-muted-foreground/60 flex items-center gap-3 uppercase">
                      <Fingerprint className="h-4 w-4 text-gold/60" strokeWidth={1.5} />
                      Analyst ID
                    </label>
                    <input
                      type="email"
                      placeholder="identity@palladia.defense"
                      className="w-full bg-graphite/30 border border-gold/10 px-4 py-3 text-base focus:outline-none focus:border-gold/40 focus:bg-graphite/50 transition-all placeholder:text-muted-foreground/30 font-sans font-light"
                      required
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="text-[11px] tracking-wider-3 text-muted-foreground/60 flex items-center gap-3 uppercase">
                      <KeyRound className="h-4 w-4 text-gold/60" strokeWidth={1.5} />
                      Access Vector
                    </label>
                    <input
                      type="password"
                      placeholder="••••••••••••"
                      className="w-full bg-graphite/30 border border-gold/10 px-4 py-3 text-base focus:outline-none focus:border-gold/40 focus:bg-graphite/50 transition-all placeholder:text-muted-foreground/30 font-sans font-light"
                      required
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] tracking-wider-3 text-muted-foreground/60 mt-2">
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input type="checkbox" className="accent-gold h-3 w-3" />
                      <span className="group-hover:text-gold transition-colors">Remember Token</span>
                    </label>
                    <a href="#" className="hover:text-gold transition-colors underline decoration-gold/20 underline-offset-4">
                      Lost Key?
                    </a>
                  </div>

                  <button type="submit" className="btn-palladia w-full justify-center py-4 text-sm mt-4">
                    <span className="corner tl" />
                    <span className="corner br" />
                    Initialize Link
                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </form>
              ) : (
                <div className="flex flex-col gap-8 relative z-10">
                  <div className="space-y-5">
                    <label className="text-[11px] tracking-wider-4 text-gold/80 block uppercase text-center">
                      Six-Digit Temporal Key
                    </label>
                    <div className="flex gap-3 justify-center">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <input
                          key={i}
                          type="text"
                          maxLength={1}
                          className="w-12 md:w-14 aspect-square bg-graphite/60 border border-gold/15 text-center font-display text-2xl focus:outline-none focus:border-gold/50 focus:bg-gold/5 transition-all text-gold shadow-gold/5 shadow-lg"
                        />
                      ))}
                    </div>
                  </div>

                  <div className="p-4 bg-gold/5 border border-gold/10 text-center">
                    <p className="text-[11px] tracking-wider-2 text-gold/70 leading-relaxed uppercase">
                      Temporal key dispatched to your neural authenticator. 
                      <br />Valid for <span className="text-gold font-bold">114s</span>.
                    </p>
                  </div>

                  <div className="flex gap-4">
                    <button
                      onClick={() => setStep("credentials")}
                      className="btn-palladia flex-1 justify-center py-4"
                    >
                      <span className="corner tl" />
                      <span className="corner br" />
                      Abort
                    </button>
                    <button className="btn-palladia flex-1 justify-center py-4">
                      <span className="corner tl" />
                      <span className="corner br" />
                      Authorize
                      <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              )}

              <div className="mt-12 pt-6 border-t border-white/5 flex items-center justify-between text-[10px] tracking-wider-4 text-muted-foreground/40 uppercase relative z-10">
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 bg-green-500/60 rounded-full animate-pulse" />
                  <span>Encrypted Channel</span>
                </div>
                <span>NODE_ID: PALLADIA_7-SOC</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Cinematic footer */}
      <PalladiaFooter />
    </div>
  );
}
