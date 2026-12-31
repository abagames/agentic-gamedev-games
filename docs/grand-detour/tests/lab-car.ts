/** The car a lab drives: CAR=blue picks one, TUNE='{"grip":1.3}' tries other settings on it. */
import { tuneOf, type CarName } from '../src/cars.ts';

export const TUNE = { ...tuneOf((process.env.CAR ?? 'red') as CarName), ...JSON.parse(process.env.TUNE ?? '{}') } as ReturnType<typeof tuneOf>;
/** A driver takes bends as near to the limit of this car as of the red one, so cornering in g follows its grip. HANDS=same: every car at the red car's cornering. */
export const HOLD = process.env.HANDS === 'same' ? 1 : TUNE.grip;
