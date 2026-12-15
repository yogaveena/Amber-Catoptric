window.LEVELS = [
  {
    id: 1,
    name: 'THE FIRST REFLECTION',
    difficulty: 'Easy',
    theme: { bgTop: '#231206', bgBot: '#0f0702', crystal: '#fbbf24' },
    objective: 'Direct sunlight through both reflectors to activate the solar receiver.',
    tutorial: 'Click a mirror (or press W/S) to select it. Use A / D or Left / Right arrows to rotate it until the beam hits the crystal receiver.',
    parMoves: 12,
    sources: [
      { x: 110, y: 210, angle: 0 }
    ],
    mirrors: [
      { id: 'm1', x: 520, y: 210, angle: Math.PI * 0.62, label: 'Upper Reflector' },
      { id: 'm2', x: 520, y: 510, angle: -Math.PI * 0.38, label: 'Lower Reflector' }
    ],
    gears: [],
    receivers: [
      { id: 'r1', x: 1050, y: 510, r: 28, label: 'Solar Receiver' }
    ],
    walls: [
      { x: 740, y: 120, w: 36, h: 260 }
    ],
    movingObstacles: [],
    emitters: [],
    safeZones: []
  },
  {
    id: 2,
    name: 'THE GEAR CONNECTION',
    difficulty: 'Medium',
    theme: { bgTop: '#291505', bgBot: '#120802', crystal: '#f59e0b' },
    objective: 'Coordinate interconnected gears and mirrors to activate both solar receivers.',
    tutorial: 'Mirrors mounted on gears rotate together! Rotating Gear A turns Gear B in reverse and Gear C in sync.',
    parMoves: 18,
    sources: [
      { x: 100, y: 190, angle: 0 },
      { x: 100, y: 530, angle: 0 }
    ],
    gears: [
      { id: 'g1', x: 420, y: 190, radius: 44, teeth: 12, connections: [{ targetId: 'g2', ratio: -1 }], label: 'Upper Drive Gear' },
      { id: 'g2', x: 420, y: 360, radius: 44, teeth: 12, connections: [{ targetId: 'g1', ratio: -1 }, { targetId: 'g3', ratio: -1 }], label: 'Central Idler Gear' },
      { id: 'g3', x: 420, y: 530, radius: 44, teeth: 12, connections: [{ targetId: 'g2', ratio: -1 }], label: 'Lower Drive Gear' }
    ],
    mirrors: [
      { id: 'm1', x: 420, y: 190, angle: Math.PI * 0.68, gearId: 'g1', label: 'Gear-Mounted Mirror 1' },
      { id: 'm2', x: 420, y: 530, angle: -Math.PI * 0.32, gearId: 'g3', label: 'Gear-Mounted Mirror 2' },
      { id: 'm3', x: 820, y: 530, angle: -Math.PI * 0.65, label: 'Auxiliary Reflector' }
    ],
    receivers: [
      { id: 'r1', x: 420, y: 360, r: 24, label: 'Core Receiver' },
      { id: 'r2', x: 1040, y: 260, r: 28, label: 'Chamber Receiver' }
    ],
    walls: [
      { x: 630, y: 110, w: 32, h: 240 }
    ],
    movingObstacles: [],
    emitters: [
      { x: 645, y: 25, interval: 4.5, speed: 95, delay: 1.5 }
    ],
    safeZones: [
      { x: 605, y: 420, w: 80, h: 26 }
    ]
  },
  {
    id: 3,
    name: 'THE AMBER CASCADE',
    difficulty: 'Medium-Hard',
    theme: { bgTop: '#2b1404', bgBot: '#100602', crystal: '#fbbf24' },
    objective: 'Redirect all three sunlight beams to their receivers before amber resin seals the paths.',
    parMoves: 24,
    sources: [
      { x: 95, y: 150, angle: 0 },
      { x: 95, y: 360, angle: 0 },
      { x: 95, y: 570, angle: 0 }
    ],
    gears: [
      { id: 'g1', x: 480, y: 360, radius: 42, teeth: 12, connections: [{ targetId: 'g2', ratio: -1 }], label: 'Cascade Gear A' },
      { id: 'g2', x: 480, y: 570, radius: 42, teeth: 12, connections: [{ targetId: 'g1', ratio: -1 }], label: 'Cascade Gear B' }
    ],
    mirrors: [
      { id: 'm1', x: 340, y: 150, angle: Math.PI * 0.72, label: 'Top Reflector' },
      { id: 'm2', x: 480, y: 360, angle: Math.PI * 0.85, gearId: 'g1', label: 'Mid Gear Mirror' },
      { id: 'm3', x: 480, y: 570, angle: -Math.PI * 0.25, gearId: 'g2', label: 'Low Gear Mirror' },
      { id: 'm4', x: 860, y: 360, angle: -Math.PI * 0.75, label: 'East Reflector' }
    ],
    receivers: [
      { id: 'r1', x: 340, y: 470, r: 26, label: 'West Receiver' },
      { id: 'r2', x: 860, y: 150, r: 26, label: 'North Receiver' },
      { id: 'r3', x: 1120, y: 570, r: 26, label: 'East Receiver' }
    ],
    walls: [
      { x: 640, y: 180, w: 30, h: 150 },
      { x: 640, y: 420, w: 30, h: 160 }
    ],
    movingObstacles: [],
    emitters: [
      { x: 240, y: 25, interval: 4.2, speed: 105, delay: 0.5 },
      { x: 740, y: 25, interval: 5.0, speed: 115, delay: 2.0 }
    ],
    safeZones: [
      { x: 205, y: 630, w: 70, h: 24 },
      { x: 705, y: 630, w: 70, h: 24 }
    ]
  },
  {
    id: 4,
    name: 'THE TWIN SUN ENGINE',
    difficulty: 'Hard',
    theme: { bgTop: '#311704', bgBot: '#130702', crystal: '#fde047' },
    objective: 'Activate all four receivers in order (1 → 2 → 3 → 4) while navigating moving blocks.',
    requiresOrder: true,
    parMoves: 30,
    sources: [
      { x: 95, y: 200, angle: 0 },
      { x: 95, y: 520, angle: 0 }
    ],
    gears: [
      { id: 'g1', x: 380, y: 200, radius: 40, teeth: 10, connections: [{ targetId: 'g2', ratio: -1 }], label: 'North Engine A' },
      { id: 'g2', x: 380, y: 360, radius: 40, teeth: 10, connections: [{ targetId: 'g1', ratio: -1 }], label: 'North Engine B' },
      { id: 'g3', x: 720, y: 520, radius: 40, teeth: 10, connections: [{ targetId: 'g4', ratio: -1 }], label: 'South Engine A' },
      { id: 'g4', x: 920, y: 520, radius: 40, teeth: 10, connections: [{ targetId: 'g3', ratio: -1 }], label: 'South Engine B' }
    ],
    mirrors: [
      { id: 'm1', x: 380, y: 200, angle: Math.PI * 0.75, gearId: 'g1', label: 'Mirror Alpha' },
      { id: 'm2', x: 380, y: 520, angle: -Math.PI * 0.25, label: 'Mirror Beta' },
      { id: 'm3', x: 720, y: 200, angle: Math.PI * 0.78, label: 'Mirror Gamma' },
      { id: 'm4', x: 720, y: 520, angle: -Math.PI * 0.28, gearId: 'g3', label: 'Mirror Delta' },
      { id: 'm5', x: 920, y: 520, angle: -Math.PI * 0.72, gearId: 'g4', label: 'Mirror Epsilon' }
    ],
    receivers: [
      { id: 'r1', order: 1, x: 540, y: 200, r: 24, label: 'Receiver I' },
      { id: 'r2', order: 2, x: 540, y: 520, r: 24, label: 'Receiver II' },
      { id: 'r3', order: 3, x: 1080, y: 200, r: 24, label: 'Receiver III' },
      { id: 'r4', order: 4, x: 1080, y: 520, r: 24, label: 'Receiver IV' }
    ],
    walls: [
      { x: 610, y: 270, w: 28, h: 180 }
    ],
    movingObstacles: [
      { x: 810, y: 240, w: 24, h: 90, baseY: 240, amp: 80, speed: 1.4 }
    ],
    emitters: [
      { x: 540, y: 25, interval: 3.6, speed: 125, delay: 0.4 },
      { x: 1000, y: 25, interval: 4.0, speed: 125, delay: 1.8 }
    ],
    safeZones: [
      { x: 505, y: 630, w: 70, h: 24 },
      { x: 965, y: 630, w: 70, h: 24 }
    ]
  },
  {
    id: 5,
    name: 'THE HEART OF AMBER',
    difficulty: 'Very Hard',
    isFinal: true,
    theme: { bgTop: '#3b1903', bgBot: '#140601', crystal: '#fef08a' },
    objective: 'Power all 5 receivers (the central Heart requires 2 beams) to awaken the Amber Reactor.',
    parMoves: 38,
    sources: [
      { x: 90, y: 150, angle: 0 },
      { x: 90, y: 360, angle: 0 },
      { x: 90, y: 570, angle: 0 }
    ],
    gears: [
      { id: 'g1', x: 360, y: 150, radius: 38, teeth: 10, connections: [{ targetId: 'g2', ratio: -1 }], label: 'Temple Gear 1' },
      { id: 'g2', x: 360, y: 360, radius: 38, teeth: 10, connections: [{ targetId: 'g1', ratio: -1 }], label: 'Temple Gear 2' },
      { id: 'g3', x: 360, y: 570, radius: 38, teeth: 10, connections: [{ targetId: 'g4', ratio: -1 }], label: 'Temple Gear 3' },
      { id: 'g4', x: 920, y: 570, radius: 38, teeth: 10, connections: [{ targetId: 'g3', ratio: -1 }], label: 'Temple Gear 4' },
      { id: 'g5', x: 920, y: 150, radius: 38, teeth: 10, connections: [], label: 'Crown Gear 5' }
    ],
    mirrors: [
      { id: 'm1', x: 360, y: 150, angle: Math.PI * 0.72, gearId: 'g1', label: 'North-West Mirror' },
      { id: 'm2', x: 360, y: 360, angle: Math.PI * 0.85, gearId: 'g2', label: 'West Core Mirror' },
      { id: 'm3', x: 360, y: 570, angle: -Math.PI * 0.25, gearId: 'g3', label: 'South-West Mirror' },
      { id: 'm4', x: 920, y: 150, angle: Math.PI * 0.76, gearId: 'g5', label: 'North-East Mirror' },
      { id: 'm5', x: 920, y: 570, angle: -Math.PI * 0.74, gearId: 'g4', label: 'South-East Mirror' },
      { id: 'm6', x: 640, y: 570, angle: -Math.PI * 0.5, label: 'Reactor Feeder' }
    ],
    receivers: [
      { id: 'r1', x: 640, y: 150, r: 24, label: 'North Spire' },
      { id: 'r2', x: 640, y: 360, r: 34, requiredDirs: 2, isReactor: true, label: 'Heart of Amber (2 Beams)' },
      { id: 'r3', x: 1120, y: 150, r: 24, label: 'East-North Spire' },
      { id: 'r4', x: 1120, y: 360, r: 24, label: 'East-Core Spire' },
      { id: 'r5', x: 1120, y: 570, r: 24, label: 'East-South Spire' }
    ],
    walls: [
      { x: 500, y: 220, w: 24, h: 100 },
      { x: 760, y: 220, w: 24, h: 100 }
    ],
    movingObstacles: [
      { x: 760, y: 410, w: 22, h: 80, baseY: 410, amp: 55, speed: 1.6 }
    ],
    emitters: [
      { x: 240, y: 25, interval: 3.4, speed: 130, delay: 0.3 },
      { x: 780, y: 25, interval: 3.8, speed: 135, delay: 1.5 }
    ],
    safeZones: [
      { x: 205, y: 635, w: 70, h: 24 },
      { x: 745, y: 635, w: 70, h: 24 }
    ]
  }
];
