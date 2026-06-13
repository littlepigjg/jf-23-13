import { useGameStore } from '../store/useGameStore';
import { getPlanet } from '../data/planets';
import { getInstalledModules, SLOT_COUNT } from '../data/modules';

export default function HUD() {
  const credits = useGameStore((s) => s.credits);
  const ship = useGameStore((s) => s.ship);
  const cargo = useGameStore((s) => s.cargo);
  const currentPlanetId = useGameStore((s) => s.currentPlanetId);
  const statistics = useGameStore((s) => s.statistics);
  const setView = useGameStore((s) => s.setView);

  const planet = getPlanet(currentPlanetId);
  const cargoUsed = cargo.reduce((sum, c) => sum + c.quantity, 0);
  const shieldPercent = (ship.currentShield / ship.maxShield) * 100;

  const shieldColor =
    shieldPercent > 60
      ? 'bg-neon-cyan'
      : shieldPercent > 30
      ? 'bg-neon-yellow'
      : 'bg-neon-red';

  const cargoPercent = (cargoUsed / ship.cargoCapacity) * 100;
  const cargoColor =
    cargoPercent > 90
      ? 'bg-neon-red'
      : cargoPercent > 70
      ? 'bg-neon-orange'
      : 'bg-neon-green';

  const installedModules = getInstalledModules(ship.slots);

  return (
    <div className="w-full h-[60px] panel flex items-center px-4 gap-6 flex-shrink-0">
      <div className="flex items-center gap-5 flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-lg">🪙</span>
          <span className="font-orbitron font-bold text-neon-yellow text-glow-yellow text-sm">
            ₵{credits.toLocaleString()}
          </span>
        </div>

        <div className="flex items-center gap-2 w-40">
          <span className="text-sm">🛡️</span>
          <div className="flex-1 h-3 rounded-full bg-space-800 border border-white/10 overflow-hidden">
            <div
              className={`h-full ${shieldColor} transition-all duration-300`}
              style={{ width: `${shieldPercent}%` }}
            />
          </div>
          <span className="text-xs font-mono text-slate-300 w-14 text-right tabular-nums">
            {ship.currentShield}/{ship.maxShield}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm">📦</span>
          <div className="flex items-center gap-1.5">
            <div className="w-24 h-3 rounded-full bg-space-800 border border-white/10 overflow-hidden">
              <div
                className={`h-full ${cargoColor} transition-all duration-300`}
                style={{ width: `${cargoPercent}%` }}
              />
            </div>
            <span className="text-xs font-mono text-slate-300 tabular-nums">
              {cargoUsed}/{ship.cargoCapacity}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm">⚔️</span>
          <span className="text-xs font-mono text-slate-300">
            击败海盗 <span className="text-neon-orange font-semibold">{statistics.piratesDefeated}</span>
          </span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-1 px-3 py-1 rounded-lg bg-space-800/50 border border-slate-700/50">
        <span className="text-[10px] font-mono font-bold text-slate-500 mr-1 tracking-wider">MODULES</span>
        {installedModules.length === 0 ? (
          <span className="text-xs text-slate-600 italic">空</span>
        ) : (
          installedModules.map((m, i) => (
            <div
              key={i}
              className="relative group cursor-help"
              title={`${m.name} · T${m.tier}\n${m.description}`}
            >
              <span className="text-lg">{m.icon}</span>
              <span className="absolute -bottom-0.5 -right-0.5 text-[8px] font-bold bg-space-900 text-white px-1 rounded border border-slate-600">
                T{m.tier}
              </span>
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-space-900 border border-slate-600 rounded-lg text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                <div className="font-bold text-white">{m.name} · T{m.tier}</div>
                <div className="text-slate-400 mt-0.5">{m.description}</div>
              </div>
            </div>
          ))
        )}
        {Array.from({ length: SLOT_COUNT - installedModules.length }, (_, i) => (
          <span key={`empty-${i}`} className="text-lg opacity-20">🔌</span>
        ))}
        <button
          onClick={() => setView('upgrade')}
          className="ml-2 px-2 py-0.5 text-[10px] font-bold text-neon-cyan border border-neon-cyan/40 rounded hover:bg-neon-cyan/10 transition"
        >
          管理
        </button>
      </div>

      <div className="flex items-center justify-center gap-2 px-4">
        <span className="text-sm">📍</span>
        <span className="font-orbitron font-semibold text-neon-cyan text-sm text-glow-cyan tracking-wide">
          {planet?.name ?? '未知星域'}
        </span>
      </div>

      <div className="flex items-center gap-2 justify-end flex-1 min-w-0">
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-neon-green opacity-60" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-neon-green" />
          </span>
          <span>存档已自动保存</span>
        </div>
      </div>
    </div>
  );
}
