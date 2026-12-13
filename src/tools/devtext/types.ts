/* eslint-disable @typescript-eslint/no-explicit-any */
export type O = Record<string, any>;
export interface Opt {
  key: string;
  label: string;
  type: 'check' | 'select' | 'text' | 'number' | 'area';
  def: string | number | boolean;
  choices?: string[];
}
export interface Spec {
  input?: { label: string; sample: string; rows?: number } | null;
  input2?: { label: string; sample: string; rows?: number };
  opts?: Opt[];
  gen?: boolean;
  ext?: string;
  mime?: string;
  run: (a: string, b: string, o: O) => string | Promise<string>;
}
export const sel = (key: string, label: string, choices: string[], def?: string): Opt => ({ key, label, type: 'select', choices, def: def ?? choices[0] });
export const chk = (key: string, label: string, def = false): Opt => ({ key, label, type: 'check', def });
export const txt = (key: string, label: string, def = ''): Opt => ({ key, label, type: 'text', def });
export const num = (key: string, label: string, def: number): Opt => ({ key, label, type: 'number', def });
export const area = (key: string, label: string, def = ''): Opt => ({ key, label, type: 'area', def });
