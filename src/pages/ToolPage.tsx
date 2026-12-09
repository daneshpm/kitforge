import { Suspense } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { getToolById } from '../registry/tools';
import { ErrorBoundary } from '../components/ui/ErrorBoundary';
import { ToolShell } from '../components/ui/ToolShell';

export default function ToolPage() {
  const { toolId } = useParams<{ toolId: string }>();
  const tool = getToolById(toolId ?? '');

  if (!tool) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Tool not found</h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          We could not find a tool with ID "{toolId}".
        </p>
        <Link
          to="/directory"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Browse Tool Directory
        </Link>
      </div>
    );
  }

  const ToolComponent = tool.component;

  return (
    <ToolShell tool={tool}>
      <ErrorBoundary key={tool.id} fallbackTitle={`Error in ${tool.name}`}>
        <Suspense
          fallback={
            <div className="flex h-64 flex-col items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/60">
              <Loader2 className="h-6 w-6 animate-spin text-indigo-600 dark:text-indigo-400" />
              <span className="text-xs text-zinc-500 dark:text-zinc-400">Loading {tool.name}...</span>
            </div>
          }
        >
          <ToolComponent tool={tool} />
        </Suspense>
      </ErrorBoundary>
    </ToolShell>
  );
}
