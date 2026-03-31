import { useConnection } from "@evefrontier/dapp-kit";

export default function ConnectedPage() {
  const { walletAddress, handleDisconnect, disconnect } = useConnection() as any;
  const displayAddress = walletAddress ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : '';

  return (
    <div className="bg-[#050505] text-[#e5e2e1] font-body selection:bg-red-500/30 selection:text-red-500 min-h-screen">
      {/* Global Grain Overlay */}
      <div 
        className="fixed inset-0 z-50 pointer-events-none opacity-[0.03]" 
        style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDqfeOQnw46WbyXfW_8dCVSXkIpBgRqSUqgQv1PkxX5w_iMk9dHLW-rURQZmmUlrCHEtYZUHxOmYz7XKw_9MEa_ziYGHrVQ5seIl33ejjNHIjhqavwwj2ud9mYFEmyuZRlnARhiS7CVeMq6NtcQhuKM3Xy9M_llipdVXB6JoBF0Yq9SxgorNP5d_tJtct5Uo6MdJvU4E80-DXRnTIjxy_4ytClW2whcyg1hiy5u5dRD0TH_C_HRlPfYXjFfip70P8uGoULo6ZGGlw')" }}
      ></div>

      {/* TopAppBar */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-[#050505] border-b border-red-900/20 flex justify-between items-center w-full px-6 py-4">
        <div className="flex items-center gap-4">
          <span className="text-2xl font-black tracking-tighter text-red-600 font-headline">ALLIANCE_PROTOCOL</span>
        </div>
        <div className="flex items-center gap-6">
          <div className="hidden md:flex gap-8 items-center cursor-default">
            <span className="text-red-500 font-bold font-mono uppercase tracking-widest text-sm active:opacity-40">
              NETWORK_STATUS: OPERATIONAL
            </span>
            <span className="text-zinc-500 font-mono uppercase tracking-widest text-sm hover:bg-red-950/30 hover:text-red-400 transition-colors duration-75 px-2 py-1">
              ENCRYPTION: AES_256
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-red-600 font-mono text-xs">{displayAddress}</span>
            <span 
              className="material-symbols-outlined text-red-600 cursor-pointer hover:bg-red-950/30 p-2"
              onClick={() => handleDisconnect ? handleDisconnect() : disconnect?.()}
              title="Disconnect Wallet"
            >
              logout
            </span>
            <span className="material-symbols-outlined text-red-600 cursor-pointer hover:bg-red-950/30 p-2">sensors</span>
            <span className="material-symbols-outlined text-red-600 cursor-pointer hover:bg-red-950/30 p-2">terminal</span>
          </div>
        </div>
      </header>

      {/* SideNavBar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-[#0E0E0E] border-r border-red-900/10 flex flex-col pt-24 pb-6 px-4 z-30 hidden md:flex">
        <div className="mb-10 px-2 cursor-default">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-red-950 flex items-center justify-center shadow-[inset_1px_1px_0_0_rgba(175,135,131,0.2)]">
              <span className="material-symbols-outlined text-red-500" style={{ fontVariationSettings: "'FILL' 1" }}>security</span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-red-600 font-headline leading-tight">SECTOR_7</h2>
              <p className="text-[10px] text-red-500/60 font-mono tracking-tighter">BREACH_LEVEL_CRITICAL</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 space-y-2">
          {/* Discovery Tab (Active) */}
          <button className="w-full flex items-center gap-3 px-4 py-3 bg-red-600 text-black font-bold border-l-4 border-white active:translate-y-px transition-all">
            <span className="material-symbols-outlined">explore</span>
            <span className="font-mono uppercase text-xs tracking-tight">Discovery</span>
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 text-zinc-500 hover:text-red-400 hover:bg-[#2A2A2A] hover:translate-x-1 transition-all duration-75">
            <span className="material-symbols-outlined">grid_view</span>
            <span className="font-mono uppercase text-xs tracking-tight">Dashboard</span>
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 text-zinc-500 hover:text-red-400 hover:bg-[#2A2A2A] hover:translate-x-1 transition-all duration-75">
            <span className="material-symbols-outlined">group</span>
            <span className="font-mono uppercase text-xs tracking-tight">Members</span>
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 text-zinc-500 hover:text-red-400 hover:bg-[#2A2A2A] hover:translate-x-1 transition-all duration-75">
            <span className="material-symbols-outlined">database</span>
            <span className="font-mono uppercase text-xs tracking-tight">Treasury</span>
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 text-zinc-500 hover:text-red-400 hover:bg-[#2A2A2A] hover:translate-x-1 transition-all duration-75">
            <span className="material-symbols-outlined">door_open</span>
            <span className="font-mono uppercase text-xs tracking-tight">Gates</span>
          </button>
        </nav>
        <div className="mt-auto space-y-4 pt-6 border-t border-red-900/10">
          <button className="w-full py-3 bg-red-600 text-black font-bold font-mono text-xs tracking-widest hover:bg-white transition-colors">
            INITIATE_PROTOCOL
          </button>
          <div className="flex flex-col gap-2">
            <button className="flex items-center gap-2 text-[10px] text-zinc-500 font-mono hover:text-red-400 uppercase">
              <span className="material-symbols-outlined text-sm">terminal</span> System_Logs
            </button>
            <button className="flex items-center gap-2 text-[10px] text-zinc-500 font-mono hover:text-red-400 uppercase">
              <span className="material-symbols-outlined text-sm">security</span> Security
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="md:ml-64 pt-24 h-screen overflow-y-auto px-6 pb-12">
        <div className="max-w-6xl mx-auto space-y-12">
          {/* Header Section */}
          <section className="flex flex-col gap-2">
            <h1 className="text-5xl font-black font-headline text-white tracking-tighter uppercase">ALLIANCE_DISCOVERY</h1>
            <div className="h-1 w-32 bg-red-600"></div>
            <p className="text-sm text-zinc-500 font-mono mt-4 max-w-2xl">SCANNING MULTIVERSE NODES FOR ESTABLISHED PROTOCOLS. ESTABLISH NEW CONNECTION OR SYNC WITH EXISTING GATEWAYS.</p>
          </section>

          {/* Creation Module */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 bg-[#0E0E0E] p-8 relative overflow-hidden group shadow-[inset_1px_1px_0_0_rgba(175,135,131,0.2)]">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <span className="material-symbols-outlined text-8xl text-red-600">add_moderator</span>
              </div>
              <h2 className="text-xl font-headline font-bold text-red-500 mb-8 flex items-center gap-2">
                <span className="w-2 h-2 bg-red-600"></span> 
                CREATE_ALLIANCE_SHELL
              </h2>
              <div className="space-y-8 relative z-10">
                {/* Input Group */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-widest">ALLIANCE_IDENTIFIER</label>
                  <div className="relative group focus-within:ring-1 focus-within:ring-red-600">
                    <input 
                      className="w-full bg-[#131313] border-none text-red-500 font-mono p-4 focus:outline-none placeholder:text-red-900/50 uppercase" 
                      placeholder="ENTER_NAME_" 
                      type="text"
                    />
                    <div className="absolute bottom-0 left-0 w-full h-0.5 bg-red-900/20 group-focus-within:bg-red-600 transition-colors"></div>
                  </div>
                </div>

                {/* Toggle & Logic */}
                <div className="flex flex-col md:flex-row gap-8 items-center justify-between">
                  <div className="flex items-center gap-6">
                    <div className="space-y-1">
                      <p className="text-[10px] font-mono text-zinc-500 uppercase">ACCESS_PROTOCOL</p>
                      <p className="text-xs text-white font-mono">INVITE_ONLY_RESTRICTION</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input className="sr-only peer" type="checkbox" />
                      <div className="w-14 h-7 bg-[#201F1F] peer-focus:outline-none ring-1 ring-red-900/30 peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-zinc-700 after:border-zinc-300 after:h-5 after:w-6 after:transition-all peer-checked:bg-red-600 peer-checked:after:bg-white"></div>
                    </label>
                  </div>
                  <button className="bg-red-600 text-black px-10 py-4 font-headline font-black text-sm tracking-[0.2em] hover:bg-red-500 transition-colors active:opacity-50 shadow-[0_0_20px_rgba(220,38,38,0.2)]">
                    [ CREATE_ALLIANCE ]
                  </button>
                </div>
              </div>
            </div>

            {/* Secondary Data Widget */}
            <div className="lg:col-span-4 bg-red-950/10 p-6 border-l border-red-900/20 space-y-4">
              <h3 className="text-[10px] font-mono text-red-500 uppercase tracking-widest">SYSTEM_MANIFEST</h3>
              <div className="space-y-4">
                <div className="flex justify-between border-b border-red-900/10 pb-2">
                  <span className="text-[10px] text-zinc-500 font-mono">ACTIVE_NODES:</span>
                  <span className="text-[10px] text-red-500 font-mono">1,402</span>
                </div>
                <div className="flex justify-between border-b border-red-900/10 pb-2">
                  <span className="text-[10px] text-zinc-500 font-mono">UPTIME:</span>
                  <span className="text-[10px] text-red-500 font-mono">99.98%</span>
                </div>
                <div className="flex justify-between border-b border-red-900/10 pb-2">
                  <span className="text-[10px] text-zinc-500 font-mono">THREAT_LEVEL:</span>
                  <span className="text-[10px] text-red-500 font-mono">OMEGA</span>
                </div>
              </div>
              <div className="pt-4">
                <img 
                  alt="Digital network mesh" 
                  className="w-full grayscale contrast-150 opacity-40 brightness-50" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAX0AoU6ERG4GEeIhKNFCIutaQEOY-UVRooU1wlWYB6G-JrIKqi9ZwynlnqqZGiyrUa8ng5vy3E3rQmuQ9ytsoiXOxjiZFxymSpejlcvQPkbX7CMDueKODjMkVjl-ZOmTd19mJMfCNpx9DV_KLsYcCtYdcwlgly1pXhCAho_w0MRZKcahdFQ8hIJDxYMYbUu2fOD36FEe0SfrXqmHh3LZlzdvXo32ElNDOSbXc8DMUkm-nUOSBLS6Jw4gMIlZunuk2zYdygQ2CQPg"
                />
              </div>
            </div>
          </div>

          {/* Discovery Table Section */}
          <section className="space-y-6">
            <div className="flex items-end justify-between">
              <div className="space-y-1">
                <h2 className="text-2xl font-headline font-black text-white uppercase tracking-tight">ACTIVE_ALLIANCES</h2>
                <p className="text-[10px] font-mono text-zinc-500 uppercase">REAL-TIME SECTOR BROADCAST</p>
              </div>
              <div className="flex gap-2">
                <div className="px-3 py-1 bg-zinc-900 text-[10px] font-mono text-zinc-500">SORT: MEMBER_COUNT</div>
                <div className="px-3 py-1 bg-red-600 text-[10px] font-mono text-black font-bold">LIVE</div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-[#0E0E0E] text-left border-b border-red-900/20">
                    <th className="p-4 text-[10px] font-mono text-zinc-500 uppercase tracking-widest">ALLIANCE_NAME</th>
                    <th className="p-4 text-[10px] font-mono text-zinc-500 uppercase tracking-widest">MEMBERS</th>
                    <th className="p-4 text-[10px] font-mono text-zinc-500 uppercase tracking-widest">ACCESS_STATUS</th>
                    <th className="p-4 text-[10px] font-mono text-zinc-500 uppercase tracking-widest">LAST_SIGNAL</th>
                    <th className="p-4 text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-red-900/10">
                  <tr className="hover:bg-red-950/10 transition-colors group">
                    <td className="p-4 font-mono text-red-500 text-sm">CYBER_DRUIDS_V4</td>
                    <td className="p-4 font-mono text-zinc-300 text-sm">4,812</td>
                    <td className="p-4">
                      <span className="inline-flex items-center gap-2 px-2 py-0.5 bg-green-950/20 text-[#39FF14] text-[10px] font-mono ring-1 ring-[#39FF14]/30">
                        <span className="w-1.5 h-1.5 bg-[#39FF14] animate-pulse"></span> PUBLIC
                      </span>
                    </td>
                    <td className="p-4 font-mono text-zinc-500 text-xs">2ms_AGO</td>
                    <td className="p-4 text-right">
                      <button className="text-xs font-mono text-red-500 hover:text-red-400 uppercase tracking-tighter">JOIN_NODE_&gt;</button>
                    </td>
                  </tr>
                  <tr className="hover:bg-red-950/10 transition-colors group">
                    <td className="p-4 font-mono text-red-500 text-sm">VOID_WALKERS_EXT</td>
                    <td className="p-4 font-mono text-zinc-300 text-sm">1,094</td>
                    <td className="p-4">
                      <span className="inline-flex items-center gap-2 px-2 py-0.5 bg-red-950/20 text-red-500 text-[10px] font-mono ring-1 ring-red-500/30">
                        <span className="material-symbols-outlined text-[10px]" style={{ fontVariationSettings: "'FILL' 1" }}>lock</span> INVITE_ONLY
                      </span>
                    </td>
                    <td className="p-4 font-mono text-zinc-500 text-xs">14s_AGO</td>
                    <td className="p-4 text-right">
                      <button className="text-xs font-mono text-zinc-500 hover:text-red-400 uppercase tracking-tighter cursor-not-allowed">REQUEST_ACCESS</button>
                    </td>
                  </tr>
                  <tr className="hover:bg-red-950/10 transition-colors group">
                    <td className="p-4 font-mono text-red-500 text-sm">NEO_TEMPLARS</td>
                    <td className="p-4 font-mono text-zinc-300 text-sm">12,400</td>
                    <td className="p-4">
                      <span className="inline-flex items-center gap-2 px-2 py-0.5 bg-green-950/20 text-[#39FF14] text-[10px] font-mono ring-1 ring-[#39FF14]/30">
                        <span className="w-1.5 h-1.5 bg-[#39FF14]"></span> PUBLIC
                      </span>
                    </td>
                    <td className="p-4 font-mono text-zinc-500 text-xs">1m_AGO</td>
                    <td className="p-4 text-right">
                      <button className="text-xs font-mono text-red-500 hover:text-red-400 uppercase tracking-tighter">JOIN_NODE_&gt;</button>
                    </td>
                  </tr>
                  <tr className="hover:bg-red-950/10 transition-colors group">
                    <td className="p-4 font-mono text-red-500 text-sm">TITAN_FORGE_DAO</td>
                    <td className="p-4 font-mono text-zinc-300 text-sm">822</td>
                    <td className="p-4">
                      <span className="inline-flex items-center gap-2 px-2 py-0.5 bg-red-950/20 text-red-500 text-[10px] font-mono ring-1 ring-red-500/30">
                        <span className="material-symbols-outlined text-[10px]" style={{ fontVariationSettings: "'FILL' 1" }}>lock</span> INVITE_ONLY
                      </span>
                    </td>
                    <td className="p-4 font-mono text-zinc-500 text-xs">5s_AGO</td>
                    <td className="p-4 text-right">
                      <button className="text-xs font-mono text-zinc-500 hover:text-red-400 uppercase tracking-tighter cursor-not-allowed">REQUEST_ACCESS</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Dev Logs / Protocol Comments Section */}
          <section className="bg-black/50 p-6 border border-zinc-900 font-mono text-[10px] text-zinc-600 space-y-2">
            <p>// initializing alliance protocol modules...</p>
            <p>// loading alliance_protocol::alliance::create_alliance</p>
            <div className="pl-4 text-zinc-500 mt-2">
              <p>/**</p>
              <p> * @dev Internal function to register a new sovereign alliance shell.</p>
              <p> * @param name The unique identifier for the alliance entity.</p>
              <p> * @param isInviteOnly Access level flag. If true, requires cryptographic signature for entry.</p>
              <p> */</p>
              <p className="text-red-500/80">public fun create_alliance(name: String, invite_only: bool, clock: &amp;Clock, ctx: &amp;mut TxContext) {'{'}</p>
              <p className="pl-4">...</p>
              <p className="pl-4">event::emit(AllianceCreatedEvent {'{'} ... {'}'});</p>
              <p className="text-red-500/80">{'}'}</p>
            </div>
            <p className="mt-2">// connection established. sector discovery active.</p>
          </section>
        </div>
      </main>

      {/* Bottom Nav for Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#0E0E0E] border-t border-red-900/20 flex justify-around p-4 z-40">
        <span className="material-symbols-outlined text-red-600">explore</span>
        <span className="material-symbols-outlined text-zinc-500">grid_view</span>
        <span className="material-symbols-outlined text-zinc-500">group</span>
        <span className="material-symbols-outlined text-zinc-500">database</span>
        <span className="material-symbols-outlined text-zinc-500">terminal</span>
      </nav>
    </div>
  );
}
