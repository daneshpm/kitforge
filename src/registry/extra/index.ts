import type { ToolDefinition } from '../../types/tool';

// Every sibling file in this folder default-exports a ToolDefinition[]; they are merged here automatically.
const modules = import.meta.glob<{ default: ToolDefinition[] }>(['./*.ts', '!./index.ts'], { eager: true });

export const EXTRA_TOOLS: ToolDefinition[] = Object.keys(modules)
  .sort()
  .flatMap((key) => modules[key].default);
