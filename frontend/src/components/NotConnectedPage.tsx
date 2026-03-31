import { useConnection } from "@evefrontier/dapp-kit";

export default function NotConnectedPage() {
  const { isConnected, handleConnect } = useConnection();

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050505]/40 backdrop-blur-md p-6 font-body selection:bg-red-500/30 selection:text-red-500">
      {/* Background elements (pulse) */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] opacity-20 blur-[120px] bg-red-600/20 rounded-full animate-pulse z-0 pointer-events-none"></div>

      <div className="max-w-xl w-full relative z-10">
        {/* Glassmorphism Container */}
        <div className="bg-[#0E0E0E]/90 backdrop-blur-xl border border-red-900/20 p-8 md:p-12 relative overflow-hidden shadow-[inset_1px_1px_0_0_rgba(255,42,42,0.1)]">
          {/* Decorative Corners */}
          <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-red-600"></div>
          <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-red-600"></div>
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-red-600"></div>
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-red-600"></div>
          
          <div className="space-y-8">
            {/* Status Header */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-red-600 font-bold tracking-widest text-xs">
                <span className="w-2 h-2 bg-red-600 animate-ping rounded-full"></span>
                <span className="font-mono uppercase">SYSTEM_ALERT :: BREACH_INTERRUPTED</span>
              </div>
              <h1 className="font-headline text-2xl md:text-3xl text-white font-black leading-tight tracking-tight uppercase">
                UNAUTHORIZED ENTITY DETECTED
              </h1>
            </div>

            {/* Message Section */}
            <div className="font-mono text-sm space-y-4 opacity-80 border-l border-red-900/50 pl-6 py-2 text-zinc-400">
              <p className="leading-relaxed">
                <span className="text-red-500 font-bold">[LOG_00.1]:</span> NO ON-CHAIN SIGNATURE FOUND IN LOCAL CACHE.
              </p>
              <p className="leading-relaxed">
                <span className="text-red-500 font-bold">[LOG_00.2]:</span> THE GATE REMAINS DORMANT. ACCESS TO VOID-PROTOCOLS REQUIRES CRYPTOGRAPHIC VALIDATION VIA SUI NETWORK.
              </p>
              <p className="leading-relaxed text-[10px] text-zinc-600 italic mt-6">
                TIMESTAMP: // 0x55_F4_A2_99
              </p>
            </div>

            {/* Primary Action */}
            <div className="pt-6">
              <button 
                onClick={() => !isConnected && handleConnect()}
                className="group relative w-full bg-red-600 text-black font-black py-5 px-6 flex items-center justify-center space-x-4 transition-all hover:translate-y-px active:opacity-80 cursor-pointer shadow-[0_0_20px_rgba(220,38,38,0.2)]"
              >
                <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity"></div>
                <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
                <span className="font-headline tracking-widest text-sm md:text-md">
                  {isConnected ? '[ CONNECTION ACTIVE ]' : '[ INITIATE HANDSHAKE ]'}
                </span>
              </button>
              <div className="mt-4 flex justify-between text-[10px] font-bold tracking-widest text-red-900/60 uppercase px-2 font-mono">
                <span>ENCRYPTION: AES-256</span>
                <span>NETWORK: SUI_MAINNET</span>
              </div>
            </div>
          </div>
        </div>

        {/* Supporting Tech Data */}
        <div className="mt-8 flex flex-col md:flex-row gap-4 opacity-60 pointer-events-none">
          <div className="flex-1 bg-red-950/10 border border-red-900/20 p-4 text-[10px] space-y-1">
            <div className="flex justify-between border-b border-red-900/20 pb-1 mb-2 font-mono">
              <span className="text-zinc-500">SCAN_VECTOR</span>
              <span className="text-red-500">DORMANT</span>
            </div>
            <div className="grid grid-cols-4 gap-1 font-mono text-red-900/50">
              <span>0101</span><span>1100</span><span>0011</span><span>1010</span>
              <span>1111</span><span>0101</span><span>1010</span><span>0001</span>
            </div>
          </div>
          <div className="w-full md:w-32 bg-red-950/10 border border-red-900/20 p-4 flex flex-col items-center justify-center border-l-2 border-l-red-600">
            <span className="text-[9px] text-red-600 mb-1 font-mono tracking-widest">SIGNAL</span>
            <div className="flex items-end space-x-0.5 h-6">
              <div className="w-1.5 h-1 bg-red-600"></div>
              <div className="w-1.5 h-2 bg-red-600/50"></div>
              <div className="w-1.5 h-3 bg-red-900/30"></div>
              <div className="w-1.5 h-4 bg-red-900/30"></div>
              <div className="w-1.5 h-5 bg-red-900/30"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
