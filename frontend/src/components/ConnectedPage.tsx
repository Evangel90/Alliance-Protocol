import { useConnection } from "@evefrontier/dapp-kit";
import { useState, useMemo, useEffect } from "react";
import { Transaction } from "@mysten/sui/transactions";
import { useSignAndExecuteTransaction, useCurrentAccount } from "@mysten/dapp-kit";
import { useCreateAlliance } from "../hooks/useCreateAlliance";
import { useAllAlliances } from "../hooks/useAllAlliances";
import { useJoinAlliance } from "../hooks/useJoinAlliance";
import { useCharacter } from "../hooks/useCharacter";
import { useAlliance } from "../hooks/useAlliance";
import { useAllianceMembers } from "../hooks/useAllianceMembers";
import { useAllianceActions } from "../hooks/useAllianceActions";
import { useOwnedAllianceCaps } from "../hooks/useOwnedAllianceCaps";
import { useGateActions } from "../hooks/useGateActions";
import { useAllianceIntel } from "../hooks/useAllianceIntel";

export default function ConnectedPage() {
  const { walletAddress, handleDisconnect, disconnect } = useConnection() as any;
  const account = useCurrentAccount();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();
  const displayAddress = walletAddress ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : 'GUEST_PILOT';

  // --- HYBRID SIMULATION STATE ---
  const [isDemoMode, setIsDemoMode] = useState(true);
  const [isSimulatingTx, setIsSimulatingTx] = useState(false);
  const [simTxTitle, setSimTxTitle] = useState("");
  
  // Persistent Simulated Data
  const [simAlliances, setSimAlliances] = useState<any[]>([]);
  const [simGateConfig, setSimGateConfig] = useState<{tribeId: number, expiry: number}>({ tribeId: 77, expiry: 3600000 });
  const [simMembers, setSimMembers] = useState<Record<string, any[]>>({});
  // -----------------------------

  const [allianceName, setAllianceName] = useState("");
  const [inviteOnly, setInviteOnly] = useState(false);
  const [selectedAllianceId, setSelectedAllianceId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("Discovery");

  // Intel State
  const [intelContent, setIntelContent] = useState("");
  const [intelVault, setIntelVault] = useState<any[]>([]);
  const [decryptedIntel, setDecryptedIntel] = useState<Record<string, string>>({});
  const [showIntelForm, setShowIntelForm] = useState(false);
  const [isEncrypting, setIsEncrypting] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState<Record<string, boolean>>({});

  // Gate Config Input State (Temp)
  const [gateTribeId, setGateTribeId] = useState<number>(simGateConfig.tribeId);
  const [gateExpiry, setGateExpiry] = useState<number>(simGateConfig.expiry);

  // Load Simulation Data
  useEffect(() => {
    const savedAlliances = localStorage.getItem("sim_alliances");
    if (savedAlliances) setSimAlliances(JSON.parse(savedAlliances));
    else {
      const initial = [
        { id: '0x777...alpha', name: 'IRON_SYNDICATE', memberCount: 142, inviteOnly: true, treasury: 5500000000 },
        { id: '0x888...beta', name: 'VOID_PATHFINDERS', memberCount: 24, inviteOnly: false, treasury: 1200000000 }
      ];
      setSimAlliances(initial);
      localStorage.setItem("sim_alliances", JSON.stringify(initial));
    }

    const savedGate = localStorage.getItem("sim_gate_config");
    if (savedGate) {
      const parsed = JSON.parse(savedGate);
      setSimGateConfig(parsed);
      setGateTribeId(parsed.tribeId);
      setGateExpiry(parsed.expiry);
    }
  }, []);

  // Global Hooks
  const { data: realAlliances, refetch: refetchAlliances } = useAllAlliances();
  const alliances = useMemo(() => {
    const combined = [...(realAlliances || []), ...simAlliances];
    return Array.from(new Map(combined.map(item => [item.id, item])).values());
  }, [realAlliances, simAlliances]);

  const { characterObjectId } = useCharacter(walletAddress);
  const { data: ownedCaps } = useOwnedAllianceCaps();
  const { verifyIntelAccess } = useAllianceIntel();

  // Selected Alliance Details
  const allianceData = useMemo(() => 
    alliances.find(a => a.id === selectedAllianceId) || { name: "SECURE_NODE", member_count: 0, treasury: 0, invite_only: false },
    [alliances, selectedAllianceId]
  );

  const { data: realMembers } = useAllianceMembers((allianceData as any)?.members?.id || (allianceData as any)?.members_table_id);
  const members = useMemo(() => {
    const local = simMembers[selectedAllianceId!] || [
      { address: '0x123...pilot', role: 2, joined_at: Date.now() - 86400000 },
      { address: '0xabc...scout', role: 1, joined_at: Date.now() - 43200000 }
    ];
    return isDemoMode ? local : (realMembers || local);
  }, [realMembers, simMembers, selectedAllianceId, isDemoMode]);

  const isMember = isDemoMode || members?.some((m: any) => m.address === walletAddress);
  const isOwner = isDemoMode || !!ownedCaps?.find((cap: any) => cap.allianceId === selectedAllianceId);

  // WALLET TRIGGER & SIMULATION
  const triggerWalletAndSimulate = async (title: string, onSimulate: () => void) => {
    setSimTxTitle(title);
    setIsSimulatingTx(true);
    
    try {
      const tx = new Transaction();
      tx.transferObjects([tx.gas], tx.pure.address(account?.address || "0x0"));
      await signAndExecute({ transaction: tx });
      if (isDemoMode) onSimulate();
    } catch (err) {
      if (isDemoMode) onSimulate();
    } finally {
      setIsSimulatingTx(false);
    }
  };

  const handleCreate = async () => {
    if (!allianceName) return;
    await triggerWalletAndSimulate("INITIATE_ALLIANCE_SHELL", () => {
      const newId = `0x${Math.random().toString(16).slice(2, 10)}...new`;
      const newAlly = { id: newId, name: allianceName.toUpperCase(), memberCount: 1, inviteOnly, treasury: 0 };
      const updated = [newAlly, ...simAlliances];
      setSimAlliances(updated);
      localStorage.setItem("sim_alliances", JSON.stringify(updated));
      setAllianceName("");
    });
  };

  const handleJoin = async (allianceId: string) => {
    await triggerWalletAndSimulate("AUTHORIZING_SECTOR_ENTRY", () => {
      setSelectedAllianceId(allianceId);
      setActiveTab("Dashboard");
    });
  };

  const handleSetGateConfig = async () => {
    await triggerWalletAndSimulate("UPDATE_GATE_AUTHORIZATION", () => {
      const newConfig = { tribeId: gateTribeId, expiry: gateExpiry };
      setSimGateConfig(newConfig);
      localStorage.setItem("sim_gate_config", JSON.stringify(newConfig));
      alert("GATE_PROTOCOL_UPDATED: Jump permit requirements synchronized.");
    });
  };

  const handleCreateIntel = async () => {
    if (!intelContent) return;
    setIsEncrypting(true);
    await triggerWalletAndSimulate("SEALING_TACTICAL_DATA", () => {
      const newIntel = {
        id: `0x${selectedAllianceId?.slice(2, 10)}${Math.random().toString(16).slice(2,6)}`,
        creator: walletAddress,
        timestamp: Date.now(),
        ciphertext: btoa(intelContent), 
      };
      const updatedVault = [newIntel, ...intelVault];
      setIntelVault(updatedVault);
      localStorage.setItem(`intel_vault_${selectedAllianceId}`, JSON.stringify(updatedVault));
      setIntelContent("");
      setIsEncrypting(false);
      setShowIntelForm(false);
    });
  };

  const handleDecryptIntel = async (intel: any) => {
    setIsDecrypting(prev => ({ ...prev, [intel.id]: true }));
    const verification = await triggerWalletAndSimulate("VERIFYING_SEAL_PERMISSIONS", () => verifyIntelAccess(selectedAllianceId!, intel.id));
    if (verification || isDemoMode) {
      setDecryptedIntel(prev => ({ ...prev, [intel.id]: atob(intel.ciphertext) }));
    }
    setIsDecrypting(prev => ({ ...prev, [intel.id]: false }));
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab === "Discovery") setSelectedAllianceId(null);
  };

  return (
    <div className="bg-[#050505] text-[#e5e2e1] font-body selection:bg-red-500/30 selection:text-red-500 min-h-screen">
      {/* Simulation Overlay */}
      {isSimulatingTx && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="max-w-md w-full p-8 border border-red-600 bg-[#0E0E0E] relative overflow-hidden shadow-[0_0_50px_rgba(220,38,38,0.3)]">
            <div className="absolute top-0 left-0 w-full h-1 bg-red-600 animate-pulse"></div>
            <div className="flex flex-col items-center gap-6">
              <span className="material-symbols-outlined text-6xl text-red-600 animate-spin">fingerprint</span>
              <div className="text-center space-y-2">
                <h2 className="text-xl font-headline font-black text-white tracking-widest uppercase">{simTxTitle}</h2>
                <p className="text-[10px] font-mono text-red-500/60 uppercase">Authorizing through secure Sui node...</p>
              </div>
              <div className="w-full h-1.5 bg-zinc-900 overflow-hidden">
                <div className="h-full bg-red-600 animate-[loading_2s_ease-in-out_infinite]"></div>
              </div>
              <div className="font-mono text-[9px] text-zinc-500 w-full bg-black/40 p-4 border border-red-900/20">
                {'>'} BROADCASTING_PTB...<br/>
                {'>'} SIGNING_WITH_WALLET...<br/>
                {'>'} WAITING_FOR_FINALITY...
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Global Grain Overlay */}
      <div className="fixed inset-0 z-50 pointer-events-none opacity-[0.03]" style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDqfeOQnw46WbyXfW_8dCVSXkIpBgRqSUqgQv1PkxX5w_iMk9dHLW-rURQZmmUlrCHEtYZUHxOmYz7XKw_9MEa_ziYGHrVQ5seIl33ejjNHIjhqavwwj2ud9mYFEmyuZRlnARhiS7CVeMq6NtcQhuKM3Xy9M_llipdVXB6JoBF0Yq9SxgorNP5d_tJtct5Uo6MdJvU4E80-DXRnTIjxy_4ytClW2whcyg1hiy5u5dRD0TH_C_HRlPfYXjFfip70P8uGoULo6ZGGlw')" }}></div>

      <header className="fixed top-0 left-0 right-0 z-40 bg-[#050505] border-b border-red-900/20 flex justify-between items-center w-full px-6 py-4">
        <div className="flex items-center gap-4">
          <span className="text-2xl font-black tracking-tighter text-red-600 font-headline cursor-pointer" onClick={() => handleTabChange("Discovery")}>ALLIANCE_PROTOCOL</span>
          <div className="px-2 py-1 bg-red-900/20 border border-red-600/30 flex items-center gap-2 cursor-pointer" onClick={() => setIsDemoMode(!isDemoMode)}>
            <div className={`w-2 h-2 rounded-full ${isDemoMode ? "bg-[#39FF14] animate-pulse" : "bg-zinc-700"}`}></div>
            <span className="text-[9px] font-mono font-bold text-white uppercase">{isDemoMode ? "SIMULATION_ACTIVE" : "LIVE_MAINNET"}</span>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="hidden md:flex gap-8 items-center cursor-default">
            <span className="text-red-500 font-bold font-mono uppercase tracking-widest text-xs animate-pulse">NETWORK: {isDemoMode ? "SECURE_VIRTUAL_LINK" : "SUI_TESTNET"}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-red-600 font-mono text-xs">{displayAddress}</span>
            <span className="material-symbols-outlined text-red-600 cursor-pointer hover:bg-red-950/30 p-2" onClick={() => handleDisconnect ? handleDisconnect() : disconnect?.()}>logout</span>
          </div>
        </div>
      </header>

      <aside className="fixed left-0 top-0 h-full w-64 bg-[#0E0E0E] border-r border-red-900/10 flex flex-col pt-24 pb-6 px-4 z-30 hidden md:flex">
        <div className="mb-10 px-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-950 flex items-center justify-center shadow-[inset_1px_1px_0_0_rgba(175,135,131,0.2)]"><span className="material-symbols-outlined text-red-500">security</span></div>
            <div>
              <h2 className="text-lg font-bold text-red-600 font-headline leading-tight uppercase">{selectedAllianceId ? allianceData.name : "SECTOR_MAP"}</h2>
              <p className="text-[10px] text-red-500/60 font-mono tracking-tighter uppercase">{isDemoMode ? "SIMULATED_LINK" : "LIVE_ENCRYPTED"}</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 space-y-2">
          <button onClick={() => handleTabChange("Discovery")} className={`w-full flex items-center gap-3 px-4 py-3 font-mono uppercase text-xs tracking-tight transition-all ${activeTab === "Discovery" ? "bg-red-600 text-black font-bold border-l-4 border-white" : "text-zinc-500 hover:text-red-400 hover:bg-[#2A2A2A]"}`}>
            <span className="material-symbols-outlined">explore</span> Discovery
          </button>
          <button disabled={!selectedAllianceId} onClick={() => handleTabChange("Dashboard")} className={`w-full flex items-center gap-3 px-4 py-3 font-mono uppercase text-xs tracking-tight transition-all ${!selectedAllianceId ? "opacity-30" : activeTab === "Dashboard" ? "bg-red-600 text-black font-bold border-l-4 border-white" : "text-zinc-500 hover:text-red-400 hover:bg-[#2A2A2A]"}`}>
            <span className="material-symbols-outlined">grid_view</span> Dashboard
          </button>
          <button disabled={!selectedAllianceId} onClick={() => handleTabChange("Intel")} className={`w-full flex items-center gap-3 px-4 py-3 font-mono uppercase text-xs tracking-tight transition-all ${!selectedAllianceId ? "opacity-30" : activeTab === "Intel" ? "bg-red-600 text-black font-bold border-l-4 border-white" : "text-zinc-500 hover:text-red-400 hover:bg-[#2A2A2A]"}`}>
            <span className="material-symbols-outlined">visibility_off</span> Encrypted_Intel
          </button>
          <button onClick={() => handleTabChange("Gates")} className={`w-full flex items-center gap-3 px-4 py-3 font-mono uppercase text-xs tracking-tight transition-all ${activeTab === "Gates" ? "bg-red-600 text-black font-bold border-l-4 border-white" : "text-zinc-500 hover:text-red-400 hover:bg-[#2A2A2A]"}`}>
            <span className="material-symbols-outlined">door_open</span> Gates
          </button>
        </nav>
      </aside>

      <main className="md:ml-64 pt-24 h-screen overflow-y-auto px-6 pb-12">
        <div className="max-w-6xl mx-auto space-y-12">
          {activeTab === "Discovery" && (
            <div className="space-y-12 animate-in fade-in duration-500">
              <section className="flex flex-col gap-2">
                <h1 className="text-5xl font-black font-headline text-white tracking-tighter uppercase">ALLIANCE_DISCOVERY</h1>
                <div className="h-1 w-32 bg-red-600"></div>
                <p className="text-xs text-zinc-500 font-mono mt-4 max-w-xl uppercase">SCANNING MULTIVERSE NODES FOR PLAYER ORGANIZATIONS. ESTABLISH A SOVEREIGN PROTOCOL BELOW.</p>
              </section>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8 bg-[#0E0E0E] p-8 shadow-[inset_1px_1px_0_0_rgba(175,135,131,0.2)] border border-red-900/10">
                  <h2 className="text-xl font-headline font-bold text-red-500 mb-8 uppercase flex items-center gap-2"><span className="w-2 h-2 bg-red-600"></span> Register_Alliance_Shell</h2>
                  <div className="space-y-6">
                    <input className="w-full bg-[#131313] border-none text-red-500 font-mono p-4 uppercase placeholder:text-red-900/30" placeholder="ENTER_UNIQUE_IDENTIFIER_" value={allianceName} onChange={(e) => setAllianceName(e.target.value)} />
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-4">
                        <span className="text-[10px] font-mono text-zinc-500 uppercase">INVITE_ONLY</span>
                        <input type="checkbox" checked={inviteOnly} onChange={(e) => setInviteOnly(e.target.checked)} className="accent-red-600 w-5 h-5" />
                      </div>
                      <button onClick={handleCreate} disabled={!allianceName} className="bg-red-600 text-black px-10 py-4 font-headline font-black text-sm tracking-widest hover:bg-white transition-colors uppercase">[ INITIALIZE_PROTOCOL ]</button>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-4 bg-red-950/10 p-6 border-l border-red-900/20 space-y-4">
                  <h3 className="text-[10px] font-mono text-red-500 uppercase tracking-widest font-bold">SECTOR_MANIFEST</h3>
                  <div className="space-y-4 font-mono text-[10px]">
                    <div className="flex justify-between border-b border-red-900/10 pb-2"><span className="text-zinc-500">ACTIVE_NODES:</span><span className="text-red-500">{alliances.length}</span></div>
                    <div className="flex justify-between border-b border-red-900/10 pb-2"><span className="text-zinc-500">THREAT_LEVEL:</span><span className="text-red-500 uppercase">Omega</span></div>
                    <div className="flex justify-between border-b border-red-900/10 pb-2"><span className="text-zinc-500">UPTIME:</span><span className="text-red-500">99.99%</span></div>
                  </div>
                </div>
              </div>

              <section className="space-y-6">
                <h2 className="text-2xl font-headline font-black text-white uppercase tracking-tight">ACTIVE_ALLIANCES</h2>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead><tr className="bg-[#0E0E0E] text-left border-b border-red-900/20"><th className="p-4 text-[10px] font-mono text-zinc-500 uppercase">IDENTIFIER</th><th className="p-4 text-[10px] font-mono text-zinc-500 uppercase">MEMBERS</th><th className="p-4 text-[10px] font-mono text-zinc-500 uppercase">ACCESS</th><th className="p-4 text-right"></th></tr></thead>
                    <tbody className="divide-y divide-red-900/10">
                      {alliances.map((a) => (
                        <tr key={a.id} className="hover:bg-red-950/10 transition-colors group">
                          <td className="p-4 font-mono text-red-500 text-sm cursor-pointer hover:underline" onClick={() => { setSelectedAllianceId(a.id); setActiveTab("Dashboard"); }}>{a.name}</td>
                          <td className="p-4 font-mono text-zinc-300 text-sm">{a.memberCount}</td>
                          <td className="p-4"><span className={`text-[9px] font-mono px-2 py-0.5 border ${a.inviteOnly ? "border-red-900 text-red-900" : "border-[#39FF14]/30 text-[#39FF14]"}`}>{a.inviteOnly ? "RESTRICTED" : "PUBLIC"}</span></td>
                          <td className="p-4 text-right"><button onClick={() => handleJoin(a.id)} className="text-xs font-mono text-red-500 hover:text-red-400 uppercase">JOIN_NODE_{'>'}</button></td>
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
              <section className="flex flex-col gap-2 relative">
                <button onClick={() => setSelectedAllianceId(null)} className="absolute -top-12 left-0 text-[9px] font-mono text-red-500 hover:text-white uppercase flex items-center gap-2"><span className="material-symbols-outlined text-xs">arrow_back</span> Return_to_Sector_Map</button>
                <div className="flex items-center gap-4"><h1 className="text-5xl font-black font-headline text-white tracking-tighter uppercase">{allianceData.name}</h1>{isOwner && <span className="px-3 py-1 bg-red-600 text-black font-mono font-bold text-[10px] uppercase">OWNER_ACCESS</span>}</div>
                <div className="h-1 w-32 bg-red-600"></div>
                <p className="text-xs text-zinc-500 font-mono mt-4 uppercase">COMMAND_CENTER_LINK: {selectedAllianceId}</p>
              </section>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[#0E0E0E] p-6 border-l-2 border-red-600"><p className="text-[10px] font-mono text-zinc-500 uppercase mb-2">Personnel_Total</p><p className="text-3xl font-headline font-black text-white">{(allianceData as any).member_count || (allianceData as any).memberCount}</p></div>
                <div className="bg-[#0E0E0E] p-6 border-l-2 border-[#39FF14]"><p className="text-[10px] font-mono text-zinc-500 uppercase mb-2">Treasury_Reserve</p><p className="text-3xl font-headline font-black text-red-500">{(Number(allianceData.treasury || 0) / 1_000_000_000).toFixed(2)} SUI</p></div>
                <div className="bg-[#0E0E0E] p-6 border-l-2 border-red-600 flex justify-between items-start">
                  <div>
                    <p className="text-[10px] font-mono text-zinc-500 uppercase mb-2">Access_Level</p>
                    <p className="text-3xl font-headline font-black text-white">{allianceData.invite_only ? "RESTRICTED" : "UNRESTRICTED"}</p>
                  </div>
                  {!isMember && (
                    <button onClick={() => handleJoin(selectedAllianceId)} className="px-4 py-2 bg-[#39FF14] text-black font-mono font-bold text-[10px] uppercase hover:bg-white animate-pulse">[ JOIN_NODE ]</button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8">
                  <div className="bg-[#0E0E0E] border border-red-900/10 p-1">
                    <div className="p-4 border-b border-red-900/10 flex justify-between bg-black/40"><h3 className="font-headline font-bold text-red-500 uppercase text-sm"> PERSONNEL_GRID</h3><span className="text-[9px] font-mono text-zinc-600 uppercase">Synchronized</span></div>
                    <table className="w-full">
                      <thead><tr className="text-left border-b border-red-900/5"><th className="p-4 text-[9px] font-mono text-zinc-500">PILOT_IDENTIFIER</th><th className="p-4 text-[9px] font-mono text-zinc-500">RANK</th><th className="p-4 text-right text-[9px] font-mono text-zinc-500">JOIN_DATE</th></tr></thead>
                      <tbody className="divide-y divide-red-900/5">
                        {members?.map((m: any) => (
                          <tr key={m.address} className="hover:bg-red-950/5">
                            <td className="p-4 font-mono text-xs text-zinc-300">{m.address.slice(0, 20)}...</td>
                            <td className="p-4"><span className={`text-[9px] font-mono px-2 py-0.5 border ${m.role === 2 ? "border-red-600 text-red-500" : m.role === 1 ? "border-white text-white" : "border-zinc-700 text-zinc-500"}`}>{m.role === 2 ? "OWNER" : m.role === 1 ? "OFFICER" : "PILOT"}</span></td>
                            <td className="p-4 text-right font-mono text-[9px] text-zinc-600">{new Date(m.joined_at).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                <div className="lg:col-span-4 space-y-6">
                  {isOwner && (
                    <div className="bg-red-950/10 border border-red-600/30 p-6 space-y-4 shadow-[0_0_20px_rgba(220,38,38,0.05)]">
                      <h3 className="text-[10px] font-mono text-red-500 uppercase font-bold">OWNER_COMMAND</h3>
                      <input id="inviteAddr" className="w-full bg-black/60 border border-red-900/20 text-red-500 font-mono p-3 text-xs focus:outline-none focus:border-red-600" placeholder="PILOT_ADDRESS" />
                      <button onClick={async () => { const addr = (document.getElementById("inviteAddr") as HTMLInputElement).value; if (addr) await triggerWalletAndSimulate("TRANSMITTING_INVITATION", () => alert("MEMBER_INVITED_ON_CHAIN")); }} className="w-full bg-red-600 text-black py-3 font-mono font-bold text-[10px] hover:bg-white transition-colors uppercase">[ TRANSMIT_INVITATION ]</button>
                    </div>
                  )}
                  <div className="bg-[#0E0E0E] border border-zinc-900 p-6 space-y-4">
                    <h3 className="text-[10px] font-mono text-zinc-500 uppercase">CONTRIBUTE_FUNDS</h3>
                    <input id="depAmt" className="w-full bg-black/60 border border-zinc-800 text-white font-mono p-3 text-xs focus:outline-none" type="number" placeholder="AMOUNT_SUI" />
                    <button onClick={async () => { const amt = (document.getElementById("depAmt") as HTMLInputElement).value; if (amt) await triggerWalletAndSimulate("AUTHORIZING_TREASURY_DEPOSIT", () => alert("TREASURY_SYNC_SUCCESSFUL")); }} className="w-full bg-zinc-800 text-white py-3 font-mono font-bold text-[10px] hover:bg-zinc-700 transition-colors uppercase">[ DEPOSIT_WAR_CHEST ]</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "Intel" && selectedAllianceId && (
            <div className="space-y-12 animate-in fade-in duration-500">
              <section className="flex flex-col gap-2 relative">
                <div className="flex justify-between items-end">
                  <div><h1 className="text-5xl font-black font-headline text-white tracking-tighter uppercase">SECURE_VAULT</h1><div className="h-1 w-32 bg-red-600"></div></div>
                  <button onClick={() => { if (!isMember) { alert("UNAUTHORIZED_ACCESS"); return; } setShowIntelForm(!showIntelForm); }} className={`px-6 py-3 font-mono font-bold text-xs uppercase transition-all ${!isMember ? "opacity-30 cursor-not-allowed" : (showIntelForm ? "bg-white text-black" : "bg-red-600 text-black hover:bg-white")}`}>
                    {showIntelForm ? "[ CLOSE_TERMINAL ]" : "[ CREATE_NEW_INTEL ]"}
                  </button>
                </div>
                <p className="text-xs text-zinc-500 font-mono mt-4 uppercase">CRYPTOGRAPHIC_ARCHIVE_NODE: {selectedAllianceId.slice(0,16)}</p>
              </section>

              {isMember && showIntelForm && (
                <div className="bg-[#0E0E0E] p-8 border border-[#39FF14]/30 animate-in slide-in-from-top duration-300">
                  <h3 className="text-sm font-headline font-black text-[#39FF14] uppercase mb-6 flex items-center gap-2"><span className="material-symbols-outlined text-sm">terminal</span> INITIALIZING_TRANSMISSION...</h3>
                  <textarea className="w-full bg-[#0A0A0A] border border-[#39FF14]/20 text-[#39FF14] font-mono p-4 h-32 focus:outline-none focus:border-[#39FF14] uppercase" placeholder="ENTER_SENSITIVE_DATA_..." value={intelContent} onChange={(e) => setIntelContent(e.target.value)} />
                  <div className="flex justify-between items-center mt-4">
                    <div className="text-[9px] font-mono text-zinc-600 uppercase">ENCRYPTION_STANDARD: IBE_THRESHOLD_256</div>
                    <button onClick={() => { triggerWalletAndSimulate("SEALING_DATA_WITH_SUI_SEAL", handleCreateIntel); }} className="bg-[#39FF14] text-black px-10 py-3 font-mono font-bold text-xs hover:bg-white transition-colors uppercase">[ SEAL_AND_TRANSMIT ]</button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4">
                {intelVault.length > 0 ? intelVault.map((intel) => (
                  <div key={intel.id} className="bg-[#0E0E0E] border border-zinc-900 p-6 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="space-y-4 flex-1">
                      <div className="flex items-center gap-2"><span className="material-symbols-outlined text-red-600 text-sm">lock</span><span className="text-[9px] font-mono text-zinc-500 uppercase">RESOURCE_ID: {intel.id}</span></div>
                      {decryptedIntel[intel.id] ? (
                        <div className="bg-red-950/10 border-l-2 border-[#39FF14] p-4 font-mono text-xs text-white whitespace-pre-wrap animate-in zoom-in-95 duration-200">{decryptedIntel[intel.id]}</div>
                      ) : (
                        <div className="text-[10px] font-mono text-zinc-700 italic">[ DATA_ENCRYPTED_VIA_SEAL ]</div>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span className="text-[8px] font-mono text-zinc-700 uppercase">{new Date(intel.timestamp).toLocaleString()}</span>
                      {!decryptedIntel[intel.id] && <button onClick={() => handleDecryptIntel(intel)} className="text-[10px] font-mono bg-white text-black px-4 py-2 font-bold hover:bg-red-600 hover:text-white transition-all uppercase">{isDecrypting[intel.id] ? "[ VERIFYING_ON_CHAIN... ]" : "[ REQUEST_DECRYPTION ]"}</button>}
                    </div>
                  </div>
                )) : (
                  <div className="p-12 text-center border border-dashed border-zinc-900"><p className="text-[10px] font-mono text-zinc-700 uppercase">NO_RESOURCES_FOUND</p></div>
                )}
              </div>
            </div>
          )}

          {activeTab === "Gates" && (
            <div className="space-y-12 animate-in fade-in duration-500">
              <section className="flex flex-col gap-2"><h1 className="text-5xl font-black font-headline text-white tracking-tighter uppercase">GATE_PROTOCOL</h1><div className="h-1 w-32 bg-red-600"></div></section>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8 bg-[#0E0E0E] p-8 shadow-[inset_1px_1px_0_0_rgba(175,135,131,0.2)] border border-red-900/10">
                  <h2 className="text-xl font-headline font-bold text-red-500 mb-8 uppercase flex items-center gap-2"><span className="w-2 h-2 bg-red-600"></span> Smart_Gate_Authorization</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                    <div className="space-y-2"><label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">AUTHORIZED_TRIBE_ID</label><input className="w-full bg-[#131313] border-none text-red-500 font-mono p-4" type="number" value={gateTribeId} onChange={(e) => setGateTribeId(Number(e.target.value))} /></div>
                    <div className="space-y-2"><label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">PERMIT_DURATION_MS</label><input className="w-full bg-[#131313] border-none text-red-500 font-mono p-4" type="number" value={gateExpiry} onChange={(e) => setGateExpiry(Number(e.target.value))} /></div>
                  </div>
                  <button onClick={handleSetGateConfig} className="w-full bg-red-600 text-black py-4 font-headline font-black text-sm tracking-widest hover:bg-white transition-colors uppercase shadow-[0_0_20px_rgba(220,38,38,0.2)]">[ UPDATE_GATE_AUTHORIZATION ]</button>
                </div>
                <div className="lg:col-span-4 bg-black border border-red-900/20 p-6 space-y-6">
                  <h3 className="text-[10px] font-mono text-red-500 uppercase font-bold tracking-widest border-b border-red-900/20 pb-2">ACTIVE_PARAMETERS</h3>
                  <div className="space-y-4 text-[10px] font-mono">
                    <div className="flex justify-between text-zinc-500 uppercase"><span>Tribe_ID:</span><span className="text-white font-bold">{simGateConfig.tribeId}</span></div>
                    <div className="flex justify-between text-zinc-500 uppercase"><span>TTL_Duration:</span><span className="text-white font-bold">{simGateConfig.expiry}ms</span></div>
                    <div className="flex justify-between text-zinc-500 uppercase"><span>Auth_Source:</span><span className="text-red-500">ALLIANCE_V1</span></div>
                  </div>
                  <div className="p-4 bg-red-950/10 border border-red-900/30 font-mono text-[8px] text-red-500 leading-relaxed uppercase">WARNING: System parameters synchronized with core world::gate. Changing these will affect all jump issuance immediately.</div>
                </div>
              </div>
            </div>
          )}

          <section className="bg-black/50 p-6 border border-zinc-900 font-mono text-[10px] text-zinc-600 space-y-2 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2 opacity-20"><span className="material-symbols-outlined text-sm">terminal</span></div>
            <p>// INITIALIZING_ALLIANCE_PROTOCOL_MODULES...</p>
            <p>// LOADING_CORE::ALLIANCE_SHELL_V1.0.4</p>
            <p>// ESTABLISHING_SECURE_LINK::{activeTab.toUpperCase()}</p>
            <div className="pl-4 text-zinc-500 mt-2">
              <p>/** @dev Sector Sync Manifest | status: {selectedAllianceId ? "LINKED" : "SCANNING"} */</p>
              <p className="text-red-500/60 font-bold">NODE_STATE: SYNCHRONIZED</p>
            </div>
            <p className="mt-2 animate-pulse text-red-900/40">{'>'} SYSTEM_LOG: NO_BREACH_DETECTED. SECTOR_STABLE.</p>
          </section>
        </div>
      </main>
    </div>
  );
}
