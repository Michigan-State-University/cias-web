/**
 *
 * InterventionPage
 *
 */

import React, { memo, useCallback, useEffect, useMemo } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { FormattedMessage, injectIntl } from 'react-intl';
import { createStructuredSelector } from 'reselect';
import { compose } from 'redux';
import { injectReducer, injectSaga } from 'redux-injectors';
import { Row, Col, useScreenClass } from 'react-grid-system';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { createPortal } from 'react-dom';
import { Markup } from 'interweave';

import importIcon from 'assets/svg/import-secondary.svg';

import { colors, fontSizes, themeColors } from 'theme';

import { isInterventionExportFeatureEnabled } from 'utils/env';

import { canFileNewIntervention } from 'models/Folder';

import {
  createInterventionRequest,
  makeSelectInterventionLoader,
  withCreateInterventionSaga,
} from 'global/reducers/intervention';
import {
  fetchInterventionsRequest,
  makeSelectInterventionsReducerState,
  withFetchInterventionsSaga,
  resetImportModalState,
  withInterventionsReducer,
  changeMainDashboardFilterData as changeMainDashboardFilterDataAction,
} from 'global/reducers/interventions';
import { editUserRequest, makeSelectUser } from 'global/reducers/auth';
import { selectFolders } from 'global/reducers/folders';

import Text, { HiddenText } from 'components/Text';
import AppContainer from 'components/Container';
import ErrorAlert from 'components/ErrorAlert';
import H1 from 'components/H1';
import TileRenderer from 'components/TileRenderer';
import SearchInput from 'components/Input/SearchInput';
import Box from 'components/Box';
import Img from 'components/Img';
import { ModalType, useModal } from 'components/Modal';
import { TextButton } from 'components/Button';
import { HelpIconTooltip } from 'components/HelpIconTooltip';

import messages from './messages';
import { InitialRow } from './styled';
import ImportModalContent from './ImportModalContent';
import FiltersModal from './FiltersModal';
import FoldersPanel from './FoldersPanel';
import InterventionDragOverlay from './InterventionDragOverlay';
import { showsNoFilterResults } from './emptyListMessage';
import { useFolderDeepLink } from './useFolderDeepLink';
import { useFolderDragAndDrop } from './useFolderDragAndDrop';

const INITIAL_FETCH_LIMIT = 15;

// The tile is a link, so a drag must not start on a plain click. Kept at module
// scope: a fresh options object would rebuild the sensors array on every render
// and, through dnd-kit's context, re-render every mounted tile.
const POINTER_SENSOR_OPTIONS = { activationConstraint: { distance: 8 } };

const importModalContentRenderer = (props) => <ImportModalContent {...props} />;

export function InterventionPage({
  fetchInterventionsRequest: fetchInterventions,
  interventionsReducerState: {
    interventions,
    interventionsSize,
    loaders: { fetchInterventions: fetchInterventionsLoading },
    errors: { fetchInterventions: fetchInterventionsError },
    shouldRefetch,
    interventionsStates,
    mainDashboardFilterData,
  },
  intl: { formatMessage },
  createInterventionRequest: createIntervention,
  createInterventionLoading,
  user,
  folders,
  resetModalState,
  changeMainDashboardFilterData,
}) {
  const { teamName } = user ?? {};
  const screenClass = useScreenClass();

  const { name, statuses, sharing, starred, tagIds, folderId, unfiled } =
    mainDashboardFilterData;

  const isNarrowScreen = ['xs', 'sm'].includes(screenClass);

  const folderView = { folderId, unfiled };

  useFolderDeepLink(folderView, changeMainDashboardFilterData);

  const {
    dragState,
    draggedName,
    handleDragStart,
    handleDragEnd,
    handleDragCancel,
  } = useFolderDragAndDrop();

  const sensors = useSensors(useSensor(PointerSensor, POINTER_SENSOR_OPTIONS));

  const noFilterResults = showsNoFilterResults(mainDashboardFilterData);

  const createTargetFolder = useMemo(() => {
    const openFolder = folders.find(({ id }) => id === folderId) ?? null;

    return openFolder && canFileNewIntervention(openFolder, user?.id ?? null)
      ? openFolder
      : null;
  }, [folders, folderId, user?.id]);

  const handleCreateIntervention = useCallback(
    () =>
      createIntervention(
        createTargetFolder?.organizationId,
        createTargetFolder?.id ?? null,
      ),
    [createTargetFolder, createIntervention],
  );

  const handleNameFilterChange = (event) => {
    changeMainDashboardFilterData({ name: event.target.value.trim() });
  };

  const handleFiltersApply = (filters) => {
    changeMainDashboardFilterData(filters);
  };

  useEffect(() => {
    handleFetch(0, INITIAL_FETCH_LIMIT);
  }, [mainDashboardFilterData]);

  useEffect(() => {
    if (shouldRefetch) handleFetch(0, INITIAL_FETCH_LIMIT);
  }, [shouldRefetch]);

  const handleFetch = (startIndex, stopIndex) => {
    const realStartIndex = Math.max(startIndex - 1, 0);
    const realStopIndex = stopIndex;

    fetchInterventions({
      paginationData: {
        startIndex: realStartIndex,
        endIndex: realStopIndex,
      },
      filterData: mainDashboardFilterData,
    });
  };

  const { openModal: openImportModal, Modal: ImportModal } = useModal({
    type: ModalType.Modal,
    modalContentRenderer: importModalContentRenderer,
    props: {
      title: formatMessage(messages.importIntervention),
      width: 520,
    },
  });

  const onImportIconClick = () => {
    resetModalState();
    openImportModal();
  };

  if (fetchInterventionsError)
    return <ErrorAlert errorText={fetchInterventionsError} fullPage />;

  return (
    <AppContainer
      height="100% !important"
      display="flex"
      direction="column"
      overflow="clip"
      pt={54}
    >
      <ImportModal />

      {teamName && (
        <InitialRow fluid>
          <Text color={colors.manatee} fontSize={fontSizes.regular}>
            <Markup
              content={formatMessage(messages.teamName, { teamName })}
              noWrap
            />
          </Text>
        </InitialRow>
      )}

      <InitialRow fluid style={{ display: 'flex' }}>
        <HelpIconTooltip
          id="dashboard-cdh"
          tooltipContent={formatMessage(messages.myInterventionsHelp)}
        >
          <H1>
            <FormattedMessage {...messages.myInterventions} />
          </H1>
        </HelpIconTooltip>
        {isInterventionExportFeatureEnabled && (
          <>
            <Box mx={24} width={2} height="100%" bg={colors.linkWater} />

            <TextButton
              buttonProps={{ display: 'flex', align: 'center' }}
              onClick={onImportIconClick}
            >
              <Img
                src={importIcon}
                alt={formatMessage(messages.importIntervention)}
                mr={8}
                mb={2}
              />
              <Text color={themeColors.secondary} fontWeight="bold">
                {formatMessage(messages.importIntervention)}
              </Text>
            </TextButton>
          </>
        )}
      </InitialRow>

      <InitialRow fluid>
        <Row align="center" justify="end">
          <Col xs={12} sm="content" style={{ marginTop: 10, marginBottom: 10 }}>
            <FiltersModal
              currentFilters={{ sharing, statuses, starred, tagIds }}
              onApplyFilters={handleFiltersApply}
            />
          </Col>
          <Col
            xs={12}
            sm={6}
            md={5}
            lg={4}
            style={{ marginTop: 10, marginBottom: 10 }}
          >
            <SearchInput
              value={name}
              onChange={handleNameFilterChange}
              placeholder={formatMessage(messages.filter)}
              aria-label={formatMessage(messages.searchInterventionsLabel)}
              debounceTime={300}
              data-cy="intervention-search-input"
            />
          </Col>
        </Row>
      </InitialRow>

      <HiddenText role="status">
        {interventionsSize === 0 &&
          !fetchInterventionsLoading &&
          noFilterResults && (
            <span data-cy="interventions-empty-state">
              <FormattedMessage {...messages.noFilterResults} />
            </span>
          )}
      </HiddenText>

      {/* Auto-scroll is off on purpose: every drop target is in the always
          visible folders panel, and scrolling the virtualized grid mid-drag
          would unmount the tile being dragged. */}
      {/* `pointerWithin` and not the default `rectIntersection`: the overlay
          rect is the size of the dragged TILE (160px), so several ~36px folder
          rows fall entirely inside it, tie on intersection ratio, and the drop
          lands on whichever row dnd-kit registered first instead of the one
          under the cursor. */}
      <DndContext
        sensors={sensors}
        collisionDetection={pointerWithin}
        autoScroll={false}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <Box
          filled
          display="flex"
          direction={isNarrowScreen ? 'column' : 'row'}
          gap={16}
          overflow="hidden"
        >
          <Box
            width={isNarrowScreen ? '100%' : 240}
            maxHeight={isNarrowScreen ? 200 : '100%'}
            flexShrink={0}
          >
            <FoldersPanel
              view={folderView}
              onChangeView={changeMainDashboardFilterData}
              dragState={dragState}
            />
          </Box>

          <Box
            filled
            flex={1}
            minWidth="0px"
            data-cy="interventions-list"
            data-loading={fetchInterventionsLoading ? 'true' : 'false'}
          >
            <TileRenderer
              containerKey="intervention"
              foldersEnabled
              elements={interventions}
              elementsStates={interventionsStates}
              newLabel={formatMessage(messages.createIntervention)}
              onCreateCall={handleCreateIntervention}
              createLoading={createInterventionLoading}
              onFetchInterventions={handleFetch}
              isLoading={fetchInterventionsLoading}
              filterData={mainDashboardFilterData}
              infiniteLoader={{
                itemCount: interventionsSize,
                minimumBatchSize: 50,
              }}
            />
          </Box>
        </Box>

        {createPortal(
          <DragOverlay dropAnimation={null}>
            {draggedName ? (
              <InterventionDragOverlay name={draggedName} />
            ) : null}
          </DragOverlay>,
          document.body,
        )}
      </DndContext>
    </AppContainer>
  );
}

InterventionPage.propTypes = {
  fetchInterventionsRequest: PropTypes.func.isRequired,
  createInterventionRequest: PropTypes.func,
  interventionsReducerState: PropTypes.object,
  intl: PropTypes.object,
  createInterventionLoading: PropTypes.bool,
  editUser: PropTypes.func,
  user: PropTypes.object,
  resetModalState: PropTypes.func,
  changeMainDashboardFilterData: PropTypes.func,
  folders: PropTypes.array,
};

const mapStateToProps = createStructuredSelector({
  interventionsReducerState: makeSelectInterventionsReducerState(),
  createInterventionLoading: makeSelectInterventionLoader(
    'createInterventionLoading',
  ),
  user: makeSelectUser(),
  folders: selectFolders,
});

const mapDispatchToProps = {
  fetchInterventionsRequest,
  createInterventionRequest,
  editUser: editUserRequest,
  resetModalState: resetImportModalState,
  changeMainDashboardFilterData: changeMainDashboardFilterDataAction,
};

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(
  withConnect,
  memo,
  injectIntl,
  injectSaga(withFetchInterventionsSaga),
  injectSaga(withCreateInterventionSaga),
  injectReducer(withInterventionsReducer),
)(InterventionPage);
