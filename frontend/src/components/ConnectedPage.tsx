import { useConnection } from "@evefrontier/dapp-kit";
import { useState, useMemo, useEffect } from "react";
import { useCreateAlliance } from "../hooks/useCreateAlliance";
import { useAllAlliances } from "../hooks/useAllAlliances";
import { useJoinAlliance } from "../hooks/useJoinAlliance";
import { useCharacter } from "../hooks/useCharacter";
import { useAlliance } from "../hooks/useAlliance";
import { useAllianceMembers } from "../hooks/useAllianceMembers";
import { useOwnedAllianceCaps } from "../hooks/useOwnedAllianceCaps";
import { useGateActions } from "../hooks/useGateActions";
import { useAllianceIntel } from "../hooks/useAllianceIntel";

export default function ConnectedPage() {
  const { walletAddress, handleDisconnect, disconnect } = useConnection() as any;
  const displayAddress = walletAddress ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : '';

  const [allianceName, setAllianceName] = useState("");
  const [inviteOnly, setInviteOnly] = useState(false);
  const [selectedAllianceId, setSelectedAllianceId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("Discovery");

  // Intel State
  const [intelContent, setIntelContent] = useState("");
  const [intelVault, setIntelVault] = useState<any[]>([]);
  const [decryptedIntel, setDecryptedIntel] = useState<Record<string, string>>({});
  const [showIntelForm, setShowIntelForm] = useState(false);

  // Gate Config State
  const [gateTribeId, setGateTribeId] = useState<number>(0);
  const [gateExpiry, setGateExpiry] = useState<number>(3600000); // 1 hour default

  // Global Hooks
  const { createAlliance, isPending: isCreating, error: createError } = useCreateAlliance();
  const { data: alliances, isLoading: isLoadingAlliances, refetch: refetchAlliances } = useAllAlliances();
  const { joinAlliance, isPending: isJoining } = useJoinAlliance();
  const { characterObjectId } = useCharacter(walletAddress);
  const { data: ownedCaps } = useOwnedAllianceCaps();
  const { setGateAllianceConfig, isPending: isGatePending } = useGateActions();
  const { verifyIntelAccess } = useAllianceIntel();

  // Selected Alliance Hooks
  const { data: allianceData } = useAlliance(selectedAllianceId || undefined);
  const { data: members, isLoading: isLoadingMembers } = useAllianceMembers((allianceData as any)?.members?.id || (allianceData as any)?.members_table_id);

  const isMember = useMemo(() => 
    members?.some((m: any) => m.address === walletAddress),
    [members, walletAddress]
  );

  const ownerCap = useMemo(() => 
    ownedCaps?.find((cap: any) => cap.allianceId === selectedAllianceId || cap.alliance_id === selectedAllianceId),
    [ownedCaps, selectedAllianceId]
  );
  
  const isOwner = !!ownerCap;

  // Load simulated intel from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(`intel_vault_${selectedAllianceId}`);
    if (saved) setIntelVault(JSON.parse(saved));
    else setIntelVault([]);
    setDecryptedIntel({});
  }, [selectedAllianceId]);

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

  const handleSetGateConfig = async () => {
    const result = await setGateAllianceConfig({
      allianceId: gateTribeId,
      expiryDurationMs: gateExpiry
    });
    if (result) {
      alert("GATE_PROTOCOL_UPDATED: Jump permit requirements synchronized.");
    }
  };

  const handleCreateIntel = () => {
    if (!intelContent || !selectedAllianceId) return;
    
    // SEAL PATTERN: The ID must be prefixed with the Alliance Object ID
    // We simulate this by creating a hex ID that starts with the alliance ID
    const alliancePrefix = selectedAllianceId.replace('0x', '');
    const randomSuffix = Math.random().toString(16).slice(2, 10);
    const intelId = `0x${alliancePrefix}${randomSuffix}`;

    const newIntel = {
      id: intelId,
      creator: walletAddress,
      timestamp: Date.now(),
      // In a real dApp, this would be encrypted ciphertext stored on Walrus
      ciphertext: btoa(intelContent), 
    };

    const updatedVault = [newIntel, ...intelVault];
    setIntelVault(updatedVault);
    localStorage.setItem(`intel_vault_${selectedAllianceId}`, JSON.stringify(updatedVault));
    setIntelContent("");
    alert("INTEL_SEALED: Data is now governed by Alliance on-chain policy.");
  };

  const handleDecryptIntel = async (intel: any) => {
    // 1. Verify access via the Seal Contract (seal_approve_intel)
    const verification = await verifyIntelAccess(selectedAllianceId!, intel.id);
    
    if (verification.success) {
      // 2. Access granted! In real app, you'd fetch the key.
      // Here we just decode the "simulated" ciphertext.
      setDecryptedIntel(prev => ({
        ...prev,
        [intel.id]: atob(intel.ciphertext)
      }));
    } else {
      alert(`ACCESS_DENIED: ${verification.error || "Personnel not authorized for this resource."}`);
    }
  };

  return (
    <div className="bg-[#050505] text-[#e5e2e1] font-body selection:bg-red-500/30 selection:text-red-500 min-h-screen">
      <div 
        className="fixed inset-0 z-50 pointer-events-none opacity-[0.03]" 
        style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDqfeOQnw46WbyXfW_8dCVSXkIpBgRqSUqgQv1PkxX5w_iMk9dHLW-rURQZmmUlrCHEtYZUHxOmYz7XKw_9MEa_ziYGHrVQ5seIl33ejjNHIjhqavwwj2ud9mYFEmyuZRlnARhiS7CVeMq6NtcQhuKM3Xy9M_llipdVXB6JoBF0Yq9SxgorNP5d_tJtct5Uo6MdJvU4E80-DXRnTIjxy_4ytClW2whcyg1hiy5u5dRD0TH_C_HRlPfYXjFfip70P8uGoULo6ZGGlw')" }}
      ></div>

      <header className="fixed top-0 left-0 right-0 z-40 bg-[#050505] border-b border-red-900/20 flex justify-between items-center w-full px-6 py-4">
        <div className="flex items-center gap-4">
          <span className="text-2xl font-black tracking-tighter text-red-600 font-headline cursor-pointer" onClick={() => handleTabChange("Discovery")}>ALLIANCE_PROTOCOL</span>
        </div>
        <div className="flex items-center gap-6">
          <div className="hidden md:flex gap-8 items-center cursor-default">
            <span className="text-red-500 font-bold font-mono uppercase tracking-widest text-sm">STATUS: SECURE</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-red-600 font-mono text-xs">{displayAddress}</span>
            <span className="material-symbols-outlined text-red-600 cursor-pointer hover:bg-red-950/30 p-2" onClick={() => handleDisconnect ? handleDisconnect() : disconnect?.()}>logout</span>
            <span className="material-symbols-outlined text-red-600 cursor-pointer hover:bg-red-950/30 p-2" onClick={() => refetchAlliances()}>refresh</span>
          </div>
        </div>
      </header>

      <aside className="fixed left-0 top-0 h-full w-64 bg-[#0E0E0E] border-r border-red-900/10 flex flex-col pt-24 pb-6 px-4 z-30 hidden md:flex">
        <nav className="flex-1 space-y-2">
          <button onClick={() => handleTabChange("Discovery")} className={`w-full flex items-center gap-3 px-4 py-3 font-mono uppercase text-xs tracking-tight transition-all ${activeTab === "Discovery" ? "bg-red-600 text-black font-bold border-l-4 border-white" : "text-zinc-500 hover:text-red-400"}`}>
            <span className="material-symbols-outlined">explore</span> Discovery
          </button>
          <button disabled={!selectedAllianceId} onClick={() => handleTabChange("Dashboard")} className={`w-full flex items-center gap-3 px-4 py-3 font-mono uppercase text-xs tracking-tight transition-all ${!selectedAllianceId ? "opacity-30" : activeTab === "Dashboard" ? "bg-red-600 text-black font-bold border-l-4 border-white" : "text-zinc-500 hover:text-red-400"}`}>
            <span className="material-symbols-outlined">grid_view</span> Dashboard
          </button>
          <button disabled={!selectedAllianceId} onClick={() => handleTabChange("Intel")} className={`w-full flex items-center gap-3 px-4 py-3 font-mono uppercase text-xs tracking-tight transition-all ${!selectedAllianceId ? "opacity-30" : activeTab === "Intel" ? "bg-red-600 text-black font-bold border-l-4 border-white" : "text-zinc-500 hover:text-red-400"}`}>
            <span className="material-symbols-outlined">visibility_off</span> Encrypted_Intel
          </button>
          <button onClick={() => handleTabChange("Gates")} className={`w-full flex items-center gap-3 px-4 py-3 font-mono uppercase text-xs tracking-tight transition-all ${activeTab === "Gates" ? "bg-red-600 text-black font-bold border-l-4 border-white" : "text-zinc-500 hover:text-red-400"}`}>
            <span className="material-symbols-outlined">door_open</span> Gates
          </button>
        </nav>
      </aside>

      <main className="md:ml-64 pt-24 h-screen overflow-y-auto px-6 pb-12">
        <div className="max-w-6xl mx-auto space-y-12">
          
          {activeTab === "Discovery" && (
            <div className="space-y-12 animate-in fade-in duration-500">
              <section className="flex flex-col gap-2">
                <h1 className="text-5xl font-black font-headline text-white tracking-tighter uppercase">FORGE_ALLIANCE</h1>
                <div className="h-1 w-32 bg-red-600"></div>
              </section>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8 bg-[#0E0E0E] p-8 shadow-[inset_1px_1px_0_0_rgba(175,135,131,0.2)]">
                  <h2 className="text-xl font-headline font-bold text-red-500 mb-8 flex items-center gap-2"><span className="w-2 h-2 bg-red-600"></span> CREATE_ALLIANCE_SHELL</h2>
                  <div className="space-y-6">
                    <input className="w-full bg-[#131313] border-none text-red-500 font-mono p-4 uppercase" placeholder="ENTER_NAME_" value={allianceName} onChange={(e) => setAllianceName(e.target.value)} />
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-4">
                        <span className="text-[10px] font-mono text-zinc-500 uppercase">INVITE_ONLY</span>
                        <input type="checkbox" checked={inviteOnly} onChange={(e) => setInviteOnly(e.target.checked)} className="accent-red-600 w-5 h-5" />
                      </div>
                      <button onClick={handleCreate} disabled={isCreating || !allianceName} className="bg-red-600 text-black px-10 py-4 font-headline font-black text-sm tracking-widest hover:bg-white transition-colors">{isCreating ? "INITIALIZING..." : "CREATE_ALLIANCE"}</button>
                    </div>
                  </div>
                </div>
              </div>

              <section className="space-y-6">
                <h2 className="text-2xl font-headline font-black text-white uppercase tracking-tight">ACTIVE_ALLIANCES</h2>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-[#0E0E0E] text-left border-b border-red-900/20">
                        <th className="p-4 text-[10px] font-mono text-zinc-500 uppercase">ALLIANCE_NAME</th>
                        <th className="p-4 text-[10px] font-mono text-zinc-500 uppercase">MEMBERS</th>
                        <th className="p-4 text-[10px] font-mono text-zinc-500 uppercase">ACCESS</th>
                        <th className="p-4 text-[10px] font-mono text-zinc-500 uppercase text-right"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-red-900/10">
                      {alliances?.map((a) => (
                        <tr key={a.id} className="hover:bg-red-950/10 transition-colors">
                          <td className="p-4 font-mono text-red-500 text-sm cursor-pointer hover:underline" onClick={() => { setSelectedAllianceId(a.id); setActiveTab("Dashboard"); }}>{a.name}</td>
                          <td className="p-4 font-mono text-zinc-300 text-sm">{a.memberCount}</td>
                          <td className="p-4">
                            <span className={`text-[10px] font-mono px-2 py-0.5 border ${a.inviteOnly ? "border-red-900 text-red-900" : "border-green-900 text-green-500"}`}>
                              {a.inviteOnly ? "INVITE_ONLY" : "PUBLIC"}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <button onClick={() => handleJoin(a.id)} disabled={isJoining || a.inviteOnly} className="text-xs font-mono text-red-500 hover:text-red-400 uppercase">{isJoining ? "SYNCING..." : "JOIN_NODE_>"}</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {activeTab === "Dashboard" && selectedAllianceId && (
            <div className="space-y-12 animate-in fade-in duration-500">
              <section className="flex flex-col gap-2">
                <h1 className="text-5xl font-black font-headline text-white tracking-tighter uppercase">{allianceData?.name || "ALLIANCE"}</h1>
                <p className="text-sm text-zinc-500 font-mono uppercase">ID: {selectedAllianceId}</p>
              </section>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[#0E0E0E] p-6 border-l-2 border-red-600">
                  <p className="text-[10px] font-mono text-zinc-500 uppercase mb-2">Personnel</p>
                  <p className="text-3xl font-headline font-black text-white">{allianceData?.member_count || "0"}</p>
                </div>
                <div className="bg-[#0E0E0E] p-6 border-l-2 border-[#39FF14]">
                  <p className="text-[10px] font-mono text-zinc-500 uppercase mb-2">My_Status</p>
                  <p className="text-3xl font-headline font-black text-white">{isOwner ? "OWNER" : isMember ? "MEMBER" : "EXTERNAL"}</p>
                </div>
                <div className="bg-[#0E0E0E] p-6 border-l-2 border-red-600">
                  <p className="text-[10px] font-mono text-zinc-500 uppercase mb-2">Treasury</p>
                  <p className="text-3xl font-headline font-black text-red-500">{(Number(allianceData?.treasury || 0) / 1_000_000_000).toFixed(2)} SUI</p>
                </div>
              </div>

              <div className="bg-[#0E0E0E] border border-red-900/10">
                <div className="p-4 border-b border-red-900/10 bg-black/40"><h3 className="font-headline font-bold text-red-500 uppercase text-sm">Personnel_Manifest</h3></div>
                <table className="w-full">
                  <tbody className="divide-y divide-red-900/5">
                    {members?.map((m: any) => (
                      <tr key={m.address}>
                        <td className="p-4 font-mono text-xs text-zinc-300">{m.address}</td>
                        <td className="p-4 text-right"><span className="text-[10px] font-mono px-2 py-0.5 border border-zinc-700 text-zinc-500 uppercase">{m.role === 2 ? "OWNER" : m.role === 1 ? "OFFICER" : "MEMBER"}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "Intel" && selectedAllianceId && (
            <div className="space-y-12 animate-in fade-in duration-500">
              <section className="flex flex-col gap-2">
                <div className="flex justify-between items-end">
                  <div>
                    <h1 className="text-5xl font-black font-headline text-white tracking-tighter uppercase">ENCRYPTED_INTEL_VAULT</h1>
                    <div className="h-1 w-32 bg-red-600"></div>
                  </div>
                  <button 
                    onClick={() => {
                      if (!isMember) {
                        alert("UNAUTHORIZED_ACCESS: Only verified alliance members can initialize intel transmissions.");
                        return;
                      }
                      setShowIntelForm(!showIntelForm);
                    }}
                    className={`px-6 py-3 font-mono font-bold text-xs uppercase transition-all ${
                      !isMember 
                        ? "bg-zinc-900 text-zinc-600 border border-zinc-800 cursor-not-allowed" 
                        : (showIntelForm ? "bg-white text-black" : "bg-red-600 text-black hover:bg-white")
                    }`}
                  >
                    {!isMember ? "[ ACCESS_LOCKED ]" : (showIntelForm ? "[ CLOSE_TERMINAL ]" : "[ CREATE_NEW_INTEL ]")}
                  </button>
                </div>
                <p className="text-sm text-zinc-500 font-mono mt-4 max-w-2xl uppercase">PROTECTED BY SUI SEAL. ONLY AUTHORIZED PERSONNEL IN NAMESPACE {selectedAllianceId.slice(0,10)}... CAN DECRYPT.</p>
              </section>

              {/* Intel Creation Form (Members Only) */}
              {isMember && showIntelForm && (
                <div className="bg-[#0E0E0E] p-8 border border-[#39FF14]/30 shadow-[inset_0_0_20px_rgba(57,255,20,0.05)] animate-in slide-in-from-top duration-300">
                  <h3 className="text-sm font-headline font-black text-[#39FF14] uppercase mb-6 flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm">terminal</span> INITIALIZING_SECURE_TRANSMISSION...
                  </h3>
                  <div className="space-y-4">
                    <textarea 
                      className="w-full bg-[#0A0A0A] border border-[#39FF14]/20 text-[#39FF14] font-mono p-4 h-32 focus:outline-none focus:border-[#39FF14] placeholder:text-zinc-800 uppercase"
                      placeholder="ENTER_SENSITIVE_DATA_ (COORDINATES, FLEET_POSITIONS, STRATEGIC_PLANS)..."
                      value={intelContent}
                      onChange={(e) => setIntelContent(e.target.value)}
                    />
                    <div className="flex justify-between items-center">
                      <div className="space-y-1">
                        <p className="text-[9px] font-mono text-zinc-600 uppercase">GATING_PROTOCOL: SEAL_ALLIANCE_MEMBERSHIP</p>
                        <p className="text-[9px] font-mono text-[#39FF14]/40 uppercase">ENCRYPTION_STANDARD: IBE_THRESHOLD_256</p>
                      </div>
                      <button 
                        onClick={() => { handleCreateIntel(); setShowIntelForm(false); }}
                        disabled={!intelContent}
                        className="bg-[#39FF14] text-black px-10 py-3 font-mono font-bold text-xs hover:bg-white transition-colors"
                      >
                        [ SEAL_AND_TRANSMIT ]
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Intel List */}
              <div className="space-y-6">
                <h2 className="text-xl font-headline font-black text-white uppercase tracking-tight">STORED_RESOURCES</h2>
                <div className="grid grid-cols-1 gap-4">
                  {intelVault.length > 0 ? intelVault.map((intel) => (
                    <div key={intel.id} className="bg-[#0E0E0E] border border-zinc-900 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-red-600 text-sm">lock</span>
                          <span className="text-[10px] font-mono text-zinc-500 uppercase">RESOURCE_ID:</span>
                          <span className="text-[10px] font-mono text-red-500">{intel.id.slice(0, 20)}...</span>
                        </div>
                        {decryptedIntel[intel.id] ? (
                          <div className="bg-red-950/10 border-l-2 border-[#39FF14] p-4 mt-4 animate-in slide-in-from-left duration-300">
                            <p className="text-sm font-mono text-white whitespace-pre-wrap">{decryptedIntel[intel.id]}</p>
                          </div>
                        ) : (
                          <div className="flex items-center gap-4">
                            <p className="text-xs font-mono text-zinc-600 italic tracking-tighter">[ DATA_ENCRYPTED_VIA_SEAL_PATTERN ]</p>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <span className="text-[9px] font-mono text-zinc-700 uppercase">CREATED: {new Date(intel.timestamp).toLocaleString()}</span>
                        {!decryptedIntel[intel.id] && (
                          <button 
                            onClick={() => handleDecryptIntel(intel)}
                            className="text-[10px] font-mono bg-white text-black px-4 py-2 font-bold hover:bg-red-600 hover:text-white transition-all uppercase"
                          >
                            [ REQUEST_DECRYPTION_KEY ]
                          </button>
                        )}
                      </div>
                    </div>
                  )) : (
                    <div className="p-12 text-center border border-dashed border-zinc-900">
                      <p className="text-xs font-mono text-zinc-700 uppercase">NO_INTELLIGENCE_RESOURCES_DETECTED_IN_THIS_SECTOR</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === "Gates" && (
            <div className="space-y-12 animate-in fade-in duration-500">
              <section className="flex flex-col gap-2"><h1 className="text-5xl font-black font-headline text-white tracking-tighter uppercase">GATE_PROTOCOL</h1></section>
              <div className="bg-[#0E0E0E] p-8 border border-red-900/20">
                <h2 className="text-xl font-headline font-bold text-red-500 mb-8 uppercase">Configure_Gate_Access</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono text-zinc-500 uppercase">TRIBE_ID</label>
                    <input className="w-full bg-[#131313] border-none text-red-500 font-mono p-4" type="number" value={gateTribeId} onChange={(e) => setGateTribeId(Number(e.target.value))} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono text-zinc-500 uppercase">EXPIRY_MS</label>
                    <input className="w-full bg-[#131313] border-none text-red-500 font-mono p-4" type="number" value={gateExpiry} onChange={(e) => setGateExpiry(Number(e.target.value))} />
                  </div>
                </div>
                <button onClick={handleSetGateConfig} disabled={isGatePending} className="w-full bg-red-600 text-black py-4 font-bold uppercase hover:bg-white transition-colors">{isGatePending ? "SYNCHRONIZING..." : "UPDATE_GATE_AUTHORIZATION"}</button>
              </div>
            </div>
          )}

          <section className="bg-black/50 p-6 border border-zinc-900 font-mono text-[10px] text-zinc-600 space-y-2 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2 opacity-20">
              <span className="material-symbols-outlined text-sm">terminal</span>
            </div>
            <p>// INITIALIZING_ALLIANCE_PROTOCOL_MODULES...</p>
            <p>// LOADING_CORE::ALLIANCE_SHELL_V1.0.4</p>
            <p>// ESTABLISHING_SECURE_LINK::{activeTab.toUpperCase()}</p>
            <div className="pl-4 text-zinc-500 mt-2">
              <p>/**</p>
              <p> * @dev Sector Sync Manifest</p>
              <p> * @status {selectedAllianceId ? "LINKED" : "SCANNING"}</p>
              <p> * @node_id {selectedAllianceId || "BROADCAST_MODE"}</p>
              <p> */</p>
              <p className="text-red-500/60 font-bold">NODE_STATE: SYNCHRONIZED</p>
            </div>
            <p className="mt-2 animate-pulse text-red-900/40">{'>'} SYSTEM_LOG: NO_BREACH_DETECTED. SECTOR_STABLE.</p>
          </section>
        </div>
      </main>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#0E0E0E] border-t border-red-900/20 flex justify-around p-4 z-40">
        <span className="material-symbols-outlined text-red-600" onClick={() => setActiveTab("Discovery")}>explore</span>
        <span className="material-symbols-outlined text-zinc-500" onClick={() => setActiveTab("Dashboard")}>grid_view</span>
        <span className="material-symbols-outlined text-zinc-500" onClick={() => setActiveTab("Intel")}>visibility_off</span>
        <span className="material-symbols-outlined text-zinc-500" onClick={() => setActiveTab("Gates")}>terminal</span>
      </nav>
    </div>
  );
}
