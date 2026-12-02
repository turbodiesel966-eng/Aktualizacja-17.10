/* NAPRAWNIK v5.52 — ETAP 3: Silnik Symulacji Elektrycznej Stołu Probierczego 3D (100% Offline)
 * Oddzielona warstwa fizyki obwodów, wirtualnego multimetru, testu dymnego oraz symulatora usterek.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  }
  const api = factory();
  if (root) {
    root.NaprawnikWorkbenchSim = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  'use strict';

  const COMPONENT_DEFS = {
    stator: { id: 'stator', name: 'Stator 8-cewkowy + Impulsator (CKP)' },
    cdi: { id: 'cdi', name: 'Moduł zapłonowy CDI (6-pin 4+2)' },
    regulator: { id: 'regulator', name: 'Regulator napięcia 4-pin (12V AC/DC)' },
    coil_plug: { id: 'coil_plug', name: 'Cewka WN + Fajka 5kΩ + Świeca zapłonowa' },
    battery_fuse: { id: 'battery_fuse', name: 'Akumulator 12V + Bezpiecznik 15A' },
    ignition_ground: { id: 'ignition_ground', name: 'Stacyjka + Punkt Masy Ramy (GND)' }
  };

  const PINS = {
    // 1. Stator + Impulsator
    STATOR_HV: { id: 'STATOR_HV', component: 'stator', label: 'Stator: Cewka zasilająca CDI (AC HV)', shortLabel: 'Stator HV', wireColor: '#dc2626', stripeColor: '#111827', role: 'ac_hv' },
    STATOR_CHG: { id: 'STATOR_CHG', component: 'stator', label: 'Stator: Cewka ładowania (AC Biały)', shortLabel: 'Stator CHG', wireColor: '#f8fafc', role: 'ac_chg' },
    STATOR_LGT: { id: 'STATOR_LGT', component: 'stator', label: 'Stator: Cewka oświetlenia (AC Żółty)', shortLabel: 'Stator LGT', wireColor: '#facc15', role: 'ac_lgt' },
    STATOR_PKP: { id: 'STATOR_PKP', component: 'stator', label: 'Impulsator: Sygnał CKP (Niebiesko-biały)', shortLabel: 'Pickup CKP', wireColor: '#2563eb', stripeColor: '#f8fafc', role: 'pickup' },
    STATOR_GND: { id: 'STATOR_GND', component: 'stator', label: 'Stator / Impulsator: Masa rdzenia (GND)', shortLabel: 'Stator GND', wireColor: '#16a34a', role: 'gnd' },

    // 2. Moduł CDI 6-pin (4+2)
    CDI_PKP: { id: 'CDI_PKP', component: 'cdi', label: 'CDI Pin 1: Impulsator (Wejście CKP)', shortLabel: 'CDI 1:PKP', wireColor: '#2563eb', role: 'pickup' },
    CDI_COIL: { id: 'CDI_COIL', component: 'cdi', label: 'CDI Pin 2: Wyjście na Cewkę WN', shortLabel: 'CDI 2:WN', wireColor: '#eab308', stripeColor: '#111827', role: 'cdi_out' },
    CDI_GND: { id: 'CDI_GND', component: 'cdi', label: 'CDI Pin 3: Masa modułu (GND)', shortLabel: 'CDI 3:GND', wireColor: '#16a34a', role: 'gnd' },
    CDI_AC_IN: { id: 'CDI_AC_IN', component: 'cdi', label: 'CDI Pin 4: Zasilanie AC ze Statora (HV)', shortLabel: 'CDI 4:AC', wireColor: '#dc2626', role: 'ac_hv' },
    CDI_KILL: { id: 'CDI_KILL', component: 'cdi', label: 'CDI Pin 5: Gaszenie (Kill-Switch)', shortLabel: 'CDI 5:KILL', wireColor: '#334155', stripeColor: '#f8fafc', role: 'kill' },
    CDI_DC12: { id: 'CDI_DC12', component: 'cdi', label: 'CDI Pin 6: Zasilanie +12V DC (tryb DC-CDI)', shortLabel: 'CDI 6:+12V', wireColor: '#ef4444', role: 'dc_12v' },

    // 3. Regulator napięcia 4-pin
    REG_AC_CHG: { id: 'REG_AC_CHG', component: 'regulator', label: 'Regulator Pin 1: Wejście ładowania AC (Biały)', shortLabel: 'REG 1:AC', wireColor: '#f8fafc', role: 'ac_chg' },
    REG_AC_LGT: { id: 'REG_AC_LGT', component: 'regulator', label: 'Regulator Pin 2: Stabilizacja świateł AC (Żółty)', shortLabel: 'REG 2:LGT', wireColor: '#facc15', role: 'ac_lgt' },
    REG_DC_OUT: { id: 'REG_DC_OUT', component: 'regulator', label: 'Regulator Pin 3: Wyjście +12V DC (Czerwony)', shortLabel: 'REG 3:+DC', wireColor: '#ef4444', role: 'dc_12v' },
    REG_GND: { id: 'REG_GND', component: 'regulator', label: 'Regulator Pin 4: Masa radiatora (GND)', shortLabel: 'REG 4:GND', wireColor: '#16a34a', role: 'gnd' },

    // 4. Cewka WN + Fajka + Świeca
    COIL_PRI: { id: 'COIL_PRI', component: 'coil_plug', label: 'Cewka WN: Wejście pierwotne (Czarno-żółty)', shortLabel: 'Cewka PRI', wireColor: '#eab308', role: 'cdi_out' },
    COIL_GND: { id: 'COIL_GND', component: 'coil_plug', label: 'Cewka WN: Masa rdzenia (GND)', shortLabel: 'Cewka GND', wireColor: '#16a34a', role: 'gnd' },
    PLUG_CAP: { id: 'PLUG_CAP', component: 'coil_plug', label: 'Fajka WN / Elektroda środkowa świecy (kΩ)', shortLabel: 'Fajka WN', wireColor: '#ef4444', role: 'hv_sec' },
    PLUG_BODY: { id: 'PLUG_BODY', component: 'coil_plug', label: 'Świeca zapłonowa: Korpus gwintu M14 (GND)', shortLabel: 'Świeca GND', wireColor: '#16a34a', role: 'gnd' },

    // 5. Akumulator 12V + Bezpiecznik 15A
    BAT_POS: { id: 'BAT_POS', component: 'battery_fuse', label: 'Akumulator 12V: Klema dodatnia (+)', shortLabel: 'AKU +12V', wireColor: '#ef4444', role: 'dc_12v' },
    BAT_NEG: { id: 'BAT_NEG', component: 'battery_fuse', label: 'Akumulator 12V: Klema ujemna (−)', shortLabel: 'AKU −GND', wireColor: '#1e293b', role: 'gnd' },
    FUSE_IN: { id: 'FUSE_IN', component: 'battery_fuse', label: 'Bezpiecznik 15A: Wejście od Aku (+)', shortLabel: 'FUSE IN', wireColor: '#ef4444', role: 'dc_12v' },
    FUSE_OUT: { id: 'FUSE_OUT', component: 'battery_fuse', label: 'Bezpiecznik 15A: Wyjście chronione (+12V)', shortLabel: 'FUSE OUT', wireColor: '#ef4444', role: 'dc_12v' },

    // 6. Stacyjka + Punkt masy ramy
    IGN_IN: { id: 'IGN_IN', component: 'ignition_ground', label: 'Stacyjka: Wejście stałe +12V (z bezpiecznika)', shortLabel: 'STAC +IN', wireColor: '#ef4444', role: 'dc_12v' },
    IGN_ACC: { id: 'IGN_ACC', component: 'ignition_ground', label: 'Stacyjka: Wyjście +12V po kluczyku (ACC ON)', shortLabel: 'STAC ACC', wireColor: '#f97316', role: 'dc_acc' },
    IGN_KILL: { id: 'IGN_KILL', component: 'ignition_ground', label: 'Stacyjka: Styk gaszenia (zwiera do GND na OFF)', shortLabel: 'STAC KILL', wireColor: '#475569', role: 'kill' },
    FRAME_GND: { id: 'FRAME_GND', component: 'ignition_ground', label: 'Punkt Masy Ramy (Śruba centralna GND)', shortLabel: 'RAMA GND', wireColor: '#16a34a', role: 'gnd' }
  };

  const REFERENCE_WIRES = [
    ['BAT_POS', 'FUSE_IN'],
    ['BAT_NEG', 'FRAME_GND'],
    ['FUSE_OUT', 'REG_DC_OUT'],
    ['FUSE_OUT', 'IGN_IN'],
    ['STATOR_GND', 'FRAME_GND'],
    ['STATOR_CHG', 'REG_AC_CHG'],
    ['STATOR_LGT', 'REG_AC_LGT'],
    ['REG_GND', 'FRAME_GND'],
    ['STATOR_HV', 'CDI_AC_IN'],
    ['STATOR_PKP', 'CDI_PKP'],
    ['CDI_GND', 'FRAME_GND'],
    ['CDI_KILL', 'IGN_KILL'],
    ['CDI_COIL', 'COIL_PRI'],
    ['COIL_GND', 'FRAME_GND'],
    ['PLUG_BODY', 'FRAME_GND']
  ];

  const FAULT_MODES = {
    ok: {
      id: 'ok',
      label: '✅ Układ w pełni sprawny',
      hint: 'Wszystkie podzespoły mają wzorcowe parametry OEM.'
    },
    open_gnd: {
      id: 'open_gnd',
      label: '❌ Brak masy na ramie (urwany GND)',
      hint: 'Śruba masy ramy (FRAME_GND) jest skorodowana — brak przejścia między minusem akumulatora a ramą i silnikiem.'
    },
    open_pickup: {
      id: 'open_pickup',
      label: '❌ Przerwany impulsator (OL / brak sygnału)',
      hint: 'Uzwojenie impulsatora CKP ma przerwę wewnętrzną (OL na zakresie 200 Ω i 0 V AC przy kręceniu).'
    },
    stator_chg_short: {
      id: 'stator_chg_short',
      label: '❌ Przebicie cewki ładowania statora do masy',
      hint: 'Cewka ładowania (biały przewód) ma zwarcie międzyzwojowe do rdzenia — niemal 0 V AC i brak ładowania akumulatora.'
    },
    reg_overcharge: {
      id: 'reg_overcharge',
      label: '❌ Uszkodzony regulator napięcia (przeładowanie 17.8V DC)',
      hint: 'Uszkodzony człon stabilizujący regulatora podaje 17,8 V DC na akumulator — ryzyko zagotowania elektrolitu!'
    },
    bad_coil_cap: {
      id: 'bad_coil_cap',
      label: '❌ Przebicie fajki / uszkodzona cewka WN (brak iskry)',
      hint: 'Przerwa na uzwojeniu wtórnym cewki WN / oporniku 5 kΩ w fajce — pomiar na zakresie 20 kΩ pokazuje OL.'
    }
  };

  const METER_MODES = ['OFF', '20V_DC', '200V_AC', '200_OHM', '20K_OHM', 'BUZZER'];

  function canonicalWireKey(pinA, pinB) {
    return [String(pinA), String(pinB)].sort().join('--');
  }

  function resolveWireColor(pinA, pinB) {
    const a = PINS[pinA];
    const b = PINS[pinB];
    if (!a || !b) return '#38bdf8';
    const roles = [a.role, b.role];
    if (roles.includes('dc_12v')) return '#ef4444';
    if (roles.includes('dc_acc')) return '#f97316';
    if (roles.includes('pickup')) return '#3b82f6';
    if (roles.includes('ac_hv')) return '#dc2626';
    if (roles.includes('cdi_out')) return '#eab308';
    if (roles.includes('ac_lgt')) return '#facc15';
    if (roles.includes('ac_chg')) return '#e2e8f0';
    if (roles.includes('kill')) return '#64748b';
    if (roles.includes('gnd')) {
      if (pinA === 'BAT_NEG' || pinB === 'BAT_NEG') return '#1e293b';
      return '#10b981';
    }
    return a.wireColor || '#38bdf8';
  }

  function createWorkbenchSimulation() {
    const state = {
      wires: [], // [{ id, from, to, color }]
      ignitionOn: false,
      cranking: false,
      fuseBlown: false,
      faultMode: 'ok',
      damagedComponents: {}, // { cdi: true, regulator: true, ... }
      lastSmokeAlert: null,
      meterMode: '20V_DC',
      probeRed: 'BAT_POS',
      probeBlack: 'BAT_NEG'
    };

    function addWire(pinA, pinB) {
      if (!PINS[pinA] || !PINS[pinB] || pinA === pinB) return { ok: false, wire: null };
      const key = canonicalWireKey(pinA, pinB);
      const existing = state.wires.find(w => w.id === key);
      if (existing) return { ok: false, id: existing.id, wire: existing };
      const wire = {
        id: key,
        from: pinA,
        to: pinB,
        color: resolveWireColor(pinA, pinB)
      };
      state.wires.push(wire);
      return { ok: true, id: wire.id, wire };
    }

    function removeWire(wireId) {
      const idx = state.wires.findIndex(w => w.id === wireId);
      if (idx >= 0) {
        state.wires.splice(idx, 1);
        return true;
      }
      return false;
    }

    function clearWires() {
      state.wires = [];
      state.ignitionOn = false;
      state.cranking = false;
      state.lastSmokeAlert = null;
    }

    function loadReferenceWiring() {
      state.wires = [];
      state.fuseBlown = false;
      state.damagedComponents = {};
      state.lastSmokeAlert = null;
      REFERENCE_WIRES.forEach(([a, b]) => {
        state.wires.push({
          id: canonicalWireKey(a, b),
          from: a,
          to: b,
          color: resolveWireColor(a, b)
        });
      });
      return state.wires.slice();
    }

    function replaceFuse() {
      state.fuseBlown = false;
      state.lastSmokeAlert = null;
    }

    function repairAllComponents() {
      state.fuseBlown = false;
      state.damagedComponents = {};
      state.lastSmokeAlert = null;
    }

    function setFaultMode(modeId) {
      if (!FAULT_MODES[modeId]) return false;
      state.faultMode = modeId;
      return true;
    }

    function setMeterMode(mode) {
      if (METER_MODES.includes(mode)) state.meterMode = mode;
    }

    function setProbes(redPin, blackPin) {
      if (redPin !== undefined) state.probeRed = redPin;
      if (blackPin !== undefined) state.probeBlack = blackPin;
    }

    // Build low-resistance conductive net graph (wires + closed switches/fuse)
    function buildConductiveGraph(includeFuseAndSwitches) {
      const adj = {};
      Object.keys(PINS).forEach(k => { adj[k] = []; });
      const link = (a, b, viaFuse) => {
        if (!adj[a] || !adj[b]) return;
        // Fault: open_gnd breaks FRAME_GND external continuity to BAT_NEG!
        if (state.faultMode === 'open_gnd') {
          if ((a === 'FRAME_GND' && b === 'BAT_NEG') || (b === 'FRAME_GND' && a === 'BAT_NEG')) {
            return;
          }
        }
        adj[a].push({ to: b, r: 0.05, viaFuse: !!viaFuse });
        adj[b].push({ to: a, r: 0.05, viaFuse: !!viaFuse });
      };

      state.wires.forEach(w => link(w.from, w.to, false));

      if (includeFuseAndSwitches) {
        if (!state.fuseBlown) {
          link('FUSE_IN', 'FUSE_OUT', true);
        }
        if (state.ignitionOn) {
          link('IGN_IN', 'IGN_ACC', false);
        } else {
          // Ignition OFF shorts IGN_KILL to FRAME_GND (engine stop circuit)
          if (state.faultMode !== 'open_gnd') {
            link('IGN_KILL', 'FRAME_GND', false);
          } else {
            adj.IGN_KILL.push({ to: 'FRAME_GND', r: 0.05, viaFuse: false });
            adj.FRAME_GND.push({ to: 'IGN_KILL', r: 0.05, viaFuse: false });
          }
        }
      }
      return adj;
    }

    function findPath(adj, startPin, targetPin) {
      if (!adj[startPin] || !adj[targetPin]) return null;
      if (startPin === targetPin) return { connected: true, viaFuse: false, hops: 0 };
      const visited = new Set([startPin]);
      const queue = [{ pin: startPin, viaFuse: false, hops: 0 }];
      while (queue.length) {
        const cur = queue.shift();
        for (const edge of adj[cur.pin]) {
          if (visited.has(edge.to)) continue;
          const nextFuse = cur.viaFuse || edge.viaFuse;
          if (edge.to === targetPin) {
            return { connected: true, viaFuse: nextFuse, hops: cur.hops + 1 };
          }
          visited.add(edge.to);
          queue.push({ pin: edge.to, viaFuse: nextFuse, hops: cur.hops + 1 });
        }
      }
      return null;
    }

    function connectedSet(adj, startPin) {
      const visited = new Set();
      if (!adj[startPin]) return visited;
      const q = [startPin];
      visited.add(startPin);
      while (q.length) {
        const p = q.shift();
        for (const e of adj[p]) {
          if (!visited.has(e.to)) {
            visited.add(e.to);
            q.push(e.to);
          }
        }
      }
      return visited;
    }

    // Evaluate active circuit, detect smoke-test faults, spark state, and charging voltage
    function evaluateCircuit() {
      const adj = buildConductiveGraph(true);
      const posNet = connectedSet(adj, 'BAT_POS');
      const negNet = connectedSet(adj, 'BAT_NEG');

      let smokeEvent = null;

      // 1. Direct +12V to GND short check!
      const shortPath = findPath(adj, 'BAT_POS', 'BAT_NEG');
      if (shortPath && shortPath.connected) {
        if (shortPath.viaFuse && !state.fuseBlown) {
          state.fuseBlown = true;
          smokeEvent = {
            code: 'short_12v_gnd_fused',
            effect: 'sparks_fuse',
            component: 'battery_fuse',
            whatBurned: 'Bezpiecznik główny 15A (przepalona wkładka topikowa)',
            why: 'Wykryto bezpośrednie zwarcie linii zasilającej +12V za bezpiecznikiem z masą akumulatora (GND). Prąd zwarcia przekroczył 15 A.',
            howToFix: 'Usuń błędny przewód łączący szynę +12V (FUSE_OUT / STAC / REG +DC) z masą GND, a następnie kliknij „Wymień bezpiecznik 15A”.'
          };
        } else if (!shortPath.viaFuse) {
          state.damagedComponents.battery_fuse = true;
          state.cranking = false;
          state.ignitionOn = false;
          smokeEvent = {
            code: 'short_12v_gnd_unfused',
            effect: 'smoke_sparks',
            component: 'battery_fuse',
            whatBurned: 'Upalona izolacja przewodu akumulatora (zwarcie przed bezpiecznikiem!)',
            why: 'Połączono klemę dodatnią (+) bezpośrednio z ujemną (−) lub masą z pominięciem bezpiecznika 15A!',
            howToFix: 'Rozłącz zwarcie na klemach akumulatora. Zawsze prowadź przewód z AKU (+) najpierw na wejście bezpiecznika FUSE_IN.'
          };
        }
      }

      // Recompute nets if fuse just blew
      const adjAfterFuse = state.fuseBlown ? buildConductiveGraph(true) : adj;
      const livePosNet = connectedSet(adjAfterFuse, 'BAT_POS');
      const liveNegNet = connectedSet(adjAfterFuse, 'BAT_NEG');

      // 2. Reverse battery polarity on Regulator or CDI
      if (!smokeEvent && (state.ignitionOn || state.cranking || livePosNet.size > 1)) {
        if (livePosNet.has('REG_GND') && liveNegNet.has('REG_DC_OUT') && !state.damagedComponents.regulator) {
          state.damagedComponents.regulator = true;
          if (findPath(adjAfterFuse, 'BAT_POS', 'REG_GND')?.viaFuse) state.fuseBlown = true;
          smokeEvent = {
            code: 'reverse_polarity_reg',
            effect: 'smoke_sparks',
            component: 'regulator',
            whatBurned: 'Mostek prostowniczy w Regulatorze Napięcia 4-pin',
            why: 'Odwrotna polaryzacja akumulatora! Podano +12V na masę radiatora (Pin 4 GND), a minus akumulatora na wyjście +DC (Pin 3). Diody prostownicze przewodziły w kierunku zwarciowym.',
            howToFix: 'Podłącz Pin 4 regulatora do masy ramy (GND), a Pin 3 (+DC) przez bezpiecznik 15A do klemy dodatniej (+) akumulatora.'
          };
        } else if (livePosNet.has('CDI_GND') && (liveNegNet.has('CDI_DC12') || liveNegNet.has('CDI_AC_IN')) && !state.damagedComponents.cdi) {
          state.damagedComponents.cdi = true;
          smokeEvent = {
            code: 'reverse_polarity_cdi',
            effect: 'smoke_sparks',
            component: 'cdi',
            whatBurned: 'Dioda zabezpieczająca i kondensator w module CDI',
            why: 'Odwrotna polaryzacja na module CDI — podano +12V na pin masy (CDI Pin 3: GND).',
            howToFix: 'Pin 3 modułu CDI musi być połączony z czystą masą ramy i silnika (GND).'
          };
        }
      }

      // 3. +12V DC fed directly into Pickup Coil (CKP) or Ignition Coil primary / CDI output
      if (!smokeEvent) {
        if ((livePosNet.has('STATOR_PKP') || livePosNet.has('CDI_PKP')) && !state.damagedComponents.stator) {
          state.damagedComponents.stator = true;
          smokeEvent = {
            code: 'dc12_on_pickup',
            effect: 'smoke',
            component: 'stator',
            whatBurned: 'Uzwojenie impulsatora CKP (138 Ω) oraz wejście wyzwalające CDI',
            why: 'Podano stałe napięcie +12V DC z akumulatora na delikatną cewkę sygnałową impulsatora! Stały prąd przegrzał cienki drut nawojowy.',
            howToFix: 'Impulsator (niebiesko-biały) łączymy wyłącznie bezpośrednio z wejściem CDI Pin 1 — bez żadnego zewnętrznego zasilania +12V.'
          };
        } else if ((livePosNet.has('COIL_PRI') || livePosNet.has('CDI_COIL')) && liveNegNet.has('COIL_GND') && !state.damagedComponents.coil_plug) {
          state.damagedComponents.coil_plug = true;
          smokeEvent = {
            code: 'dc12_on_coil_primary',
            effect: 'smoke_sparks',
            component: 'coil_plug',
            whatBurned: 'Uzwojenie pierwotne cewki WN (0,55 Ω) oraz tyrystor wyjściowy CDI',
            why: 'Podano stałe napięcie +12V DC na uzwojenie pierwotne cewki zapłonowej przeznaczone do krótkich impulsów z kondensatora CDI (prąd >20 A przegrzał cewkę).',
            howToFix: 'Wejście cewki WN (czarno-żółty) łączymy wyłącznie z wyjściem CDI Pin 2, a rdzeń cewki z masą GND.'
          };
        }
      }

      // 4. Raw AC from Stator fed into DC +12V rail or CDI_DC12 during cranking!
      if (!smokeEvent && state.cranking) {
        const acPins = ['STATOR_HV', 'STATOR_CHG', 'STATOR_LGT'];
        for (const acPin of acPins) {
          const acNet = connectedSet(adjAfterFuse, acPin);
          if ((acNet.has('CDI_DC12') || (acPin === 'STATOR_HV' && (acNet.has('REG_DC_OUT') || acNet.has('BAT_POS') || acNet.has('FUSE_OUT')))) && !state.damagedComponents.cdi) {
            state.damagedComponents.cdi = true;
            smokeEvent = {
              code: 'ac_into_dc_cdi',
              effect: 'smoke_sparks',
              component: 'cdi',
              whatBurned: 'Przetwornica DC w module CDI (6-pin)',
              why: 'Podano nieprostowane napięcie zmienne AC (30–70 V AC) ze statora bezpośrednio na wejście +12V DC (CDI Pin 6) lub szynę akumulatora!',
              howToFix: 'Cewkę wysokonapięciową statora (czarno-czerwony) podłączaj na Pin 4 (AC HV), natomiast na Pin 6 (+12V DC) wolno podać wyłącznie wyprostowane +12V po stacyjce i bezpieczniku.'
            };
            break;
          }
          if ((acPin === 'STATOR_CHG' || acPin === 'STATOR_LGT') && (acNet.has('REG_DC_OUT') || acNet.has('BAT_POS') || acNet.has('FUSE_IN') || acNet.has('FUSE_OUT') || acNet.has('IGN_IN')) && !state.damagedComponents.regulator) {
            state.damagedComponents.regulator = true;
            smokeEvent = {
              code: 'ac_direct_to_battery',
              effect: 'smoke_sparks',
              component: 'regulator',
              whatBurned: 'Sekcja wyjściowa DC regulatora i cele akumulatora 12V',
              why: 'Wprowadzono prąd przemienny AC z cewki ładowania/świateł bezpośrednio na szynę stałą +12V akumulatora z pominięciem prostownika!',
              howToFix: 'Biały przewód statora podłącz na Pin 1 regulatora (AC CHG), żółty na Pin 2 (AC LGT), a dopiero wyjście Pin 3 (+DC czerwony) poprowadź przez bezpiecznik na akumulator (+).'
            };
            break;
          }
        }
      }

      if (smokeEvent) {
        state.lastSmokeAlert = smokeEvent;
      }

      // 5. Evaluate Spark on Spark Plug!
      const statorGndNet = connectedSet(adjAfterFuse, 'STATOR_GND');
      const cdiGrounded = statorGndNet.has('CDI_GND');
      const killGrounded = statorGndNet.has('CDI_KILL') || liveNegNet.has('CDI_KILL');
      const pickupOk = !state.damagedComponents.stator && state.faultMode !== 'open_pickup' && connectedSet(adjAfterFuse, 'STATOR_PKP').has('CDI_PKP');
      const acPowerOk = !state.damagedComponents.stator && connectedSet(adjAfterFuse, 'STATOR_HV').has('CDI_AC_IN');
      const dcPowerOk = livePosNet.has('CDI_DC12') && liveNegNet.has('CDI_GND');
      const cdiPowered = acPowerOk || dcPowerOk;
      const coilPrimaryDriven = !state.damagedComponents.cdi && !state.damagedComponents.coil_plug && connectedSet(adjAfterFuse, 'CDI_COIL').has('COIL_PRI');
      const coilGrounded = statorGndNet.has('COIL_GND');
      const plugBodyGrounded = statorGndNet.has('PLUG_BODY');
      const secondaryIntact = state.faultMode !== 'bad_coil_cap' && !state.damagedComponents.coil_plug;

      const hasSpark = Boolean(
        state.cranking &&
        !smokeEvent &&
        cdiGrounded &&
        !killGrounded &&
        pickupOk &&
        cdiPowered &&
        coilPrimaryDriven &&
        coilGrounded &&
        plugBodyGrounded &&
        secondaryIntact
      );

      // 6. Evaluate Charging Voltage on Battery!
      const regGrounded = statorGndNet.has('REG_GND') && liveNegNet.has('REG_GND');
      const regAcConnected = !state.damagedComponents.stator && state.faultMode !== 'stator_chg_short' && connectedSet(adjAfterFuse, 'STATOR_CHG').has('REG_AC_CHG');
      const regDcToBat = !state.damagedComponents.regulator && livePosNet.has('REG_DC_OUT');
      let batteryVoltage = 12.65;
      let isCharging = false;
      if (state.cranking && regGrounded && regAcConnected && regDcToBat) {
        if (state.faultMode === 'reg_overcharge') {
          batteryVoltage = 17.80;
          isCharging = true;
        } else {
          batteryVoltage = 14.25;
          isCharging = true;
        }
      } else if (state.cranking && state.faultMode === 'stator_chg_short') {
        batteryVoltage = 12.32;
      }

      return {
        hasSpark,
        isCharging,
        batteryVoltage,
        fuseBlown: state.fuseBlown,
        smokeEvent,
        killActive: killGrounded,
        diagnostics: {
          cdiGrounded,
          killGrounded,
          pickupOk,
          cdiPowered,
          coilPrimaryDriven,
          coilGrounded,
          plugBodyGrounded,
          secondaryIntact,
          regGrounded,
          regAcConnected,
          regDcToBat
        }
      };
    }

    function checkWiringStatus() {
      const adj = buildConductiveGraph(false);
      const missing = [];
      REFERENCE_WIRES.forEach(([a, b]) => {
        const path = findPath(adj, a, b);
        if (!path || !path.connected) {
          missing.push(`${PINS[a].shortLabel} ↔ ${PINS[b].shortLabel}`);
        }
      });
      return {
        ok: missing.length === 0 && !state.fuseBlown && Object.keys(state.damagedComponents).length === 0,
        missing,
        wireCount: state.wires.length
      };
    }

    // Compute realistic Virtual Multimeter LCD readout between probeRed and probeBlack
    function measureMultimeter() {
      const mode = state.meterMode;
      const pA = state.probeRed;
      const pB = state.probeBlack;

      if (mode === 'OFF') {
        return { display: '', unit: '', buzzer: false, note: 'Multimetr wyłączony (OFF).' };
      }
      if (!pA || !pB || !PINS[pA] || !PINS[pB]) {
        return { display: mode.includes('OHM') || mode === 'BUZZER' ? 'OL' : '0.00', unit: '', buzzer: false, note: 'Wybierz piny dla obu sond pomiarowych (+ i COM).' };
      }

      const circuit = evaluateCircuit();
      const adj = buildConductiveGraph(true);
      const directPath = findPath(adj, pA, pB);

      // Helper: compute pair resistance in Ohms (passive + internal component coils)
      function computeResistanceOhms() {
        if (pA === pB) return 0.0;
        if (directPath && directPath.connected) {
          return Number((0.05 * Math.max(1, directPath.hops)).toFixed(2));
        }
        const netA = connectedSet(adj, pA);
        const netB = connectedSet(adj, pB);
        const spans = (x, y) => (netA.has(x) && netB.has(y)) || (netA.has(y) && netB.has(x));

        // Pickup coil: 138 Ohm (or OL if open_pickup or burned stator)
        if (spans('STATOR_PKP', 'STATOR_GND')) {
          if (state.faultMode === 'open_pickup' || state.damagedComponents.stator) return Infinity;
          return 138.4;
        }
        // Stator HV source coil: 420 Ohm
        if (spans('STATOR_HV', 'STATOR_GND')) {
          if (state.damagedComponents.stator) return Infinity;
          return 420.0;
        }
        // Stator Charge coil: 0.85 Ohm (or 0.05 Ohm dead short in stator_chg_short)
        if (spans('STATOR_CHG', 'STATOR_GND')) {
          if (state.faultMode === 'stator_chg_short') return 0.08;
          return 0.85;
        }
        // Stator Lighting coil: 0.65 Ohm
        if (spans('STATOR_LGT', 'STATOR_GND')) {
          return 0.65;
        }
        // Ignition Coil primary: 0.55 Ohm
        if (spans('COIL_PRI', 'COIL_GND')) {
          if (state.damagedComponents.coil_plug) return Infinity;
          return 0.55;
        }
        // Ignition Coil secondary + 5kOhm plug cap: 8420 Ohm (8.42 kOhm) — OL if bad_coil_cap
        if (spans('PLUG_CAP', 'COIL_GND') || spans('PLUG_CAP', 'COIL_PRI')) {
          if (state.faultMode === 'bad_coil_cap' || state.damagedComponents.coil_plug) return Infinity;
          return 8420.0;
        }
        return Infinity;
      }

      if (mode === '20V_DC') {
        const posNet = connectedSet(adj, 'BAT_POS');
        const negNet = connectedSet(adj, 'BAT_NEG');
        const vBase = circuit.batteryVoltage;

        const nodePotential = (pin) => {
          if (posNet.has(pin)) return vBase;
          if (negNet.has(pin)) return 0.0;
          // Regulator DC output even if disconnected from battery while cranking
          const regGndOk = connectedSet(adj, 'STATOR_GND').has('REG_GND');
          const regAcOk = state.faultMode !== 'stator_chg_short' && connectedSet(adj, 'STATOR_CHG').has('REG_AC_CHG');
          if (state.cranking && regGndOk && regAcOk && connectedSet(adj, 'REG_DC_OUT').has(pin) && !state.damagedComponents.regulator) {
            return state.faultMode === 'reg_overcharge' ? 17.80 : 14.10;
          }
          return null;
        };

        const vA = nodePotential(pA);
        const vB = nodePotential(pB);
        let diff = 0.0;
        if (vA !== null && vB !== null) {
          diff = vA - vB;
        } else if (state.faultMode === 'open_gnd' && posNet.has(pA) && connectedSet(adj, 'FRAME_GND').has(pB)) {
          // Floating frame ground shows 0.00V! Helping mechanic spot open ground!
          diff = 0.0;
        }
        return {
          display: diff.toFixed(2),
          unit: 'V DC',
          buzzer: false,
          note: Math.abs(diff) > 15.2 ? '⚠️ PRZEŁADOWANIE (>15,2 V DC) — uszkodzony regulator!' : 'Pomiar napięcia stałego DC.'
        };
      }

      if (mode === '200V_AC') {
        if (!state.cranking) {
          return { display: '0.0', unit: 'V AC', buzzer: false, note: 'Silnik stoi — kliknij „Włącz zapłon / Kopnij starter”, aby zmierzyć napięcie AC.' };
        }
        const netA = connectedSet(adj, pA);
        const netB = connectedSet(adj, pB);
        const spans = (x, y) => (netA.has(x) && netB.has(y)) || (netA.has(y) && netB.has(x));
        let vac = 0.0;
        if (spans('STATOR_HV', 'STATOR_GND') && !state.damagedComponents.stator) {
          vac = 68.4;
        } else if (spans('STATOR_CHG', 'STATOR_GND')) {
          vac = state.faultMode === 'stator_chg_short' ? 0.2 : 28.6;
        } else if (spans('STATOR_LGT', 'STATOR_GND')) {
          const regLgtConnected = connectedSet(adj, 'STATOR_LGT').has('REG_AC_LGT') && connectedSet(adj, 'STATOR_GND').has('REG_GND');
          vac = regLgtConnected ? 13.4 : 22.8;
        } else if (spans('STATOR_PKP', 'STATOR_GND')) {
          vac = (state.faultMode === 'open_pickup' || state.damagedComponents.stator) ? 0.0 : 1.8;
        } else if (spans('CDI_COIL', 'COIL_GND') && circuit.diagnostics.cdiPowered && circuit.diagnostics.pickupOk && !circuit.killActive) {
          vac = 142.0;
        }
        return {
          display: vac.toFixed(1),
          unit: 'V AC',
          buzzer: false,
          note: 'Pomiar napięcia przemiennego AC przy pracy / rozruchu.'
        };
      }

      const ohms = computeResistanceOhms();
      if (mode === 'BUZZER') {
        const beep = Number.isFinite(ohms) && ohms <= 35.0;
        return {
          display: Number.isFinite(ohms) && ohms < 200 ? ohms.toFixed(1) : 'OL',
          unit: 'Ω',
          buzzer: beep,
          note: beep ? '🔊 PISZCZYK AKTYWNY — pełna ciągłość obwodu (<35 Ω).' : 'Cisza (OL / wysoki opór) — brak ciągłości obwodu.'
        };
      }
      if (mode === '200_OHM') {
        if (!Number.isFinite(ohms) || ohms > 200.0) {
          return { display: 'OL', unit: 'Ω', buzzer: false, note: ohms > 200 && Number.isFinite(ohms) ? 'Wartość powyżej zakresu 200 Ω — przełącz pokrętło na 20 kΩ!' : 'Przerwa w obwodzie (OL).' };
        }
        return { display: ohms.toFixed(1), unit: 'Ω', buzzer: false, note: 'Pomiar niskiej rezystancji (zakres 200 Ω).' };
      }
      if (mode === '20K_OHM') {
        if (!Number.isFinite(ohms) || ohms > 20000.0) {
          return { display: 'OL', unit: 'kΩ', buzzer: false, note: 'Przerwa w obwodzie (OL — nieskończoność).' };
        }
        return { display: (ohms / 1000).toFixed(2), unit: 'kΩ', buzzer: false, note: 'Pomiar rezystancji w kiloomach (zakres 20 kΩ).' };
      }

      return { display: '0.00', unit: '', buzzer: false, note: '' };
    }

    function triggerKickstart(enableCrank) {
      state.ignitionOn = enableCrank !== undefined ? Boolean(enableCrank) : !state.cranking;
      state.cranking = state.ignitionOn;
      return evaluateCircuit();
    }

    function setIgnitionSwitch(on) {
      state.ignitionOn = Boolean(on);
      if (!state.ignitionOn) state.cranking = false;
      return evaluateCircuit();
    }

    return {
      state,
      PINS,
      COMPONENT_DEFS,
      REFERENCE_WIRES,
      FAULT_MODES,
      METER_MODES,
      addWire,
      removeWire,
      clearWires,
      loadReferenceWiring,
      replaceFuse,
      repairAllComponents,
      setFaultMode,
      setMeterMode,
      setProbes,
      evaluateCircuit,
      checkWiringStatus,
      measureMultimeter,
      triggerKickstart,
      setIgnitionSwitch,
      resolveWireColor
    };
  }

  return {
    PINS,
    COMPONENT_DEFS,
    REFERENCE_WIRES,
    FAULT_MODES,
    METER_MODES,
    canonicalWireKey,
    resolveWireColor,
    createWorkbenchSimulation
  };
});
