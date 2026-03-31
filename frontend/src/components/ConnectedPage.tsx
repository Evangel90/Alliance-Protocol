import { useConnection } from "@evefrontier/dapp-kit";
import { useState, useMemo } from "react";
import { useCreateAlliance } from "../hooks/useCreateAlliance";
import { useAllAlliances } from "../hooks/useAllAlliances";
import { useJoinAlliance } from "../hooks/useJoinAlliance";
import { useCharacter } from "../hooks/useCharacter";
import { useAlliance } from "../hooks/useAlliance";
import { useAllianceMembers } from "../hooks/useAllianceMembers";
import { useAllianceActions } from "../hooks/useAllianceActions";
import { useOwnedAllianceCaps } from "../hooks/useOwnedAllianceCaps";

export default function ConnectedPage() {
  const { walletAddress, handleDisconnect, disconnect } = useConnection() as any;
  const displayAddress = walletAddress ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : '';

  const [allianceName, setAllianceName] = useState("");
  const [inviteOnly, setInviteOnly] = useState(false);
  const [selectedAllianceId, setSelectedAllianceId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("Discovery");

  // Global Hooks
  const { createAlliance, isPending: isCreating, error: createError } = useCreateAlliance();
  const { data: alliances, isLoading: isLoadingAlliances, refetch: refetchAlliances } = useAllAlliances();
  const { joinAlliance, isPending: isJoining } = useJoinAlliance();
  const { characterObjectId } = useCharacter(walletAddress);
  const { data: ownedCaps } = useOwnedAllianceCaps();

  // Selected Alliance Hooks
  const { data: allianceData, isLoading: isLoadingAlliance } = useAlliance(selectedAllianceId || undefined);
  // Note: We'd need the members table ID from allianceData to fetch members
  // Assuming alliance.move structure matches our useAlliance hook
  const { data: members, isLoading: isLoadingMembers } = useAllianceMembers((allianceData as any)?.members?.id || (allianceData as any)?.members_table_id);
  const { inviteMember, kickMember, deposit, withdraw, leaveAlliance, isPending: isActionPending } = useAllianceActions();

  const ownerCap = useMemo(() => 
    ownedCaps?.find((cap: any) => cap.allianceId === selectedAllianceId || cap.alliance_id === selectedAllianceId),
    [ownedCaps, selectedAllianceId]
  );
  
  const isOwner = !!ownerCap;

  const handleCreate = async () => {
    if (!allianceName) return;
    const result = await createAlliance({ name: allianceName, inviteOnly });
    if (result) {
      alert(`ALLIANCE_SHELL_CREATED: ${(result as any).digest || (result as any).Transaction?.digest}`);
      setAllianceName("");
      refetchAlliances();
    }
  };

  const handleJoin = async (allianceId: string) => {
    if (!characterObjectId) {
      alert("No character found for this wallet. Please register in EVE Frontier.");
      return;
    }
    const result = await joinAlliance({ allianceId, characterObjectId });
    if (result) {
      refetchAlliances();
      setSelectedAllianceId(allianceId);
      setActiveTab("Dashboard");
    }
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab === "Discovery") setSelectedAllianceId(null);
  };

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
            <span className="material-symbols-outlined text-red-600 cursor-pointer hover:bg-red-950/30 p-2" onClick={() => refetchAlliances()}>refresh</span>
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
              <h2 className="text-lg font-bold text-red-600 font-headline leading-tight">
                {selectedAllianceId ? (allianceData?.name || "ALLIANCE") : "SECTOR_7"}
              </h2>
              <p className="text-[10px] text-red-500/60 font-mono tracking-tighter">
                {selectedAllianceId ? "SECURE_CONNECTION_ACTIVE" : "BREACH_LEVEL_CRITICAL"}
              </p>
            </div>
          </div>
        </div>
        <nav className="flex-1 space-y-2">
          {/* Discovery Tab */}
          <button 
            onClick={() => handleTabChange("Discovery")}
            className={`w-full flex items-center gap-3 px-4 py-3 font-mono uppercase text-xs tracking-tight transition-all ${activeTab === "Discovery" ? "bg-red-600 text-black font-bold border-l-4 border-white" : "text-zinc-500 hover:text-red-400 hover:bg-[#2A2A2A] hover:translate-x-1"}`}
          >
            <span className="material-symbols-outlined">explore</span>
            <span>Discovery</span>
          </button>
          <button 
            disabled={!selectedAllianceId}
            onClick={() => handleTabChange("Dashboard")}
            className={`w-full flex items-center gap-3 px-4 py-3 font-mono uppercase text-xs tracking-tight transition-all ${!selectedAllianceId ? "opacity-30 cursor-not-allowed" : activeTab === "Dashboard" ? "bg-red-600 text-black font-bold border-l-4 border-white" : "text-zinc-500 hover:text-red-400 hover:bg-[#2A2A2A] hover:translate-x-1"}`}
          >
            <span className="material-symbols-outlined">grid_view</span>
            <span>Dashboard</span>
          </button>
          <button 
            disabled={!selectedAllianceId}
            onClick={() => handleTabChange("Members")}
            className={`w-full flex items-center gap-3 px-4 py-3 font-mono uppercase text-xs tracking-tight transition-all ${!selectedAllianceId ? "opacity-30 cursor-not-allowed" : activeTab === "Members" ? "bg-red-600 text-black font-bold border-l-4 border-white" : "text-zinc-500 hover:text-red-400 hover:bg-[#2A2A2A] hover:translate-x-1"}`}
          >
            <span className="material-symbols-outlined">group</span>
            <span>Members</span>
          </button>
          <button 
            disabled={!selectedAllianceId}
            onClick={() => handleTabChange("Treasury")}
            className={`w-full flex items-center gap-3 px-4 py-3 font-mono uppercase text-xs tracking-tight transition-all ${!selectedAllianceId ? "opacity-30 cursor-not-allowed" : activeTab === "Treasury" ? "bg-red-600 text-black font-bold border-l-4 border-white" : "text-zinc-500 hover:text-red-400 hover:bg-[#2A2A2A] hover:translate-x-1"}`}
          >
            <span className="material-symbols-outlined">database</span>
            <span>Treasury</span>
          </button>
          <button 
            disabled={!selectedAllianceId}
            onClick={() => handleTabChange("Gates")}
            className={`w-full flex items-center gap-3 px-4 py-3 font-mono uppercase text-xs tracking-tight transition-all ${!selectedAllianceId ? "opacity-30 cursor-not-allowed" : activeTab === "Gates" ? "bg-red-600 text-black font-bold border-l-4 border-white" : "text-zinc-500 hover:text-red-400 hover:bg-[#2A2A2A] hover:translate-x-1"}`}
          >
            <span className="material-symbols-outlined">door_open</span>
            <span>Gates</span>
          </button>
        </nav>
        <div className="mt-auto space-y-4 pt-6 border-t border-red-900/10">
          <button 
            onClick={() => {
              if (selectedAllianceId) {
                if (confirm("INITIATE_TERMINATION_PROTOCOL: Are you sure you want to leave this alliance?")) {
                  leaveAlliance(selectedAllianceId);
                }
              }
            }}
            disabled={!selectedAllianceId || isActionPending}
            className={`w-full py-3 font-bold font-mono text-xs tracking-widest transition-colors ${selectedAllianceId ? "bg-red-900/40 text-red-500 hover:bg-red-600 hover:text-black" : "bg-zinc-900 text-zinc-700 cursor-not-allowed"}`}
          >
            {selectedAllianceId ? "LEAVE_ALLIANCE" : "INITIATE_PROTOCOL"}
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
          
          {activeTab === "Discovery" && (
            <>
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
                          value={allianceName}
                          onChange={(e) => setAllianceName(e.target.value)}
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
                          <input 
                            className="sr-only peer" 
                            type="checkbox" 
                            checked={inviteOnly}
                            onChange={(e) => setInviteOnly(e.target.checked)}
                          />
                          <div className="w-14 h-7 bg-[#201F1F] peer-focus:outline-none ring-1 ring-red-900/30 peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-zinc-700 after:border-zinc-300 after:h-5 after:w-6 after:transition-all peer-checked:bg-red-600 peer-checked:after:bg-white"></div>
                        </label>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button 
                          onClick={handleCreate}
                          disabled={isCreating || !allianceName}
                          className="bg-red-600 text-black px-10 py-4 font-headline font-black text-sm tracking-[0.2em] hover:bg-red-500 transition-colors active:opacity-50 shadow-[0_0_20px_rgba(220,38,38,0.2)] disabled:opacity-50"
                        >
                          {isCreating ? "[ INITIALIZING... ]" : "[ CREATE_ALLIANCE ]"}
                        </button>
                        {createError && (
                          <p className="text-[10px] font-mono text-red-500 uppercase text-center">
                            ERR_LOG: {createError}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Secondary Data Widget */}
                <div className="lg:col-span-4 bg-red-950/10 p-6 border-l border-red-900/20 space-y-4">
                  <h3 className="text-[10px] font-mono text-red-500 uppercase tracking-widest">SYSTEM_MANIFEST</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between border-b border-red-900/10 pb-2">
                      <span className="text-[10px] text-zinc-500 font-mono">ACTIVE_NODES:</span>
                      <span className="text-[10px] text-red-500 font-mono">{alliances?.length || 0}</span>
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
                        <th className="p-4 text-[10px] font-mono text-zinc-500 uppercase tracking-widest">ALLIANCE_ID</th>
                        <th className="p-4 text-right"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-red-900/10">
                      {isLoadingAlliances ? (
                        <tr>
                          <td colSpan={5} className="p-8 text-center font-mono text-red-500 animate-pulse uppercase text-xs">
                            Scanning sector for active nodes...
                          </td>
                        </tr>
                      ) : alliances && alliances.length > 0 ? (
                        alliances.map((alliance) => (
                          <tr key={alliance.id} className="hover:bg-red-950/10 transition-colors group">
                            <td 
                              className="p-4 font-mono text-red-500 text-sm cursor-pointer hover:underline"
                              onClick={() => { setSelectedAllianceId(alliance.id); setActiveTab("Dashboard"); }}
                            >
                              {alliance.name}
                            </td>
                            <td className="p-4 font-mono text-zinc-300 text-sm">{alliance.memberCount}</td>
                            <td className="p-4">
                              {alliance.inviteOnly ? (
                                <span className="inline-flex items-center gap-2 px-2 py-0.5 bg-red-950/20 text-red-500 text-[10px] font-mono ring-1 ring-red-500/30">
                                  <span className="material-symbols-outlined text-[10px]" style={{ fontVariationSettings: "'FILL' 1" }}>lock</span> INVITE_ONLY
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-2 px-2 py-0.5 bg-green-950/20 text-[#39FF14] text-[10px] font-mono ring-1 ring-[#39FF14]/30">
                                  <span className="w-1.5 h-1.5 bg-[#39FF14] animate-pulse"></span> PUBLIC
                                </span>
                              )}
                            </td>
                            <td className="p-4 font-mono text-zinc-500 text-[10px]">{alliance.id.slice(0, 10)}...{alliance.id.slice(-6)}</td>
                            <td className="p-4 text-right">
                              <button 
                                onClick={() => !alliance.inviteOnly && handleJoin(alliance.id)}
                                disabled={isJoining || alliance.inviteOnly}
                                className={`text-xs font-mono uppercase tracking-tighter ${alliance.inviteOnly ? "text-zinc-500 cursor-not-allowed" : "text-red-500 hover:text-red-400"}`}
                              >
                                {isJoining ? "SYNCING..." : (alliance.inviteOnly ? "REQUEST_ACCESS" : "JOIN_NODE_>")}
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="p-8 text-center font-mono text-zinc-500 uppercase text-xs">
                            No active alliances detected in this sector.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {activeTab === "Dashboard" && selectedAllianceId && (
            <div className="space-y-12 animate-in fade-in duration-500">
              <section className="flex flex-col gap-2 relative">
                <button 
                  onClick={() => setSelectedAllianceId(null)}
                  className="absolute -top-12 left-0 text-[10px] font-mono text-red-500 hover:text-white transition-colors uppercase flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-sm">arrow_back</span> Return_to_Sector_Map
                </button>
                <div className="flex items-center gap-4">
                  <h1 className="text-5xl font-black font-headline text-white tracking-tighter uppercase">
                    {allianceData?.name || "ALLIANCE_DASHBOARD"}
                  </h1>
                  {isOwner && (
                    <span className="px-3 py-1 bg-red-600 text-black font-mono font-bold text-[10px] uppercase">OWNER_ACCESS</span>
                  )}
                </div>
                <div className="h-1 w-32 bg-red-600"></div>
                <p className="text-sm text-zinc-500 font-mono mt-4 max-w-2xl uppercase">
                  ACTIVE_LINK: {selectedAllianceId}
                </p>
              </section>

              {/* Dashboard Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[#0E0E0E] p-6 border-l-2 border-red-600 shadow-[inset_1px_1px_0_0_rgba(175,135,131,0.1)]">
                  <p className="text-[10px] font-mono text-zinc-500 uppercase mb-2">Total_Members</p>
                  <p className="text-3xl font-headline font-black text-white">{allianceData?.member_count || "0"}</p>
                </div>
                <div className="bg-[#0E0E0E] p-6 border-l-2 border-red-600 shadow-[inset_1px_1px_0_0_rgba(175,135,131,0.1)]">
                  <p className="text-[10px] font-mono text-zinc-500 uppercase mb-2">Treasury_Balance</p>
                  <p className="text-3xl font-headline font-black text-red-500">{(Number(allianceData?.treasury || 0) / 1_000_000_000).toFixed(2)} SUI</p>
                </div>
                <div className="bg-[#0E0E0E] p-6 border-l-2 border-red-600 shadow-[inset_1px_1px_0_0_rgba(175,135,131,0.1)]">
                  <p className="text-[10px] font-mono text-zinc-500 uppercase mb-2">Security_Protocol</p>
                  <p className="text-3xl font-headline font-black text-white">{allianceData?.invite_only ? "INVITE_ONLY" : "OPEN_ACCESS"}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8 space-y-8">
                  {/* Members Table */}
                  <div className="bg-[#0E0E0E] p-1 border border-red-900/10">
                    <div className="p-4 border-b border-red-900/10 flex justify-between items-center bg-black/40">
                      <h3 className="font-headline font-bold text-red-500 uppercase text-sm flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm">group</span> Verified_Personnel
                      </h3>
                      <span className="text-[10px] font-mono text-zinc-500 uppercase">{members?.length || 0} ENTITIES_ON_GRID</span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse">
                        <thead>
                          <tr className="text-left border-b border-red-900/10">
                            <th className="p-4 text-[10px] font-mono text-zinc-500 uppercase">IDENTIFIER</th>
                            <th className="p-4 text-[10px] font-mono text-zinc-500 uppercase">RANK</th>
                            <th className="p-4 text-[10px] font-mono text-zinc-500 uppercase text-right">SIGNAL_SYNC</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-red-900/5">
                          {isLoadingMembers ? (
                            <tr><td colSpan={3} className="p-8 text-center animate-pulse text-red-500 font-mono text-xs">RETRIVING_MEMBER_MANIFEST...</td></tr>
                          ) : members && members.length > 0 ? (
                            members.map((m: any) => (
                              <tr key={m.address} className="hover:bg-red-950/5 group">
                                <td className="p-4 font-mono text-xs text-zinc-300">
                                  {m.address === walletAddress ? (
                                    <span className="text-red-500 font-bold tracking-tight"> {'>'} YOU_{m.address.slice(0, 12)}...</span>
                                  ) : (
                                    `${m.address.slice(0, 16)}...`
                                  )}
                                </td>
                                <td className="p-4">
                                  <span className={`text-[10px] font-mono px-2 py-0.5 border ${m.role === 2 ? "border-red-600 text-red-500" : m.role === 1 ? "border-white text-white" : "border-zinc-700 text-zinc-500"}`}>
                                    {m.role === 2 ? "OWNER" : m.role === 1 ? "OFFICER" : "MEMBER"}
                                  </span>
                                </td>
                                <td className="p-4 text-right font-mono text-[10px] text-zinc-600">
                                  {new Date(m.joined_at).toLocaleDateString()}
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr><td colSpan={3} className="p-8 text-center text-zinc-700 font-mono text-xs">NO_PERSONNEL_FOUND</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-4 space-y-6">
                  {/* Admin Panel */}
                  {isOwner && (
                    <div className="bg-red-950/10 border border-red-600/30 p-6 space-y-6">
                      <h3 className="text-[10px] font-mono text-red-500 uppercase tracking-widest font-bold">OWNER_COMMAND_MODULE</h3>
                      
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="block text-[9px] font-mono text-zinc-500 uppercase">INVITE_MEMBER_ID</label>
                          <input 
                            className="w-full bg-black/60 border border-red-900/30 text-red-500 font-mono p-3 text-xs focus:outline-none focus:border-red-600" 
                            placeholder="0x000..." 
                            type="text"
                            id="inviteAddress"
                          />
                        </div>
                        <button 
                          onClick={() => {
                            const addr = (document.getElementById("inviteAddress") as HTMLInputElement).value;
                            if (addr && ownerCap) inviteMember(selectedAllianceId, ownerCap.ownerCapId, addr);
                          }}
                          disabled={isActionPending}
                          className="w-full bg-red-600 text-black py-3 font-mono font-bold text-[10px] hover:bg-white transition-colors"
                        >
                          [ TRANSMIT_INVITATION ]
                        </button>
                      </div>

                      <div className="pt-4 border-t border-red-900/20 space-y-4">
                        <div className="flex justify-between items-end">
                          <div className="space-y-1">
                            <p className="text-[9px] font-mono text-zinc-500 uppercase">WITHDRAW_FUNDS</p>
                            <p className="text-xs font-mono text-white">MAX: {(Number(allianceData?.treasury || 0) / 1_000_000_000).toFixed(2)} SUI</p>
                          </div>
                        </div>
                        <input 
                          className="w-full bg-black/60 border border-red-900/30 text-red-500 font-mono p-3 text-xs focus:outline-none focus:border-red-600" 
                          placeholder="AMOUNT_SUI" 
                          type="number"
                          id="withdrawAmount"
                        />
                        <button 
                          onClick={() => {
                            const amt = (document.getElementById("withdrawAmount") as HTMLInputElement).value;
                            if (amt && ownerCap) withdraw(selectedAllianceId, ownerCap.ownerCapId, Number(amt));
                          }}
                          disabled={isActionPending}
                          className="w-full border border-red-600 text-red-500 py-3 font-mono font-bold text-[10px] hover:bg-red-600 hover:text-black transition-colors"
                        >
                          [ WITHDRAW_TREASURY ]
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Public Actions */}
                  <div className="bg-[#0E0E0E] border border-zinc-900 p-6 space-y-4">
                    <h3 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">ALLIANCE_INTERACTION</h3>
                    <div className="space-y-2">
                      <label className="block text-[9px] font-mono text-zinc-500 uppercase">DEPOSIT_CONTRIBUTION</label>
                      <input 
                        className="w-full bg-black/60 border border-zinc-800 text-white font-mono p-3 text-xs focus:outline-none focus:border-red-600" 
                        placeholder="AMOUNT_SUI" 
                        type="number"
                        id="depositAmount"
                      />
                    </div>
                    <button 
                      onClick={() => {
                        const amt = (document.getElementById("depositAmount") as HTMLInputElement).value;
                        if (amt) deposit(selectedAllianceId, Number(amt));
                      }}
                      disabled={isActionPending}
                      className="w-full bg-zinc-800 text-white py-3 font-mono font-bold text-[10px] hover:bg-zinc-700 transition-colors uppercase"
                    >
                      [ DEPOSIT_SUI ]
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Dev Logs / Protocol Comments Section */}
          <section className="bg-black/50 p-6 border border-zinc-900 font-mono text-[10px] text-zinc-600 space-y-2">
            <p>// initializing alliance protocol modules...</p>
            <p>// loading alliance_protocol::{activeTab.toLowerCase()}::active</p>
            <div className="pl-4 text-zinc-500 mt-2">
              <p>/**</p>
              <p> * @dev Current Sector Status Manifest</p>
              <p> * @status {selectedAllianceId ? "LINKED" : "SCANNING"}</p>
              <p> * @target {selectedAllianceId || "MULTIPLE_NODES"}</p>
              <p> */</p>
              <p className="text-red-500/80">public enum ConnectionState {'{'}</p>
              <p className="pl-4">ESTABLISHED,</p>
              <p className="pl-4">ENCRYPTED,</p>
              <p className="pl-4">AUTHORIZED</p>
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
