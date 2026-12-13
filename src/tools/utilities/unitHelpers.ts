export type UnitGroup = 'length' | 'weight' | 'temperature' | 'data' | 'area' | 'volume' | 'speed' | 'time';

export const UNIT_FACTORS: Record<Exclude<UnitGroup, 'temperature'>, Record<string, number>> = {
  length: { Meter: 1, Kilometer: 1000, Centimeter: 0.01, Millimeter: 0.001, Mile: 1609.344, Yard: 0.9144, Foot: 0.3048, Inch: 0.0254 },
  weight: { Kilogram: 1, Gram: 0.001, Milligram: 1e-6, Pound: 0.45359237, Ounce: 0.0283495231, 'Metric Ton': 1000 },
  area: { 'Square Meter': 1, 'Square Kilometer': 1e6, 'Square Foot': 0.09290304, 'Square Inch': 0.00064516, 'Square Mile': 2589988.110336, Acre: 4046.8564224, Hectare: 10000 },
  volume: { Liter: 1, Milliliter: 0.001, 'Cubic Meter': 1000, 'US Gallon': 3.785411784, 'US Quart': 0.946352946, 'US Cup': 0.2365882365, 'US Fluid Ounce': 0.0295735295625 },
  speed: { 'Meter/second': 1, 'Kilometer/hour': 1 / 3.6, 'Mile/hour': 0.44704, Knot: 1852 / 3600, 'Foot/second': 0.3048 },
  time: { Second: 1, Millisecond: 0.001, Minute: 60, Hour: 3600, Day: 86400, Week: 604800 },
  data: { Byte: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3, TB: 1024 ** 4, Bit: 0.125 },
};

export const TEMP_UNITS = ['Celsius', 'Fahrenheit', 'Kelvin'];

export function convertTemp(val: number, from: string, to: string): number {
  let c = val;
  if (from === 'Fahrenheit') c = (val - 32) * (5 / 9);
  else if (from === 'Kelvin') c = val - 273.15;

  if (to === 'Fahrenheit') return c * (9 / 5) + 32;
  if (to === 'Kelvin') return c + 273.15;
  return c;
}
