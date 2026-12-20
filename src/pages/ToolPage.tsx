import { Suspense } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getToolById } from '../registry/tools';
import { ErrorBoundary } from '../components/ui/ErrorBoundary';
import { ToolSkeleton } from '../components/layout/PageParts';
import { ToolShell } from '../components/ui/ToolShell';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { TOOL_SEO } from '../content/seo';

export default function ToolPage() {
  const { toolId } = useParams<{ toolId: string }>();
  const tool = getToolById(toolId ?? '');
  const seo = tool ? TOOL_SEO[tool.id] : undefined;
  useDocumentTitle(seo ? `${seo.title} | KitForge` : tool ? tool.name : 'Tool not found', !!seo);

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
        <Suspense fallback={<ToolSkeleton name={tool.name} />}>
          <ToolComponent tool={tool} />
        </Suspense>
      </ErrorBoundary>
    </ToolShell>
  );
}
