import { useConnection } from "@evefrontier/dapp-kit";

export default function App() {
  const { isConnected, walletAddress, handleConnect } = useConnection();
  const displayAddress = walletAddress ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : '';
  
  return (
    <>
      <div className="film-grain"></div>
      
      {/* Background Canvas: The Void and The Gate */}
      <div className="fixed inset-0 z-0 bg-[#050505] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-[#050505] opacity-80 z-10"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1228px] h-[1228px] opacity-20 blur-[120px] bg-red-900/30 rounded-full animate-pulse"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative w-[500px] h-[700px] bg-surface-container-lowest border border-white/5 rotate-45 transform flex items-center justify-center" style={{ boxShadow: "0 0 100px rgba(0,0,0,1)" }}>
            <div className="absolute inset-4 border border-red-900/20"></div>
            <img 
              alt="Dormant Monolithic Gate" 
              className="w-full h-full object-cover grayscale opacity-40 mix-blend-screen" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCWaNGUERYLuprMd8TP_DaHkGGe5uaGdLPWEG279pVaHGbb8JZ7ZzqCdY_IofU0hsFGaCcWoNIie_pgOadQ6roXS_cCv_bPGfCThiNCp4aZVcc257PTqhCGCEcfCp5aFNX79Jxco1snxhi4rWiGBhtmroePiSzWoi4RBw36yk6NGgfkTIGe3CVl2a_u7ghVB2tGKUhL2_cQ0s12F7lkEeKn6qHc9bT_c6Xk0W7_FI-2qEevQN7pMHRzQqIVJT4hCIHv9FTqGvndLg"
            />
            <div className="absolute inset-0 bg-black/60"></div>
          </div>
        </div>
      </div>

      {/* Top Navigation Bar */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-6 py-4 bg-transparent backdrop-blur-md border-b border-white/10">
        <div className="flex items-center space-x-4">
          <span className="font-['Space_Grotesk'] uppercase tracking-[0.2em] text-sm md:text-xl font-black text-red-600 dark:text-red-500 drop-shadow-[0_0_8px_rgba(255,42,42,0.6)]">
            ALLIANCE PROTOCOL
          </span>
        </div>
        <div className="hidden md:flex items-center space-x-8">
          <nav className="flex space-x-6 text-[10px] tracking-[0.3em] font-bold">
            <span className="text-red-500 border-b-2 border-red-500 pb-1 cursor-default">INITIATE</span>
            <span className="text-gray-500 hover:text-red-400 transition-colors cursor-not-allowed opacity-50">SQUADRON</span>
            <span className="text-gray-500 hover:text-red-400 transition-colors cursor-not-allowed opacity-50">PROTOCOLS</span>
          </nav>
          <button className="bg-red-600/10 border border-red-600/30 px-4 py-1 text-[10px] tracking-widest text-red-500 hover:bg-red-600 hover:text-black transition-all">
            <span className="material-symbols-outlined align-middle mr-2 text-sm">account_balance_wallet</span>
            {isConnected && walletAddress ? displayAddress : 'SUI_DISCONNECTED'}
          </button>
        </div>
      </header>

      {/* Main Content: The Unauthorized UI */}
      <main className="relative z-20 h-screen w-full flex items-center justify-center p-6">
        <div className="max-w-xl w-full">
          {/* Glassmorphism Container */}
          <div className="bg-[#050505]/60 backdrop-blur-2xl border border-white/5 p-8 md:p-12 relative overflow-hidden inner-glow">
            {/* Decorative Corners */}
            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-red-600"></div>
            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-red-600"></div>
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-red-600"></div>
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-red-600"></div>
            
            <div className="space-y-8">
              {/* Status Header */}
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-red-600 font-bold tracking-tighter text-xs">
                  <span className="w-2 h-2 bg-red-600 animate-ping rounded-full"></span>
                  <span className="font-['JetBrains_Mono'] uppercase">SYSTEM_ALERT :: BREACH_INTERRUPTED</span>
                </div>
                <h1 className="font-headline text-2xl md:text-4xl text-white font-black leading-tight tracking-tight uppercase">
                  UNAUTHORIZED ENTITY DETECTED
                </h1>
              </div>

              {/* Message Section */}
              <div className="font-body text-sm space-y-4 opacity-80 border-l border-red-900/50 pl-6 py-2">
                <p className="leading-relaxed">
                  <span className="text-red-500">[LOG_00.1]:</span> NO ON-CHAIN SIGNATURE FOUND IN LOCAL CACHE.
                </p>
                <p className="leading-relaxed">
                  <span className="text-red-500">[LOG_00.2]:</span> THE GATE REMAINS DORMANT. ACCESS TO VOID-PROTOCOLS REQUIRES CRYPTOGRAPHIC VALIDATION VIA SUI NETWORK.
                </p>
                <p className="leading-relaxed text-[10px] text-white/40 italic">
                  TIMESTAMP: // 0x55_F4_A2_99
                </p>
              </div>

              {/* Primary Action */}
              <div className="pt-4">
                <button 
                  onClick={() => !isConnected && handleConnect()}
                  className="group relative w-full bg-red-600 text-black font-black py-5 px-6 flex items-center justify-center space-x-4 transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
                >
                  <div className="absolute inset-0 bg-red-500 opacity-0 group-hover:opacity-10 transition-opacity"></div>
                  <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
                  <span className="font-headline tracking-widest text-lg">
                    {isConnected ? '[ CONNECTION ACTIVE ]' : '[ INITIATE HANDSHAKE :: CONNECT SUI WALLET ]'}
                  </span>
                </button>
                <div className="mt-4 flex justify-between text-[10px] font-bold tracking-widest text-red-900/60 uppercase px-2">
                  <span>ENCRYPTION: AES-256</span>
                  <span>NODE: SUI-MAINNET-04</span>
                </div>
              </div>
            </div>
          </div>

          {/* Supporting Tech Data */}
          <div className="mt-8 flex flex-col md:flex-row gap-4 opacity-40">
            <div className="flex-1 bg-surface-container-low p-4 text-[10px] space-y-1">
              <div className="flex justify-between border-b border-white/5 pb-1 mb-2">
                <span className="text-white">SCAN_VECTOR</span>
                <span className="text-red-500">ACTIVE</span>
              </div>
              <div className="grid grid-cols-4 gap-1 font-mono text-red-900">
                <span>0101</span><span>1100</span><span>0011</span><span>1010</span>
                <span>1111</span><span>0101</span><span>1010</span><span>0001</span>
              </div>
            </div>
            <div className="w-full md:w-32 bg-surface-container-low p-4 flex flex-col items-center justify-center border-l-2 border-red-600">
              <span className="text-[9px] text-red-600 mb-1">SIGNAL_STRENGTH</span>
              <div className="flex items-end space-x-0.5 h-6">
                <div className="w-1.5 h-1 bg-red-600"></div>
                <div className="w-1.5 h-2 bg-red-600"></div>
                <div className="w-1.5 h-3 bg-red-900/20"></div>
                <div className="w-1.5 h-4 bg-red-900/20"></div>
                <div className="w-1.5 h-5 bg-red-900/20"></div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Side Navigation Bar */}
      <aside className="fixed left-0 top-0 h-full z-40 flex flex-col pt-24 pb-10 w-20 border-r border-white/5 bg-[#050505]/80 backdrop-blur-xl transition-all">
        <div className="flex flex-col items-center space-y-8">
          <div className="w-12 h-12 bg-red-600 text-black flex items-center justify-center scale-105 transition-all">
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
          </div>
          <div className="w-12 h-12 text-red-900/50 hover:text-red-500 flex items-center justify-center transition-all cursor-not-allowed group">
            <span className="material-symbols-outlined">groups</span>
          </div>
          <div className="w-12 h-12 text-red-900/50 hover:text-red-500 flex items-center justify-center transition-all cursor-not-allowed">
            <span className="material-symbols-outlined">terminal</span>
          </div>
          <div className="w-12 h-12 text-red-900/50 hover:text-red-500 flex items-center justify-center transition-all cursor-not-allowed">
            <span className="material-symbols-outlined">lock</span>
          </div>
          <div className="w-12 h-12 text-red-900/50 hover:text-red-500 flex items-center justify-center transition-all cursor-not-allowed">
            <span className="material-symbols-outlined">settings_input_component</span>
          </div>
        </div>
        <div className="mt-auto flex justify-center pb-4">
          <div className="[writing-mode:vertical-lr] text-[8px] tracking-[0.4em] font-bold text-red-900/40 uppercase rotate-180">
            STATUS: BREACHING
          </div>
        </div>
      </aside>

      {/* Footer Information */}
      <footer className="fixed bottom-0 right-0 w-auto p-4 z-50 flex flex-col items-end space-y-1 font-['JetBrains_Mono'] text-[10px] uppercase opacity-60 text-red-600">
        <div className="flex flex-col items-end mb-2">
          <span className="text-red-900">ENCRYPTION_LOGS</span>
          <span className="text-red-900">SYSTEM_STATUS</span>
          <span className="text-red-900">SOURCE_CODE</span>
        </div>
        <div className="text-[8px] tracking-widest text-red-500 border-t border-red-900/20 pt-1">
          VOID-PROTOCOL // SIGIL-ENCODED
        </div>
      </footer>
    </>
  );
}
