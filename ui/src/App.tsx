import { useState, useEffect, useRef } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
  Cell,
} from "recharts";
import { Server, Cpu, HardDrive, Zap, Database, Activity, CheckCircle2, Clock, Play, RotateCcw, ChevronRight } from "lucide-react";

// ─── Data model ────────────────────────────────────────────────────────────────

const HOSTS = [
  {
    id: 0,
    ram: 8192,
    storage: 1000000,
    bandwidth: 10000,
    cores: [1000, 1000],
    vmIds: [0, 2, 4],
  },
  {
    id: 1,
    ram: 8192,
    storage: 1000000,
    bandwidth: 10000,
    cores: [1200, 1200],
    vmIds: [1, 3],
  },
];

const VMS = [
  { id: 0, name: "Patient Registration", mips: 300, ram: 1024, bw: 1000, color: "#3b82f6", tag: "REG" },
  { id: 1, name: "Appointment System", mips: 350, ram: 1024, bw: 1000, color: "#22c55e", tag: "APT" },
  { id: 2, name: "Laboratory System", mips: 500, ram: 1024, bw: 1000, color: "#ef4444", tag: "LAB" },
  { id: 3, name: "Billing System", mips: 400, ram: 1024, bw: 1000, color: "#f97316", tag: "BIL" },
  { id: 4, name: "Database & Backup", mips: 600, ram: 1024, bw: 1000, color: "#a855f7", tag: "DB" },
];

const CLOUDLETS_DEF = [
  { id: 0, task: "Patient Registration", length: 30000, vmId: 0 },
  { id: 1, task: "Appointment Scheduling", length: 40000, vmId: 1 },
  { id: 2, task: "Laboratory Blood Test", length: 70000, vmId: 2 },
  { id: 3, task: "Pharmacy Billing", length: 50000, vmId: 3 },
  { id: 4, task: "Medical Record Update", length: 60000, vmId: 4 },
  { id: 5, task: "Emergency Processing", length: 80000, vmId: 2 },
  { id: 6, task: "Database Backup", length: 90000, vmId: 4 },
  { id: 7, task: "Lab Report Generation", length: 45000, vmId: 2 },
  { id: 8, task: "Insurance Verification", length: 35000, vmId: 3 },
  { id: 9, task: "Patient Discharge", length: 30000, vmId: 0 },
];

// Pre-compute execution timeline per VM (space-shared: sequential)
function computeTimeline() {
  const vmCursor: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 };
  return CLOUDLETS_DEF.map((c) => {
    const vm = VMS[c.vmId];
    const execTime = parseFloat((c.length / vm.mips).toFixed(2));
    const start = vmCursor[c.vmId];
    const finish = parseFloat((start + execTime).toFixed(2));
    vmCursor[c.vmId] = finish;
    return { ...c, execTime, start, finish };
  });
}

const TIMELINE = computeTimeline();
const TOTAL_SIM_TIME = Math.max(...TIMELINE.map((t) => t.finish));

// ─── Sub-components ────────────────────────────────────────────────────────

function MonoBadge({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <span
      className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded"
      style={{ background: color + "22", color: color, border: `1px solid ${color}44` }}
    >
      {children}
    </span>
  );
}

function StatusDot({ active }: { active: boolean }) {
  return (
    <span className="relative flex h-2 w-2">
      {active && (
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-60" />
      )}
      <span
        className={`relative inline-flex rounded-full h-2 w-2 ${active ? "bg-cyan-400" : "bg-slate-600"}`}
      />
    </span>
  );
}

function VMCard({
  vm,
  activeCloudlets,
  simRunning,
}: {
  vm: typeof VMS[0];
  activeCloudlets: number[];
  simRunning: boolean;
}) {
  const busy = simRunning && activeCloudlets.length > 0;
  return (
    <div
      className="rounded p-3 border transition-all duration-300"
      style={{
        background: vm.color + "0d",
        borderColor: busy ? vm.color + "55" : vm.color + "22",
        boxShadow: busy ? `0 0 12px ${vm.color}22` : "none",
      }}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <StatusDot active={busy} />
          <span className="font-mono text-[10px] font-semibold" style={{ color: vm.color }}>
            VM-{vm.id}
          </span>
        </div>
        <MonoBadge color={vm.color}>{vm.tag}</MonoBadge>
      </div>
      <p className="text-[11px] font-medium text-slate-300 mb-2 leading-tight">{vm.name}</p>
      <div className="grid grid-cols-3 gap-1">
        {[
          { label: "MIPS", value: vm.mips },
          { label: "RAM", value: `${vm.ram}MB` },
          { label: "BW", value: `${vm.bw}` },
        ].map(({ label, value }) => (
          <div key={label} className="text-center">
            <p className="font-mono text-[9px] text-slate-500 uppercase">{label}</p>
            <p className="font-mono text-[11px] font-semibold text-slate-300">{value}</p>
          </div>
        ))}
      </div>
      {activeCloudlets.length > 0 && (
        <div className="mt-2 pt-2 border-t border-slate-700/50">
          <p className="font-mono text-[9px] text-slate-500 mb-1">ACTIVE TASKS</p>
          <div className="flex flex-wrap gap-1">
            {activeCloudlets.map((cid) => (
              <span
                key={cid}
                className="font-mono text-[9px] px-1.5 py-0.5 rounded"
                style={{ background: vm.color + "33", color: vm.color }}
              >
                CL-{cid}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function HostCard({
  host,
  vmActiveMap,
  simRunning,
}: {
  host: typeof HOSTS[0];
  vmActiveMap: Record<number, number[]>;
  simRunning: boolean;
}) {
  const utilization = host.vmIds.reduce((acc, vmId) => {
    const vm = VMS[vmId];
    return acc + vm.mips;
  }, 0);
  const maxMips = host.cores.reduce((a, b) => a + b, 0);
  const utilPct = Math.round((utilization / maxMips) * 100);

  return (
    <div className="rounded-lg border border-slate-700/60 bg-slate-900/40 p-4 flex-1 min-w-0">
      {/* Host Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-md bg-slate-800 border border-slate-700 flex items-center justify-center">
            <Server size={14} className="text-cyan-400" />
          </div>
          <div>
            <p className="font-mono text-xs font-semibold text-slate-200">HOST-{host.id}</p>
            <p className="font-mono text-[9px] text-slate-500">Physical Machine</p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-mono text-[10px] text-slate-400">{utilPct}% CPU</p>
          <div className="w-16 h-1 bg-slate-800 rounded-full mt-1">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${utilPct}%`,
                background: utilPct > 70 ? "#ef4444" : "#06b6d4",
              }}
            />
          </div>
        </div>
      </div>

      {/* Host specs */}
      <div className="grid grid-cols-4 gap-2 mb-3 pb-3 border-b border-slate-800">
        {[
          { icon: <Cpu size={10} />, label: "Cores", value: `${host.cores.length}x${host.cores[0]}` },
          { icon: <Activity size={10} />, label: "RAM", value: "8192MB" },
          { icon: <HardDrive size={10} />, label: "Storage", value: "1TB" },
          { icon: <Zap size={10} />, label: "BW", value: `${host.bandwidth}` },
        ].map(({ icon, label, value }) => (
          <div key={label} className="text-center">
            <div className="flex items-center justify-center gap-0.5 text-slate-500 mb-0.5">
              {icon}
              <span className="font-mono text-[8px] uppercase">{label}</span>
            </div>
            <p className="font-mono text-[10px] font-semibold text-slate-300">{value}</p>
          </div>
        ))}
      </div>

      {/* VMs */}
      <p className="font-mono text-[9px] text-slate-500 uppercase tracking-widest mb-2">
        Virtual Machines ({host.vmIds.length})
      </p>
      <div className="grid grid-cols-1 gap-2">
        {host.vmIds.map((vmId) => (
          <VMCard
            key={vmId}
            vm={VMS[vmId]}
            activeCloudlets={vmActiveMap[vmId] || []}
            simRunning={simRunning}
          />
        ))}
      </div>
    </div>
  );
}

function CloudletRow({
  cloudlet,
  status,
  result,
}: {
  cloudlet: typeof CLOUDLETS_DEF[0];
  status: "idle" | "running" | "done";
  result?: typeof TIMELINE[0];
}) {
  const vm = VMS[cloudlet.vmId];
  const statusColors = {
    idle: "text-slate-500",
    running: "text-amber-400",
    done: "text-emerald-400",
  };
  const statusLabels = {
    idle: "QUEUED",
    running: "RUNNING",
    done: "SUCCESS",
  };

  return (
    <div
      className={`flex items-center gap-3 p-2.5 rounded border transition-all duration-300 ${
        status === "running"
          ? "border-amber-400/30 bg-amber-400/5"
          : status === "done"
          ? "border-emerald-400/20 bg-emerald-400/5"
          : "border-slate-800 bg-slate-900/30"
      }`}
    >
      <div className="flex items-center gap-2 w-32 shrink-0">
        <span
          className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded"
          style={{ background: vm.color + "22", color: vm.color, border: `1px solid ${vm.color}33` }}
        >
          CL-{cloudlet.id}
        </span>
        <ChevronRight size={10} className="text-slate-600" />
        <span className="font-mono text-[10px]" style={{ color: vm.color }}>
          VM-{cloudlet.vmId}
        </span>
      </div>
      <p className="text-[11px] text-slate-400 flex-1 truncate">{cloudlet.task}</p>
      <span className="font-mono text-[10px] text-slate-500 w-16 text-right shrink-0">
        {(cloudlet.length / 1000).toFixed(0)}K MI
      </span>
      {result && status === "done" && (
        <span className="font-mono text-[10px] text-slate-400 w-16 text-right shrink-0">
          {result.finish.toFixed(1)}s
        </span>
      )}
      <span className={`font-mono text-[10px] font-semibold w-14 text-right shrink-0 ${statusColors[status]}`}>
        {statusLabels[status]}
      </span>
    </div>
  );
}

// ─── Main App ──────────────────────────────────────────────────────────────────

type SimState = "idle" | "running" | "done";

export default function App() {
  const [simState, setSimState] = useState<SimState>("idle");
  const [progress, setProgress] = useState(0); // 0–100
  const [completedIds, setCompletedIds] = useState<Set<number>>(new Set());
  const [activeTab, setActiveTab] = useState<"table" | "chart" | "timeline">("table");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const simTimeRef = useRef(0);

  const SIM_DURATION_MS = 8000; // 8s real time = TOTAL_SIM_TIME virtual seconds

  function startSim() {
    setSimState("running");
    setProgress(0);
    setCompletedIds(new Set());
    simTimeRef.current = 0;

    const tick = 100; // ms
    intervalRef.current = setInterval(() => {
      simTimeRef.current += tick;
      const pct = Math.min((simTimeRef.current / SIM_DURATION_MS) * 100, 100);
      const virtualTime = (pct / 100) * TOTAL_SIM_TIME;
      setProgress(pct);

      const newCompleted = new Set(
        TIMELINE.filter((t) => t.finish <= virtualTime).map((t) => t.id)
      );
      setCompletedIds(newCompleted);

      if (pct >= 100) {
        clearInterval(intervalRef.current!);
        setSimState("done");
        setCompletedIds(new Set(TIMELINE.map((t) => t.id)));
      }
    }, tick);
  }

  function resetSim() {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setSimState("idle");
    setProgress(0);
    setCompletedIds(new Set());
    simTimeRef.current = 0;
  }

  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current); }, []);

  // Compute virtual time from progress
  const virtualTime = (progress / 100) * TOTAL_SIM_TIME;

  // Active cloudlets per VM
  const vmActiveMap: Record<number, number[]> = { 0: [], 1: [], 2: [], 3: [], 4: [] };
  if (simState === "running") {
    TIMELINE.forEach((t) => {
      if (t.start <= virtualTime && t.finish > virtualTime) {
        vmActiveMap[t.vmId].push(t.id);
      }
    });
  }

  // Cloudlet statuses
  function getStatus(id: number): "idle" | "running" | "done" {
    if (completedIds.has(id)) return "done";
    const t = TIMELINE[id];
    if (simState === "running" && t.start <= virtualTime) return "running";
    return "idle";
  }

  // Chart data
  const execChartData = TIMELINE.map((t) => ({
    name: `CL-${t.id}`,
    task: t.task.split(" ").slice(0, 2).join(" "),
    execTime: parseFloat(t.execTime.toFixed(1)),
    vm: `VM-${t.vmId}`,
    color: VMS[t.vmId].color,
  }));

  const vmUtilData = VMS.map((vm) => {
    const tasks = TIMELINE.filter((t) => t.vmId === vm.id);
    const totalExec = tasks.reduce((a, t) => a + t.execTime, 0);
    const utilPct = Math.round((totalExec / TOTAL_SIM_TIME) * 100);
    return { name: `VM-${vm.id}`, label: vm.tag, utilization: utilPct, color: vm.color };
  });

  const timelineChartData = Array.from({ length: 10 }, (_, i) => {
    const t = TOTAL_SIM_TIME * ((i + 1) / 10);
    const done = TIMELINE.filter((c) => c.finish <= t).length;
    return { time: t.toFixed(0) + "s", completed: done, remaining: TIMELINE.length - done };
  });

  return (
    <div
      className="min-h-screen bg-background text-foreground overflow-auto"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur-sm">
        <div className="max-w-[1600px] mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
              <Database size={14} className="text-cyan-400" />
            </div>
            <div>
              <h1 className="text-sm font-semibold text-slate-100 leading-none">
                Hospital Private Cloud
              </h1>
              <p className="font-mono text-[10px] text-slate-500 mt-0.5">
                CloudSim · x86 · Xen · Linux
              </p>
            </div>
            <div className="ml-2 flex items-center gap-1.5 px-2 py-1 rounded border border-cyan-500/20 bg-cyan-500/5">
              <StatusDot active={simState === "running"} />
              <span className="font-mono text-[10px] text-cyan-400">
                {simState === "idle" ? "STANDBY" : simState === "running" ? "SIMULATING" : "COMPLETED"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {simState !== "idle" && (
              <div className="flex items-center gap-2">
                <div className="w-32 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-cyan-500 rounded-full transition-all duration-100"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span className="font-mono text-[10px] text-slate-400">{progress.toFixed(0)}%</span>
              </div>
            )}
            {simState === "idle" && (
              <button
                onClick={startSim}
                className="flex items-center gap-2 px-4 py-2 rounded-md bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-semibold text-xs transition-colors"
              >
                <Play size={12} />
                Run Simulation
              </button>
            )}
            {simState === "done" && (
              <button
                onClick={resetSim}
                className="flex items-center gap-2 px-4 py-2 rounded-md border border-slate-700 hover:border-slate-600 text-slate-300 font-medium text-xs transition-colors"
              >
                <RotateCcw size={12} />
                Reset
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Datacenter label */}
      <div className="max-w-[1600px] mx-auto px-6 pt-4">
        <div className="border border-dashed border-cyan-500/20 rounded-lg p-1.5 mb-4">
          <div className="flex items-center gap-2 px-2 pb-1.5 border-b border-dashed border-cyan-500/10">
            <span className="font-mono text-[9px] text-cyan-500/70 uppercase tracking-widest">
              Datacenter
            </span>
            <span className="font-mono text-[10px] text-cyan-400 font-semibold">
              Hospital_Private_Cloud
            </span>
            <span className="ml-auto font-mono text-[9px] text-slate-600">
              cost: $10.0/unit · {HOSTS.length} hosts · {VMS.length} VMs · {CLOUDLETS_DEF.length} cloudlets
            </span>
          </div>

          {/* Main grid */}
          <div className="grid grid-cols-[1fr_380px] gap-4 p-2 xl:grid-cols-[1fr_420px]">
            {/* Left: Infrastructure */}
            <div className="space-y-4 min-w-0">
              {/* Hosts */}
              <div>
                <p className="font-mono text-[9px] text-slate-500 uppercase tracking-widest mb-2 px-1">
                  Physical Hosts
                </p>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                  {HOSTS.map((host) => (
                    <HostCard
                      key={host.id}
                      host={host}
                      vmActiveMap={vmActiveMap}
                      simRunning={simState === "running"}
                    />
                  ))}
                </div>
              </div>

              {/* Cloudlet Flow */}
              <div>
                <div className="flex items-center justify-between mb-2 px-1">
                  <p className="font-mono text-[9px] text-slate-500 uppercase tracking-widest">
                    Cloudlet Execution Queue
                  </p>
                  <span className="font-mono text-[10px] text-slate-500">
                    {completedIds.size}/{CLOUDLETS_DEF.length} complete
                  </span>
                </div>
                <div className="space-y-1.5">
                  {CLOUDLETS_DEF.map((c) => (
                    <CloudletRow
                      key={c.id}
                      cloudlet={c}
                      status={getStatus(c.id)}
                      result={TIMELINE[c.id]}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Results Panel */}
            <div className="space-y-3">
              <div className="rounded-lg border border-slate-700/60 bg-slate-900/40 overflow-hidden">
                {/* Tab bar */}
                <div className="flex border-b border-slate-800">
                  {(["table", "chart", "timeline"] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`flex-1 py-2 font-mono text-[10px] uppercase tracking-wider transition-colors ${
                        activeTab === tab
                          ? "text-cyan-400 border-b border-cyan-400 bg-cyan-500/5"
                          : "text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      {tab === "table" ? "Results" : tab === "chart" ? "Exec Time" : "Timeline"}
                    </button>
                  ))}
                </div>

                {/* Table tab */}
                {activeTab === "table" && (
                  <div className="p-3">
                    <p className="font-mono text-[9px] text-slate-500 uppercase tracking-widest mb-3">
                      Simulation Output
                    </p>
                    {simState === "idle" ? (
                      <div className="text-center py-10">
                        <Play size={24} className="text-slate-700 mx-auto mb-2" />
                        <p className="text-xs text-slate-600">Run simulation to see results</p>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <div className="grid grid-cols-[40px_36px_60px_60px_56px] gap-1 px-2 mb-1">
                          {["ID", "VM", "Exec", "Finish", "Status"].map((h) => (
                            <p key={h} className="font-mono text-[8px] text-slate-600 uppercase">
                              {h}
                            </p>
                          ))}
                        </div>
                        {TIMELINE.map((t) => {
                          const done = completedIds.has(t.id);
                          const running =
                            simState === "running" &&
                            t.start <= virtualTime &&
                            t.finish > virtualTime;
                          return (
                            <div
                              key={t.id}
                              className={`grid grid-cols-[40px_36px_60px_60px_56px] gap-1 px-2 py-1.5 rounded text-[10px] transition-all duration-300 ${
                                running
                                  ? "bg-amber-400/10 border border-amber-400/20"
                                  : done
                                  ? "bg-emerald-400/5"
                                  : "opacity-40"
                              }`}
                            >
                              <span className="font-mono text-slate-400">CL-{t.id}</span>
                              <span
                                className="font-mono font-semibold"
                                style={{ color: VMS[t.vmId].color }}
                              >
                                {t.vmId}
                              </span>
                              <span className="font-mono text-slate-400">
                                {done || running ? `${t.execTime.toFixed(1)}s` : "—"}
                              </span>
                              <span className="font-mono text-slate-400">
                                {done ? `${t.finish.toFixed(1)}s` : running ? "..." : "—"}
                              </span>
                              <span
                                className={`font-mono font-semibold text-[9px] ${
                                  done
                                    ? "text-emerald-400"
                                    : running
                                    ? "text-amber-400"
                                    : "text-slate-600"
                                }`}
                              >
                                {done ? "SUCCESS" : running ? "RUN" : "WAIT"}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Exec Time chart */}
                {activeTab === "chart" && (
                  <div className="p-3">
                    <p className="font-mono text-[9px] text-slate-500 uppercase tracking-widest mb-3">
                      Execution Time per Cloudlet (seconds)
                    </p>
                    <ResponsiveContainer width="100%" height={240}>
                      <BarChart data={execChartData} margin={{ top: 4, right: 4, bottom: 16, left: -16 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis
                          dataKey="name"
                          tick={{ fill: "#64748b", fontSize: 9, fontFamily: "JetBrains Mono" }}
                          axisLine={{ stroke: "#1e293b" }}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fill: "#64748b", fontSize: 9, fontFamily: "JetBrains Mono" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          contentStyle={{
                            background: "#0d1520",
                            border: "1px solid #1e3a5f",
                            borderRadius: 4,
                            fontSize: 11,
                            fontFamily: "JetBrains Mono",
                          }}
                          cursor={{ fill: "#06b6d411" }}
                          formatter={(v: number) => [`${v}s`, "Exec Time"]}
                        />
                        <Bar dataKey="execTime" radius={[3, 3, 0, 0]}>
                          {execChartData.map((entry, i) => (
                            <Cell key={i} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                    {/* VM utilization */}
                    <p className="font-mono text-[9px] text-slate-500 uppercase tracking-widest mt-4 mb-2">
                      VM Utilization
                    </p>
                    <div className="space-y-2">
                      {vmUtilData.map((vm) => (
                        <div key={vm.name} className="flex items-center gap-2">
                          <span className="font-mono text-[9px] w-10 shrink-0" style={{ color: vm.color }}>
                            {vm.label}
                          </span>
                          <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-1000"
                              style={{
                                width: `${simState !== "idle" ? vm.utilization : 0}%`,
                                background: vm.color,
                              }}
                            />
                          </div>
                          <span className="font-mono text-[9px] text-slate-500 w-8 text-right shrink-0">
                            {simState !== "idle" ? `${vm.utilization}%` : "—"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Timeline chart */}
                {activeTab === "timeline" && (
                  <div className="p-3">
                    <p className="font-mono text-[9px] text-slate-500 uppercase tracking-widest mb-3">
                      Task Completion Timeline
                    </p>
                    <ResponsiveContainer width="100%" height={220}>
                      <LineChart
                        data={timelineChartData}
                        margin={{ top: 4, right: 4, bottom: 16, left: -16 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis
                          dataKey="time"
                          tick={{ fill: "#64748b", fontSize: 9, fontFamily: "JetBrains Mono" }}
                          axisLine={{ stroke: "#1e293b" }}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fill: "#64748b", fontSize: 9, fontFamily: "JetBrains Mono" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          contentStyle={{
                            background: "#0d1520",
                            border: "1px solid #1e3a5f",
                            borderRadius: 4,
                            fontSize: 11,
                            fontFamily: "JetBrains Mono",
                          }}
                          cursor={{ stroke: "#06b6d433" }}
                        />
                        <Legend
                          wrapperStyle={{ fontSize: 9, fontFamily: "JetBrains Mono", color: "#64748b" }}
                        />
                        <Line
                          type="monotone"
                          dataKey="completed"
                          stroke="#22c55e"
                          strokeWidth={2}
                          dot={false}
                          name="Completed"
                        />
                        <Line
                          type="monotone"
                          dataKey="remaining"
                          stroke="#64748b"
                          strokeWidth={1.5}
                          strokeDasharray="4 2"
                          dot={false}
                          name="Remaining"
                        />
                      </LineChart>
                    </ResponsiveContainer>

                    {/* Summary stats */}
                    {simState !== "idle" && (
                      <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-800">
                        {[
                          { label: "Total Tasks", value: CLOUDLETS_DEF.length, color: "#94a3b8" },
                          { label: "Completed", value: completedIds.size, color: "#22c55e" },
                          {
                            label: "Sim Duration",
                            value: `${TOTAL_SIM_TIME.toFixed(0)}s`,
                            color: "#06b6d4",
                          },
                        ].map(({ label, value, color }) => (
                          <div key={label} className="text-center">
                            <p className="font-mono text-[8px] text-slate-600 uppercase mb-0.5">{label}</p>
                            <p className="font-mono text-base font-semibold" style={{ color }}>
                              {value}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Simulation info card */}
              <div className="rounded-lg border border-slate-700/60 bg-slate-900/40 p-3">
                <p className="font-mono text-[9px] text-slate-500 uppercase tracking-widest mb-3">
                  Infrastructure Summary
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Architecture", value: "x86", icon: <Cpu size={10} /> },
                    { label: "Virtualization", value: "Xen", icon: <Server size={10} /> },
                    { label: "Hosts", value: "2", icon: <HardDrive size={10} /> },
                    { label: "Total VMs", value: "5", icon: <Activity size={10} /> },
                    { label: "Cloudlets", value: "10", icon: <Zap size={10} /> },
                    { label: "Cost/Unit", value: "$10.0", icon: <CheckCircle2 size={10} /> },
                  ].map(({ label, value, icon }) => (
                    <div key={label} className="flex items-center gap-2">
                      <span className="text-cyan-500/60">{icon}</span>
                      <div>
                        <p className="font-mono text-[8px] text-slate-600 uppercase">{label}</p>
                        <p className="font-mono text-[11px] font-semibold text-slate-300">{value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {simState === "done" && (
                <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3 flex items-center gap-3">
                  <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-emerald-300">Simulation Complete</p>
                    <p className="font-mono text-[10px] text-emerald-600 mt-0.5">
                      All {CLOUDLETS_DEF.length} cloudlets executed successfully · {TOTAL_SIM_TIME.toFixed(1)}s total
                    </p>
                  </div>
                </div>
              )}

              {/* Clock */}
              {simState !== "idle" && (
                <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-3 flex items-center gap-3">
                  <Clock size={14} className="text-slate-500 shrink-0" />
                  <div className="flex-1">
                    <p className="font-mono text-[9px] text-slate-600 uppercase mb-1">Virtual Clock</p>
                    <div className="flex items-end gap-1">
                      <span className="font-mono text-2xl font-semibold text-cyan-400 leading-none">
                        {virtualTime.toFixed(1)}
                      </span>
                      <span className="font-mono text-xs text-slate-500 mb-0.5">
                        / {TOTAL_SIM_TIME.toFixed(1)}s
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-[9px] text-slate-600">Broker</p>
                    <p className="font-mono text-[10px] text-slate-400">Round Robin</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="max-w-[1600px] mx-auto px-6 py-3 border-t border-slate-800/50">
        <p className="font-mono text-[9px] text-slate-700 text-center uppercase tracking-widest">
          CloudSim Simulation · Hospital Private Cloud Datacenter · 2 Hosts · 5 VMs · 10 Cloudlets
        </p>
      </footer>
    </div>
  );
}
