/** The player's cars. The red one is what every course, clock and board is tuned for. */
export interface CarSpec { title: string; note: string; color: number; /** Bonnet as seen from the seat: face, edge, stripe. */ hood: [string, string, string]; /** Engine torque and tyre grip against the red car; `tail` is the rear axle's share of that grip. */ power: number; grip: number; tail: number; /** Grip on grass and dirt on top of that; 1 when left out. */ soft?: number; /** Weight in a collision against another car's; 1 when left out. It neither jumps nor pulls away differently for it. */ heavy?: number; /** How much harder it may come down, and faster fly, before it breaks; 1 when left out. */ firm?: number; /** Thrusters that turn it wheels down in the air and brake a hard fall. */ jets?: boolean; /** Bodywork. */ shape?: 'taxi' | 'pickup' | 'van' | 'rod' | 'dare' | 'comet'; /** The race that wins it, the extra whose first medal does, or a medal in every stunt, or everything there is. */ from?: 'farm' | 'city' | 'final' | 'herd' | 'fish' | 'bowl' | 'stunts' | 'all' }
export const CARS = {
  red: { title: 'RED CAR', note: 'SURE-FOOTED', color: 0xe02a1f, hood: ['#c01810', '#ff4030', '#901008'], power: 1, grip: 1, tail: 1 },
  blue: { title: "BUCK'S CAR", note: 'QUICKER, SLIDES', color: 0x2860e0, hood: ['#1c48b8', '#4888ff', '#102c78'], power: 1.2, grip: 0.92, tail: 0.96, from: 'farm' },
  taxi: { title: "GUS'S TAXI", note: 'SLOW, STICKS', color: 0xf4c010, hood: ['#d8a000', '#ffe040', '#202020'], power: 0.92, grip: 1.2, tail: 1, shape: 'taxi', from: 'city' },
  orange: { title: "FLINT'S CAR", note: 'QUICK AND SURE', color: 0xf07018, hood: ['#c85408', '#ff9040', '#803000'], power: 1.25, grip: 1.14, tail: 1, from: 'final' },
  pickup: { title: 'FARM PICKUP', note: 'GRASS IS A ROAD TO IT', color: 0x4c9a48, hood: ['#3a7c38', '#68b860', '#e8dcc0'], power: 0.95, grip: 0.95, tail: 1, soft: 1.55, shape: 'pickup', from: 'herd' },
  van: { title: 'FISH VAN', note: 'HEAVY, SHOVES CARS ASIDE', color: 0xff8fa4, hood: ['#e87088', '#ffb4c0', '#f4f0e4'], power: 0.9, grip: 0.97, tail: 1, heavy: 1.8, shape: 'van', from: 'fish' },
  rod: { title: 'HOT ROD', note: 'WILD, TAIL HANGS OUT', color: 0x14161e, hood: ['#14161e', '#5a6480', '#d82a20'], power: 1.28, grip: 1, tail: 0.86, shape: 'rod', from: 'bowl' },
  dare: { title: 'DAREDEVIL', note: 'STANDS HARD LANDINGS', color: 0xf2f2ee, hood: ['#d8d8d0', '#ffffff', '#d82a20'], power: 1.15, grip: 1.08, tail: 1, firm: 1.4, shape: 'dare', from: 'stunts' },
  comet: { title: 'COMET', note: 'THE BEST THERE IS', color: 0x7a34d0, hood: ['#6428b0', '#9850f0', '#f0c030'], power: 1.4, grip: 1.25, tail: 1, soft: 1.2, firm: 1.4, jets: true, shape: 'comet', from: 'all' },
} as const satisfies Record<string, CarSpec>;
export type CarName = keyof typeof CARS;
/** Lettering in a car's colour, bright enough to read. */
export const INK: Record<CarName, string> = { red: '#ff7060', blue: '#60a0ff', taxi: '#ffd840', orange: '#ff9840', pickup: '#80d878', van: '#ffa8b8', rod: '#b8c4e0', dare: '#ffffff', comet: '#d0a0ff' };
export const CAR_NAMES = Object.keys(CARS) as CarName[];
/** What the physics needs to know of a car. */
export const tuneOf = (c: CarName) => { const { power, grip, tail, soft = 1, heavy = 1, firm = 1, jets = false }: CarSpec = CARS[c]; return { power, grip, tail, soft, heavy, firm, jets }; };
/** How a car sounds. The red car's is the plain engine; the others are told by ear from it. */
export interface EngineVoice { /** Against the true pitch of the engine speed. */ pitch: number; /** Share of each part: half, full, full square, one and a half, double. */ mix: readonly [number, number, number, number, number]; /** How far the exhaust opens up; low is muffled. */ open: number; /** Rattle and breath. */ noise: number; /** Unevenness at idle, and at full revs. */ lope: readonly [number, number]; /** Notes of the horn, one after another where `gap` is given, s, and how long each sounds. */ horn: readonly number[]; gap?: number; long: number }
export const VOICES: Record<CarName, EngineVoice> = {
  red: { pitch: 1, mix: [0.34, 0.3, 0.14, 0.22, 0.12], open: 1, noise: 1, lope: [0.05, 0.05], horn: [65, 69], long: 0.45 },
  blue: { pitch: 1.12, mix: [0.2, 0.32, 0.26, 0.12, 0.2], open: 1.25, noise: 0.8, lope: [0.04, 0.04], horn: [69, 74], long: 0.4 },
  taxi: { pitch: 0.92, mix: [0.26, 0.22, 0.04, 0.42, 0.04], open: 0.68, noise: 1.3, lope: [0.07, 0.03], horn: [67, 67.4], long: 0.22 },
  orange: { pitch: 0.94, mix: [0.32, 0.38, 0.06, 0.1, 0.3], open: 1.45, noise: 0.8, lope: [0.045, 0.02], horn: [72, 76, 79], long: 0.4 },
  pickup: { pitch: 0.75, mix: [0.4, 0.24, 0.22, 0.12, 0.06], open: 0.85, noise: 2, lope: [0.08, 0.06], horn: [60, 57], gap: 0.2, long: 0.2 },
  van: { pitch: 0.66, mix: [0.5, 0.16, 0.3, 0.06, 0.02], open: 0.5, noise: 1.7, lope: [0.07, 0.07], horn: [48, 53], long: 0.7 },
  rod: { pitch: 0.56, mix: [0.52, 0.42, 0.06, 0.16, 0.18], open: 1.35, noise: 1.2, lope: [0.095, 0.03], horn: [53, 57, 60], long: 0.55 },
  dare: { pitch: 0.84, mix: [0.3, 0.3, 0.3, 0.34, 0.1], open: 1.4, noise: 1.6, lope: [0.08, 0.05], horn: [60, 64, 67, 72], gap: 0.13, long: 0.12 },
  comet: { pitch: 0.8, mix: [0.38, 0.34, 0.04, 0.2, 0.36], open: 1.55, noise: 0.7, lope: [0.05, 0.015], horn: [67, 72, 76, 79], long: 0.6 },
};
/** Colours of the dash: panel, its lit edge, steering wheel, its lit rim. The instruments are the same in every car, so that they read alike. */
export const TRIM: Record<CarName, readonly [string, string, string, string]> = {
  red: ['#58606c', '#a8b0bc', '#181c28', '#5868a0'],
  blue: ['#34486c', '#7898c8', '#10182c', '#60a0ff'],
  taxi: ['#4c483c', '#b0a070', '#181818', '#d0a828'],
  orange: ['#383c44', '#c87838', '#181818', '#ff9040'],
  pickup: ['#6c4c30', '#b08858', '#2c1c10', '#a87848'],
  van: ['#a09880', '#e8e0c8', '#404040', '#f0e8d8'],
  rod: ['#1c1c24', '#80889c', '#480c08', '#e83828'],
  dare: ['#283c70', '#c8d0e0', '#181818', '#e83828'],
  comet: ['#2c1c48', '#d0a840', '#180c28', '#f0c030'],
};
