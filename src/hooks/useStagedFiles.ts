import { useEffect } from 'react';
import { useApp } from '../context/AppContext';

export function useStagedFiles(onFiles: (files: File[]) => void) {
  const { stagedFiles, consumeStagedFiles } = useApp();

  useEffect(() => {
    if (stagedFiles.length > 0) {
      const files = consumeStagedFiles();
      if (files.length > 0) {
        onFiles(files);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
