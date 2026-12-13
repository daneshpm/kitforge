import type { Spec } from './types';
import { JSON_SPECS } from './jsonSpecs';
import { DATA_SPECS } from './dataSpecs';
import { WEB_SPECS } from './webSpecs';
import { NET_SPECS } from './netSpecs';
import { TEXT_SPECS } from './textSpecs';

export const ALL_SPECS: Record<string, Spec> = { ...JSON_SPECS, ...DATA_SPECS, ...WEB_SPECS, ...NET_SPECS, ...TEXT_SPECS };
