import { InfoOutlined } from '@mui/icons-material';
import withStyles from '@mui/styles/withStyles';
import withTheme from '@mui/styles/withTheme';
import PropTypes from 'prop-types';
import React, { Suspense, useEffect, useRef, useState } from 'react';
import DesignTokenColors from '../../common/components/Style/DesignTokenColors';
import OfficeActions from '../../actions/OfficeActions';
import BallotScrollingContainer from '../Ballot/BallotScrollingContainer';
import { BallotScrollingOuterWrapper } from '../../common/components/Style/ScrollingStyles';
import historyPush from '../../common/utils/historyPush';
import { renderLog } from '../../common/utils/logging';
import toTitleCase from '../../common/utils/toTitleCase';
import BallotStore from '../../stores/BallotStore';
import CandidateStore from '../../stores/CandidateStore';
import SupportStore from '../../stores/SupportStore';
import { sortCandidateList } from '../../utils/positionFunctions';
import {
  DisplayNameWrapper, OfficeHeaderIcons, OfficeItemCompressedWrapper,
  OfficeNameH2, OfficeNamePortion, PrimaryPartyWrapper, VerticalLine,
} from '../Style/BallotStyles';
import OfficeHeaderTripleDotMenu from '../BallotItem/OfficeHeaderTripleDotMenu';

const ShowMoreButtons = React.lazy(() => import(/* webpackChunkName: 'ShowMoreButtons' */ '../Widgets/ShowMoreButtons'));
const OfficeInfoModal = React.lazy(() => import(/* webpackChunkName: 'OfficeInfoModal' */ '../Ballot/OfficeInfoModal'));
const NUMBER_OF_CANDIDATES_TO_DISPLAY = 4;

function OfficeHeldDisplay (props) {
  const {
    officeHeldName,
    representativeList,
    disableAutoRollUp,
    hideOfficeHeader, isFirstBallotItem, officeHeldWeVoteId, officeExplanation,
    organizationWeVoteId,
    primaryParty, useHelpDefeatOrHelpWin, videoUrlHorizontal, videoUrlVertical,
  } = props;

  const [representativeListLength, setRepresentativeListLength] = useState(0);
  // eslint-disable-next-line no-unused-vars
  const [forceRerenderTrigger, setForceRerenderTrigger] = useState(0);
  const [showAllCandidates, setShowAllCandidates] = useState(false);
  const [totalNumberOfCandidates, setTotalNumberOfCandidates] = useState(0);
  const [officeInfoModalOpen, setOfficeInfoModalOpen] = useState(false);
  const [moreInfoIconHovered, setMoreInfoIconHovered] = useState(false);
  const [voterChangedNumberOfCandidates, setVoterChangedNumberOfCandidates] = useState(false);
  const targetRef = useRef(null);

  useEffect(() => {
    const onCandidateStoreChange = () => {
      const totalCandidates = officeHeldWeVoteId ? CandidateStore.getNumberOfCandidatesRetrievedByOffice(officeHeldWeVoteId) : 0;
      setTotalNumberOfCandidates(totalCandidates);
    };

    const onSupportStoreChange = () => {
      // Trigger a re-render when support state changes so that the number of candidates shown can update when a candidate is Chosen or Un-Chosen
      setForceRerenderTrigger((prev) => prev + 1);
      onCandidateStoreChange();
    };

    // Add listeners when the component mounts
    const candidateStoreListener = CandidateStore.addListener(onCandidateStoreChange);
    const supportStoreListener = SupportStore.addListener(onSupportStoreChange);

    // Initial setup
    onCandidateStoreChange();
    setRepresentativeListLength(representativeList?.length || 0);
    // Why is this duplicated?
    setTotalNumberOfCandidates(officeHeldWeVoteId ? CandidateStore.getNumberOfCandidatesRetrievedByOffice(officeHeldWeVoteId) : 0);

    if (officeHeldWeVoteId && !BallotStore.positionListHasBeenRetrievedOnce(officeHeldWeVoteId)) {
      OfficeActions.positionListForBallotItemPublic(officeHeldWeVoteId);
    }

    // Cleanup listeners when the component unmounts
    return () => {
      candidateStoreListener.remove();
      supportStoreListener.remove();
    };
  }, [representativeList, officeHeldWeVoteId]);

  const getCandidatesToRenderCount = () => {
    // How many candidates should we render? If voter has chosen or opposed 1+ candidates, only show those
    if (!representativeList || representativeList.length === 0) {
      return 0;
    }
    // Dale 2026-07-18 I want to leave candidatesToShowForSearchResults in place for the next year in case we need it again.
    // let { candidatesToShowForSearchResults } = this.props;
    // candidatesToShowForSearchResults = candidatesToShowForSearchResults || [];
    const candidatesToShowForSearchResults = [];
    const supportedCandidatesList = representativeList.filter((candidate) => candidatesToShowForSearchResults.includes(candidate.we_vote_id) || (SupportStore.getVoterSupportsByBallotItemWeVoteId(candidate.we_vote_id) && !candidate.withdrawn_from_election));
    const opposedCandidatesList = representativeList.filter((candidate) => candidatesToShowForSearchResults.includes(candidate.we_vote_id) || (SupportStore.getVoterOpposesByBallotItemWeVoteId(candidate.we_vote_id) && !candidate.withdrawn_from_election));
    const supportedAndOpposedCandidatesList = supportedCandidatesList.concat(opposedCandidatesList);
    // console.log('OfficeHeldDisplay getCandidatesToRenderCount showAllCandidates: ', showAllCandidates, ', disableAutoRollUp:', disableAutoRollUp, ', supportedAndOpposedCandidatesList:', supportedAndOpposedCandidatesList, ', representativeList:', representativeList);
    if (showAllCandidates) {
      return representativeList.length;
    } else if (disableAutoRollUp) {
      return NUMBER_OF_CANDIDATES_TO_DISPLAY;
    } else if (supportedCandidatesList && supportedCandidatesList.length > 0) {
      // Used to be:
      // if (supportedAndOpposedCandidatesList && supportedAndOpposedCandidatesList.length > 0)
      // But we don't want to roll-up until an option has been chosen/supported
      return supportedAndOpposedCandidatesList.length;
    } else {
      return NUMBER_OF_CANDIDATES_TO_DISPLAY;
    }
  };

  const getCandidatesToRender = () => {
    // uses representativeList from props of FilterBaseSearch instead of onCandidateStoreChange variable to render list
    // TODO Dale 2026-11-30 We can modify sortCandidateList to work with Representatives
    const sortedRepresentativeList = sortCandidateList(representativeList || []);
    // console.log('getCandidatesToRender representativeList:', representativeList, ', sortedRepresentativeList:', sortedRepresentativeList);
    if (showAllCandidates || disableAutoRollUp) {
      return sortedRepresentativeList;
    }
    const numberOfCandidatesToRender = getCandidatesToRenderCount();
    return sortedRepresentativeList.slice(0, numberOfCandidatesToRender);
  };

  const showAllCandidatesFunction = () => {
    setShowAllCandidates(true);
    setVoterChangedNumberOfCandidates(true);
  };

  const showFewerCandidatesFunction = () => {
    setShowAllCandidates(false);
    setVoterChangedNumberOfCandidates(true);
  };

  useEffect(() => {
    // When rolling up the list of candidates, scroll to the top of the visible candidate
    //  When unfurling more candidates, don't scroll
    //  Gate this useEffect to only run when showAllCandidates is changed by the voter clicking
    if (voterChangedNumberOfCandidates && !showAllCandidates && targetRef.current) {
      targetRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setVoterChangedNumberOfCandidates(false);
  }, [showAllCandidates, voterChangedNumberOfCandidates]);

  const openOfficeInfoModal = () => {
    setOfficeInfoModalOpen(true);
  };

  const closeOfficeInfoModal = () => {
    setOfficeInfoModalOpen(false);
  };

  const handleMoreInfoIconHover = () => {
    setMoreInfoIconHovered(true);
  };

  const handleMoreInfoIconLeave = () => {
    setMoreInfoIconHovered(false);
  };

  const goToCandidateLink = (candidateWeVoteId) => {
    const candidateLink = organizationWeVoteId ?
      `/candidate/${candidateWeVoteId}/btvg/${organizationWeVoteId}` :
      `/candidate/${candidateWeVoteId}/b/btdb`;
    historyPush(candidateLink);
  };

  renderLog('OfficeHeldDisplay');  // Set LOG_RENDER_EVENTS to log all renders

  const officeHeldNameModified = toTitleCase(officeHeldName).replace('(Unexpired)', '(Remainder)');
  const candidatesToRenderCount = getCandidatesToRenderCount();
  const moreCandidatesToDisplay = candidatesToRenderCount < totalNumberOfCandidates;
  const officeExplanationExists = !!officeExplanation;

  return (
    <div>
      <OfficeItemCompressedWrapper>
        <div
          id={`anchor-${officeHeldWeVoteId}`}
          ref={targetRef}
          style={isFirstBallotItem ? { position: 'absolute', top: '-325px', left: 0 } : { position: 'absolute', top: '-260px', left: 0 }}
        />
        {!hideOfficeHeader && (
          <OfficeNameH2>
            <OfficeNamePortion>
              <DisplayNameWrapper>
                {officeHeldNameModified}
              </DisplayNameWrapper>
              {!!primaryParty && (
                <PrimaryPartyWrapper>
                  {' '}
                  (
                  {primaryParty}
                  {' '}
                  Primary)
                </PrimaryPartyWrapper>
              )}
            </OfficeNamePortion>
            <OfficeHeaderIcons>
              {officeExplanationExists && (
                <InfoOutlined
                  style={{ color: moreInfoIconHovered ? DesignTokenColors.primary500 : DesignTokenColors.neutral600, cursor: 'pointer', marginLeft: '8px', marginRight: '6px' }}
                  onMouseEnter={handleMoreInfoIconHover}
                  onMouseLeave={handleMoreInfoIconLeave}
                  onClick={openOfficeInfoModal}
                />
              )}
              {(officeExplanationExists && officeHeldWeVoteId) && (
                <VerticalLine />
              )}
              <OfficeHeaderTripleDotMenu makeVertical officeHeldWeVoteId={officeHeldWeVoteId} />
            </OfficeHeaderIcons>
          </OfficeNameH2>
        )}
        {/* *************************
          Display either a) the candidates the voter supports, or b) the first few candidates running for this office
          ************************* */}
        <OneOfficeRepresentativeList
          candidates={getCandidatesToRender()}
          goToCandidateLink={(candidateWeVoteId) => goToCandidateLink(candidateWeVoteId)}
          useHelpDefeatOrHelpWin={useHelpDefeatOrHelpWin}
        />
        {(moreCandidatesToDisplay) ? (
          <Suspense fallback={<></>}>
            <ShowMoreButtons
              showMoreId={`officeItemCompressedShowMoreFooter-${officeHeldWeVoteId}`}
              showMoreButtonsLink={showAllCandidates ? showFewerCandidatesFunction : showAllCandidatesFunction}
              showMoreCustomText={showAllCandidates ? 'show fewer candidates' : `show all ${totalNumberOfCandidates} candidates`}
              officeWeVoteId={officeHeldWeVoteId}
            />
          </Suspense>
        ) : (
          <>
            {(showAllCandidates && representativeListLength >= totalNumberOfCandidates) && (
              <Suspense fallback={<></>}>
                <ShowMoreButtons
                  showMoreId={`officeItemCompressedShowLessFooter-${officeHeldWeVoteId}`}
                  showMoreButtonsLink={() => showFewerCandidatesFunction()}
                  showMoreButtonWasClicked
                  showLessCustomText="show fewer candidates"
                />
              </Suspense>
            )}
          </>
        )}
        {officeInfoModalOpen && (
          <Suspense fallback={<div>Loading...</div>}>
            <OfficeInfoModal
              isOpen={officeInfoModalOpen}
              onClose={closeOfficeInfoModal}
              officeExplanation={officeExplanation}
              officeName={officeHeldNameModified}
              officeHeldWeVoteId={officeHeldWeVoteId}
              videoUrlHorizontal={videoUrlHorizontal}
              videoUrlVertical={videoUrlVertical}
            />
          </Suspense>
        )}
      </OfficeItemCompressedWrapper>
    </div>
  );
}
OfficeHeldDisplay.propTypes = {
  officeHeldWeVoteId: PropTypes.string.isRequired,
  officeHeldName: PropTypes.string.isRequired,
  representativeList: PropTypes.array,
  disableAutoRollUp: PropTypes.bool,
  hideOfficeHeader: PropTypes.bool,
  isFirstBallotItem: PropTypes.bool,
  officeExplanation: PropTypes.string,
  organizationWeVoteId: PropTypes.string,
  primaryParty: PropTypes.string,
  useHelpDefeatOrHelpWin: PropTypes.bool,
  videoUrlHorizontal: PropTypes.string,
  videoUrlVertical: PropTypes.string,
};

// OneOfficeRepresentativeList takes the list of candidates from props, renders them.
// It takes two props: candidates (the list of candidates to render) and goToCandidateLink (a function to navigate to the candidate's page).
function OneOfficeRepresentativeList ({ candidates, goToCandidateLink, useHelpDefeatOrHelpWin }) {
  return (
    <BallotScrollingOuterWrapper>
      {candidates.map((candidate) => {
        const isSupported = SupportStore.getVoterSupportsByBallotItemWeVoteId(candidate.we_vote_id); // Get support status from SupportStore
        return (
          <BallotScrollingContainer
          key={`candidatePreview-${candidate.we_vote_id}`}
          oneCandidate={candidate}
          goToCandidateLink={goToCandidateLink}
          isSupported={isSupported} // Pass the support status as a prop
          useHelpDefeatOrHelpWin={useHelpDefeatOrHelpWin}
          />
        );
      })}
    </BallotScrollingOuterWrapper>
  );
}
OneOfficeRepresentativeList.propTypes = {
  candidates: PropTypes.array.isRequired,
  goToCandidateLink: PropTypes.func.isRequired,
  useHelpDefeatOrHelpWin: PropTypes.bool,
};

const styles = (theme) => ({
  buttonRoot: {
    fontSize: 12,
    padding: 4,
    minWidth: 60,
    height: 30,
    [theme.breakpoints.down('md')]: {
      minWidth: 60,
      height: 30,
    },
    [theme.breakpoints.down('sm')]: {
      width: 'fit-content',
      minWidth: 50,
      height: 30,
      padding: '0 8px',
      fontSize: 10,
    },
  },
});

export default withTheme(withStyles(styles)(OfficeHeldDisplay));
