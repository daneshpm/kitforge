import { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

/** Hands files staged from the home-page drop zone to the tool exactly once. */
export function useStagedFiles(onFiles: (files: File[]) => void) {
  const { stagedFiles, consumeStagedFiles } = useApp();
  const handled = useRef<File[] | null>(null);

  useEffect(() => {
    if (stagedFiles.length === 0 || handled.current === stagedFiles) return;
    handled.current = stagedFiles;
    const files = consumeStagedFiles();
    if (files.length > 0) onFiles(files);
    // run once on mount: staged files are only set right before navigating to a tool
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
