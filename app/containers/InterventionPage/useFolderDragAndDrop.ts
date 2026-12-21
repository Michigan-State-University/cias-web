import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useIntl } from 'react-intl';
import { toast } from 'react-toastify';
import { DragEndEvent, DragStartEvent } from '@dnd-kit/core';

import {
  canFolderAcceptFolder,
  canFolderAcceptIntervention,
  canFolderMoveToRoot,
  canUnfileIntervention,
  DragItemType,
  Folder,
  FolderOwner,
  FolderScope,
  folderOwner,
  getDescendantIds,
  getInterventionFolders,
  haveSameOwner,
  InterventionFoldersMap,
  isInterventionInFolder,
} from 'models/Folder';

import {
  selectFolders,
  moveFolderRequest,
  moveInterventionToFolderRequest,
  removeInterventionFromFolderRequest,
} from 'global/reducers/folders';
import foldersMessages from 'global/reducers/folders/messages';
import { makeSelectInterventionFolders } from 'global/reducers/interventions';
import { makeSelectUserId } from 'global/reducers/auth';

import messages from './messages';
import foldersPanelMessages from './FoldersPanel/messages';
import { EMPTY_DRAG_STATE, FolderPanelDragState } from './FoldersPanel/types';

type DraggedIntervention = {
  type: DragItemType.INTERVENTION;
  interventionId: string;
  organizationId: Nullable<string>;
  name: string;
};

type DraggedFolder = {
  type: DragItemType.FOLDER;
  folder: Folder;
};

type DraggedItem = DraggedIntervention | DraggedFolder;

type DropData = {
  folder?: Folder;
  unfiled?: boolean;
  root?: FolderOwner;
};

const isFolderDrag = (item: Nullable<DraggedItem>): item is DraggedFolder =>
  item?.type === DragItemType.FOLDER;

export const useFolderDragAndDrop = () => {
  const { formatMessage } = useIntl();
  const dispatch = useDispatch();

  const interventionFolders: InterventionFoldersMap = useSelector(
    makeSelectInterventionFolders(),
  );
  const folders: Folder[] = useSelector(selectFolders);
  const currentUserId: Nullable<string> =
    useSelector(makeSelectUserId()) ?? null;

  const [draggedItem, setDraggedItem] = useState<Nullable<DraggedItem>>(null);

  const suppressClickRef = useRef(false);
  const suppressTimeoutRef =
    useRef<Nullable<ReturnType<typeof setTimeout>>>(null);

  const disarmClickSuppression = () => {
    if (suppressTimeoutRef.current) clearTimeout(suppressTimeoutRef.current);

    suppressTimeoutRef.current = null;
    suppressClickRef.current = false;
  };

  // The tiles are links, and dnd-kit stops the click that ends a drag at
  // `document` in the capture phase - below it, neither React nor the anchor
  // ever sees that click, so `Link` cannot call `preventDefault` and the
  // browser follows `href` with a full page load.
  useEffect(() => {
    const swallowClickAfterDrag = (event: MouseEvent) => {
      if (!suppressClickRef.current) return;

      disarmClickSuppression();
      event.preventDefault();
      event.stopPropagation();
    };

    document.addEventListener('click', swallowClickAfterDrag, true);

    return () => {
      document.removeEventListener('click', swallowClickAfterDrag, true);

      if (suppressTimeoutRef.current) clearTimeout(suppressTimeoutRef.current);
    };
  }, []);

  const armClickSuppression = () => {
    if (suppressTimeoutRef.current) clearTimeout(suppressTimeoutRef.current);

    suppressClickRef.current = true;
  };

  // One click is swallowed, the one the drag itself produces. The window is
  // the fallback for a drag that ends without any click at all; dnd-kit drops
  // its own guard ~50 ms after the pointer is released.
  const expireClickSuppression = () => {
    if (suppressTimeoutRef.current) clearTimeout(suppressTimeoutRef.current);

    suppressTimeoutRef.current = setTimeout(disarmClickSuppression, 100);
  };

  const handleDragStart = ({ active }: DragStartEvent) => {
    armClickSuppression();
    setDraggedItem((active?.data?.current as DraggedItem) ?? null);
  };

  const moveFolder = (dragged: DraggedFolder, dropData: DropData) => {
    const { folder } = dragged;
    const descendantIds = new Set(getDescendantIds(folders, folder.id));

    if (dropData.root) {
      if (!canFolderMoveToRoot(folder, dropData.root, currentUserId)) return;

      dispatch(moveFolderRequest(folder.id, null));
      return;
    }

    const targetFolder = dropData.folder;

    if (!targetFolder) return;
    // Already there - nothing to do, and no complaint either.
    if (targetFolder.id === folder.parentId || targetFolder.id === folder.id)
      return;

    if (
      !canFolderAcceptFolder(targetFolder, folder, descendantIds, currentUserId)
    ) {
      const sameOwner = haveSameOwner(
        folderOwner(targetFolder, currentUserId),
        folderOwner(folder, currentUserId),
      );

      toast.info(
        formatMessage(
          sameOwner
            ? foldersPanelMessages.dragFolderNotAllowed
            : foldersPanelMessages.dragFolderOtherScope,
        ),
      );
      return;
    }

    dispatch(moveFolderRequest(folder.id, targetFolder.id));
  };

  const moveIntervention = (
    intervention: DraggedIntervention,
    dropData: DropData,
  ) => {
    const { interventionId, organizationId } = intervention;
    const currentFolders = getInterventionFolders(
      interventionFolders,
      interventionId,
    );

    if (dropData.unfiled) {
      // A drop onto "Unfiled" is a private gesture, so it only ever touches
      // the personal scope. Unfiling from an organization folder changes what
      // the whole organization sees and is done explicitly from the tile menu,
      // where the permission to do so is checked first.
      //
      // The row is already dimmed in these two cases - this is the second line
      // of defence, and it uses the SAME predicate, so dimming and rejection
      // can never disagree.
      if (!canUnfileIntervention(currentFolders)) {
        toast.info(
          formatMessage(
            currentFolders.personal
              ? messages.dragUnfiledStaysInOrganizationFolder
              : messages.dragUnfiledNoPersonalFolder,
          ),
        );
        return;
      }

      dispatch(
        removeInterventionFromFolderRequest(
          interventionId,
          FolderScope.PERSONAL,
        ),
      );
      return;
    }

    const targetFolder = dropData.folder;

    if (!targetFolder) return;

    if (isInterventionInFolder(currentFolders, targetFolder.id)) return;

    // An organization folder only accepts interventions assigned to that same
    // organization. Such a folder is already marked as a disabled drop target,
    // this is the second line of defence.
    if (!canFolderAcceptIntervention(targetFolder, organizationId)) {
      // Two different reasons, two different fixes: the intervention has no
      // organization at all, or it belongs to another one.
      toast.info(
        formatMessage(
          organizationId
            ? foldersMessages.folderOtherOrganization
            : foldersMessages.folderNeedsOrganization,
        ),
      );
      return;
    }

    dispatch(moveInterventionToFolderRequest(interventionId, targetFolder.id));
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setDraggedItem(null);
    expireClickSuppression();

    // Read from the snapshot taken on drag start: the grid is virtualized, so
    // the source tile (and its `data`) can be gone by the time of the drop.
    const item =
      draggedItem ?? (active?.data?.current as DraggedItem | undefined) ?? null;

    if (!over || !item) return;

    const dropData = (over.data?.current as DropData | undefined) ?? {};

    if (isFolderDrag(item)) moveFolder(item, dropData);
    else moveIntervention(item, dropData);
  };

  // dnd-kit calls `onDragCancel` (never `onDragEnd`) when a drag is aborted,
  // e.g. with Escape - without this the overlay would stay on screen and the
  // panel would stay in its "dragging" state.
  const handleDragCancel = () => {
    setDraggedItem(null);
    expireClickSuppression();
  };

  // Everything the panel needs to tell, BEFORE the drop, which rows can
  // accept what is being dragged.
  const dragState: FolderPanelDragState = useMemo(() => {
    if (!draggedItem) return EMPTY_DRAG_STATE;

    if (isFolderDrag(draggedItem)) {
      return {
        ...EMPTY_DRAG_STATE,
        type: DragItemType.FOLDER,
        folder: draggedItem.folder,
        folderDescendantIds: new Set(
          getDescendantIds(folders, draggedItem.folder.id),
        ),
      };
    }

    return {
      ...EMPTY_DRAG_STATE,
      type: DragItemType.INTERVENTION,
      interventionOrganizationId: draggedItem.organizationId,
      interventionFolders: getInterventionFolders(
        interventionFolders,
        draggedItem.interventionId,
      ),
    };
  }, [draggedItem, folders, interventionFolders]);

  const draggedName = isFolderDrag(draggedItem)
    ? draggedItem.folder.name
    : (draggedItem?.name ?? null);

  return {
    dragState,
    draggedName,
    handleDragStart,
    handleDragEnd,
    handleDragCancel,
  };
};
