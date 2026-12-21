import { useEffect, useRef } from 'react';
import { useHistory, useLocation } from 'react-router';

import { isUuid } from 'utils/uuid';

import { FolderView } from './FoldersPanel/types';

export const FOLDER_QUERY_KEY = 'folder';
export const UNFILED_QUERY_VALUE = 'unfiled';

/**
 * Keeps the folder view in the URL, so that it survives a refresh and can be
 * sent to somebody else. Reading happens once, on mount - afterwards the
 * redux filter state is the source of truth and the URL only follows it.
 */
export const useFolderDeepLink = (
  view: FolderView,
  onChangeView: (view: FolderView) => void,
) => {
  const history = useHistory();
  const location = useLocation();
  // The writer effect must not run on mount WHEN the URL already carries the
  // parameter: `view` still holds the default (empty) value at that point, and
  // writing it would strip the very parameter the reader is about to apply.
  const isFirstWrite = useRef(true);

  const replaceFolderParam = (nextParam: Nullable<string>) => {
    const searchParams = new URLSearchParams(location.search);

    if (nextParam) searchParams.set(FOLDER_QUERY_KEY, nextParam);
    else searchParams.delete(FOLDER_QUERY_KEY);

    const search = searchParams.toString();

    history.replace({
      pathname: location.pathname,
      search: search ? `?${search}` : '',
    });
  };

  useEffect(() => {
    const folderParam = new URLSearchParams(location.search).get(
      FOLDER_QUERY_KEY,
    );

    if (!folderParam) return;

    if (folderParam === UNFILED_QUERY_VALUE) {
      if (!view.unfiled) onChangeView({ folderId: null, unfiled: true });
      return;
    }

    if (!isUuid(folderParam)) {
      replaceFolderParam(null);
      return;
    }

    if (view.folderId !== folderParam || view.unfiled) {
      onChangeView({ folderId: folderParam, unfiled: false });
    }
  }, []);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);

    if (isFirstWrite.current) {
      isFirstWrite.current = false;

      const hasFolderParam = !!searchParams.get(FOLDER_QUERY_KEY);
      const isDefaultView = !view.folderId && !view.unfiled;

      if (hasFolderParam || isDefaultView) return;
    }

    const currentParam = searchParams.get(FOLDER_QUERY_KEY);

    let nextParam: Nullable<string> = null;
    if (view.folderId) nextParam = view.folderId;
    else if (view.unfiled) nextParam = UNFILED_QUERY_VALUE;

    if (currentParam === nextParam) return;

    replaceFolderParam(nextParam);
  }, [view.folderId, view.unfiled]);
};
