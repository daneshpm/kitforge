import { createServer } from 'vite';
const s = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { TOOLS_REGISTRY: T } = await s.ssrLoadModule('/src/registry/tools.ts');
await s.close();
console.log(T.filter(t=>t.category==='pdf').map(t=>t.id+' | '+t.name).join('\n'));
