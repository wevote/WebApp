import { ArrowForwardIos, ArrowBackIos, ExpandLess, ExpandMore } from '@mui/icons-material';
import PropTypes from 'prop-types';
import React, { Component, Suspense } from 'react';
import styled from 'styled-components';
import TagManager from 'react-gtm-module';
import DesignTokenColors from '../../common/components/Style/DesignTokenColors';
import { BallotHorizontallyScrollingContainer, BallotScrollingInnerWrapper, LeftArrowInnerWrapper, LeftArrowOuterWrapper, RightArrowInnerWrapper, RightArrowOuterWrapper } from '../../common/components/Style/ScrollingStyles';
import HeartFavoriteToggleLoader from '../../common/components/Widgets/HeartFavoriteToggle/HeartFavoriteToggleLoader';
import { handleHorizontalScroll } from '../../common/utils/leftRightArrowCalculation';
import normalizedImagePath from '../../common/utils/normalizedImagePath';
import AppObservableStore from '../../common/stores/AppObservableStore';
import CandidateStore from '../../stores/CandidateStore';
import PoliticianStore from '../../common/stores/PoliticianStore';
import IssueStore from '../../stores/IssueStore';
import SupportStore from '../../stores/SupportStore';
import VoterStore from '../../stores/VoterStore';
import {
  Candidate,
  CandidateNameH4,
  CandidateNameAndPartyWrapper,
  CandidateParty,
  CandidateImageAndMatchWrapper,
} from '../Style/BallotStyles';

import BallotMatchIndicator from '../BallotItem/BallotMatchIndicator';
import PositionRowListCompressed from './PositionRowListCompressed';
import BallotMatchIndicator2024 from '../BallotItem/BallotMatchIndicator2024';
import lookupPageNameAndPageTypeDict, { drawerNames, getPageDetails } from '../../utils/lookupPageNameAndPageTypeDict';
import webAppConfig from '../../config';
import BallotStore from '../../stores/BallotStore';

// const DelayedLoad = React.lazy(() => import(/* webpackChunkName: 'DelayedLoad' */ '../../common/components/Widgets/DelayedLoad'));
const CandidateOpinionsColumn = React.lazy(() => import(/* webpackChunkName: 'CandidateOpinionsColumn' */ './CandidateOpinionsColumn'));
const ImageHandler = React.lazy(() => import(/* webpackChunkName: 'ImageHandler' */ '../ImageHandler'));
const IssuesByBallotItemDisplayList = React.lazy(() => import(/* webpackChunkName: 'IssuesByBallotItemDisplayList' */ '../Values/IssuesByBallotItemDisplayList'));
const ItemActionBar = React.lazy(() => import(/* webpackChunkName: 'ItemActionBar' */ '../Widgets/ItemActionBar/ItemActionBar'));
const VoterPositionEntryAndDisplay = React.lazy(() => import(/* webpackChunkName: 'VoterPositionEntryAndDisplay' */ '../PositionItem/VoterPositionEntryAndDisplay'));

const hideItemActionBar = false;
const hideCandidateDetails = false; // supportedCandidatesList.length;
const futureFeaturesDisabled = true;
const nextReleaseFeaturesEnabled = webAppConfig.ENABLE_NEXT_RELEASE_FEATURES === undefined ? false : webAppConfig.ENABLE_NEXT_RELEASE_FEATURES;

// Column width constants for the 4-column candidate layout (matching measures total ~895px)
const ISSUES_WIDTH = 240;
const OPINIONS_WIDTH = 327;
const ENDORSEMENT_SINGLE = 328;
const ENDORSEMENT_BOTH = 200;

class BallotScrollingContainer extends Component {
  static computeHasIssues (ballotItemWeVoteId) {
    const issuesFollowing = IssueStore.getIssuesSupportingThisBallotItemVoterIsFollowing(ballotItemWeVoteId) || [];
    const issuesNotFollowing = IssueStore.getIssuesSupportingThisBallotItemVoterNotFollowing(ballotItemWeVoteId) || [];
    return (issuesFollowing.length + issuesNotFollowing.length) > 0;
  }

  constructor (props) {
    super(props);
    this.candidateDetailsId = `candidateDetails-${Math.random().toString(36).slice(2, 11)}`;
    this.scrollElement = React.createRef();
    this.resizeObserver = null;
    const isChosen = SupportStore.getVoterSupportsByBallotItemWeVoteId(props.oneCandidate.we_vote_id);
    this.state = {
      hideLeftArrow: true,
      hideRightArrow: true,
      hasEndorsements: false,
      hasIssues: BallotScrollingContainer.computeHasIssues(props.oneCandidate.we_vote_id),
      isChosen,
      isExpanded: !isChosen,
    };

    this.onClickShowOrganizationModalWithBallotItemInfo = this.onClickShowOrganizationModalWithBallotItemInfo.bind(this);
    this.onClickShowOrganizationModalWithPositions = this.onClickShowOrganizationModalWithPositions.bind(this);
    this.onClickShowOrganizationModalWithBallotItemInfoAndPositions = this.onClickShowOrganizationModalWithBallotItemInfoAndPositions.bind(this);
  }

  componentDidMount () {
    this.issueStoreListener = IssueStore.addListener(this.onIssueStoreChange);
    this.supportStoreListener = SupportStore.addListener(this.onSupportStoreChange);
    //  calls function when horizontal scrolling container size changes
    this.resizeObserver = new ResizeObserver(() => {
      this.checkArrowVisibility();
    });

    if (this.scrollElement.current) {
      this.resizeObserver.observe(this.scrollElement.current);
    }
  }

  componentWillUnmount () {
    if (this.issueStoreListener) {
      this.issueStoreListener.remove();
    }
    if (this.supportStoreListener) {
      this.supportStoreListener.remove();
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }

  onIssueStoreChange = () => {
    const { oneCandidate } = this.props;
    const hasIssues = BallotScrollingContainer.computeHasIssues(oneCandidate.we_vote_id);
    if (hasIssues !== this.state.hasIssues) {
      this.setState({ hasIssues });
    }
  };

  onSupportStoreChange = () => {
    const { oneCandidate } = this.props;
    const { isChosenPrevious: isChosen } = this.state;
    const isChosenNew = SupportStore.getVoterSupportsByBallotItemWeVoteId(oneCandidate.we_vote_id);
    if (isChosen !== isChosenNew) {
      this.setState({
        isChosen: isChosenNew,
        isExpanded: !isChosenNew,
      });
    }
  };

  onClickShowOrganizationModalWithBallotItemInfo (candidateWeVoteId) {
    AppObservableStore.setOrganizationModalBallotItemWeVoteId(candidateWeVoteId);
    AppObservableStore.setShowOrganizationModal(true);
    AppObservableStore.setHideOrganizationModalPositions(true);
  }

  onClickShowOrganizationModalWithPositions (candidateWeVoteId) {
    AppObservableStore.setOrganizationModalBallotItemWeVoteId(candidateWeVoteId);
    AppObservableStore.setShowOrganizationModal(true);
    AppObservableStore.setHideOrganizationModalBallotItemInfo(true);
  }

  onClickShowOrganizationModalWithBallotItemInfoAndPositions (candidateWeVoteId, buttonId) {
    const { location: { pathname: currentPathname } } = window;
    const currentPageDetails = lookupPageNameAndPageTypeDict(currentPathname);
    const { oneCandidate } = this.props;
    const politicianWeVoteId = oneCandidate ? oneCandidate.politician_we_vote_id : null;
    const dataLayerObject = {
      actionDetails: { actionType: 'openModal', buttonId },
      event: 'action',
      pageDetails: getPageDetails(),
      destinationDetails: {
        pageName: 'CandidateModal',
        pageType: currentPageDetails.pageType,
        pathname: currentPathname,
        destinationPageDrawerName: drawerNames.organizationModal,
      },
      userDetails: VoterStore.getAnalyticsUserDetails(),
    };
    if (candidateWeVoteId) {
      dataLayerObject.candidateDetails = CandidateStore.getAnalyticsCandidateDetails(candidateWeVoteId);
    }
    const electionDetails = BallotStore.getAnalyticsElectionDetails();
    if (electionDetails && electionDetails.electionDate) {
      dataLayerObject.electionDetails = electionDetails;
    }
    if (politicianWeVoteId) {
      const politicianDetails = PoliticianStore.getAnalyticsPoliticianDetails(politicianWeVoteId);
      // Only include fields that have valid values
      const filteredPoliticianDetails = {};
      Object.entries(politicianDetails).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          filteredPoliticianDetails[key] = value;
        }
      });
      if (Object.keys(filteredPoliticianDetails).length > 0) {
        dataLayerObject.politicianDetails = filteredPoliticianDetails;
      }
    }
    // console.log('Pushing to dataLayer:', dataLayerObject);
    TagManager.dataLayer({ dataLayer: dataLayerObject });
    AppObservableStore.setOrganizationModalBallotItemWeVoteId(candidateWeVoteId);
    AppObservableStore.setShowOrganizationModal(true);
  }

  checkArrowVisibility = () => {
    const el = this.scrollElement.current;
    if (el) {
      if (el.scrollWidth > el.clientWidth) {
        this.setState({
          hideLeftArrow: el.scrollLeft <= 0,
          hideRightArrow: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1,
        });
      } else {
        this.setState({
          hideLeftArrow: true,
          hideRightArrow: true,
        });
      }
    }
  };

  // Add data-modal-trigger attribute to elements that should be triggered
  handleContainerClick = (e, weVoteId, buttonId) => {
    const { target } = e;
    if (target.hasAttribute('data-modal-trigger')) {
      this.onClickShowOrganizationModalWithBallotItemInfoAndPositions(weVoteId, buttonId);
    }
  };

  checkCandidateHasEndorsements = (value) => {
    this.setState({ hasEndorsements: value });
  };

  toggleCandidateDetails = () => {
    this.setState(({ isExpanded }) => ({ isExpanded: !isExpanded }), () => {
      if (this.scrollElement.current) {
        this.scrollElement.current.scrollLeft = 0;
      }
      this.checkArrowVisibility();
    });
  };

  render () {
    const {
      candidateCount, externalUniqueId, isFirstBallotItem,
      limitNumberOfCandidatesShownToThisNumber, oneCandidate, useHelpDefeatOrHelpWin,
    } = this.props;
    const {
      hasEndorsements, hideLeftArrow, hideRightArrow, isChosen, isExpanded,
    } = this.state;
    const candidatePartyText = oneCandidate.party && oneCandidate.party.length ? `${oneCandidate.party}` : '';
    const avatarCompressed = 'card-main__avatar-compressed';
    const avatarBackgroundImage = normalizedImagePath('../img/global/svg-icons/avatar-generic.svg');
    // Placeholder for dynamic match level
    const matchLevel = 'Good Match';

    // Convert matchLevel string to boolean props
    const isBestMatch = matchLevel === 'Best Match';
    const isGoodMatch = matchLevel === 'Good Match';
    const isFairMatch = matchLevel === 'Fair Match';
    const isPoorMatch = matchLevel === 'Poor Match';
    const isItAMatch = matchLevel === 'Is it a Match?';
    const noData = matchLevel === 'No Data';
    const pigsCanFly = false;

    const positionCounts = CandidateStore.getNumberOfPositionsByCandidateWeVoteId(oneCandidate.we_vote_id);
    const hasSupport = positionCounts.numberOfAllSupportPositions > 0;
    const hasOppose = positionCounts.numberOfAllOpposePositions > 0;
    const hasContentBeforeOpinions = this.state.hasIssues || hasSupport || hasOppose;
    const endorsementColWidth = (hasSupport && hasOppose) ? ENDORSEMENT_BOTH : ENDORSEMENT_SINGLE;

    return (
      <CandidateCardWrapper $isChosen={isChosen}>
        <CandidateDetailsToggle
          type="button"
          aria-controls={this.candidateDetailsId}
          aria-expanded={isExpanded}
          onClick={this.toggleCandidateDetails}
        >
          {isExpanded ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
          {isExpanded ? 'Show less' : 'Show more'}
        </CandidateDetailsToggle>
        <BallotScrollingInnerWrapper>
          <LeftArrowOuterWrapper className="u-show-desktop-tablet">
            <LeftArrowInnerWrapper id="candidateLeftArrowDesktop" onClick={() => { handleHorizontalScroll(this.scrollElement.current, -640, this.checkArrowVisibility, 24); }}>
              {hideLeftArrow ? null : <ArrowBackIos classes={{ fontSize: 'medium' }} />}
            </LeftArrowInnerWrapper>
          </LeftArrowOuterWrapper>
          <BallotHorizontallyScrollingContainer
            ref={this.scrollElement}
            id={`ballotItemScrollingArea-${oneCandidate.we_vote_id}`}
            isChosen={false}
            onScroll={this.checkArrowVisibility}
            showLeftGradient={isExpanded && !hideLeftArrow}
            showRightGradient={isExpanded && !hideRightArrow}
            hasEndorsements={isExpanded && hasEndorsements}
            onClick={(e) => this.handleContainerClick(e, oneCandidate.we_vote_id, `ballotItemScrollingArea-${oneCandidate.we_vote_id}`)}
            style={{ display: 'flex', flexDirection: 'column', whiteSpace: 'normal', borderBottom: 'none', backgroundColor: 'transparent', boxShadow: 'none' }}
          >
            <CandidateContentLayout $isExpanded={isExpanded}>
              {/* Candidate identity stays visible when collapsed. */}
              <CandidateTopSection
                data-candidate-identity
                data-modal-trigger
                className="u-cursor--pointer"
              >
                <CandidateNameRow>
                  <Candidate data-modal-trigger>
                    <CandidateImageAndMatchWrapper data-modal-trigger>
                      <Suspense fallback={<></>}>
                        <ImageHandler
                          className={avatarCompressed}
                          ballotItemWeVoteId={oneCandidate.we_vote_id}
                          sizeClassName="icon-candidate-small u-push--sm "
                          imageUrl={oneCandidate.candidate_photo_url_large}
                          alt=""
                          kind_of_ballot_item="CANDIDATE"
                          style={{ backgroundImage: { avatarBackgroundImage } }}
                        />
                      </Suspense>
                      {pigsCanFly && (
                      <BallotMatchIndicator oneCandidate={oneCandidate} />
                      )}
                    </CandidateImageAndMatchWrapper>
                    <CandidateNameAndPartyWrapper data-modal-trigger>
                      <CandidateNameWithHeart>
                        <CandidateNameH4
                          data-modal-trigger
                          showAsLink
                        >
                          {oneCandidate.ballot_item_display_name}
                        </CandidateNameH4>
                        {!!(oneCandidate.linked_campaignx_we_vote_id) && (
                        <HeartFavoriteToggleLocalWrapper>
                          <HeartFavoriteToggleLoader campaignXWeVoteId={oneCandidate.linked_campaignx_we_vote_id} supportPolitician />
                        </HeartFavoriteToggleLocalWrapper>
                        )}
                      </CandidateNameWithHeart>
                      <CandidateParty data-modal-trigger>
                        {candidatePartyText}
                      </CandidateParty>
                      {pigsCanFly && (
                      <BallotMatchIndicator2024
                        isBestMatch={isBestMatch}
                        isGoodMatch={isGoodMatch}
                        isFairMatch={isFairMatch}
                        isPoorMatch={isPoorMatch}
                        isItAMatch={isItAMatch}
                        noData={noData}
                      />
                      )}
                    </CandidateNameAndPartyWrapper>
                  </Candidate>
                </CandidateNameRow>
              </CandidateTopSection>

              <OwnOpinionColumn $isExpanded={isExpanded} $hasContentBefore={hasContentBeforeOpinions} data-voter-opinion>
                <Suspense fallback={null}>
                  <VoterPositionEntryAndDisplay
                    ballotItemWeVoteId={oneCandidate.we_vote_id}
                    compactMode
                    externalUniqueId={`CandidateOpinionsColumn-${oneCandidate.we_vote_id}`}
                    hideEmptyOpinion={!isExpanded}
                    noBottomMargin
                    politicianWeVoteId={oneCandidate.politician_we_vote_id}
                  />
                </Suspense>
              </OwnOpinionColumn>

              <ColumnsRow id={this.candidateDetailsId} hidden={!isExpanded}>
                <EndorsementColumns>
                  {/* Left column: Issues */}
                  <IssuesColumn $hasIssues={this.state.hasIssues}>
                    {!hideCandidateDetails && (
                    <Suspense fallback={<></>}>
                      <IssuesByBallotItemDisplayList
                        ballotItemDisplayName={oneCandidate.ballot_item_display_name}
                        ballotItemWeVoteId={oneCandidate.we_vote_id}
                        externalUniqueId={`officeItemCompressed-${oneCandidate.we_vote_id}-${externalUniqueId}`}
                        handleContainerClick={(e) => this.handleContainerClick(e, oneCandidate.we_vote_id, `officeItemCompressed-${oneCandidate.we_vote_id}-${externalUniqueId}`)}
                      />
                    </Suspense>
                    )}
                  </IssuesColumn>

                  {/* Support column */}
                  {hasSupport && (
                  <FlexColumn $hasIssues={this.state.hasIssues} data-modal-trigger style={{ flex: `0 0 ${endorsementColWidth}px`, maxWidth: endorsementColWidth }}>
                    <PositionRowListCompressed
                      ballotItemWeVoteId={oneCandidate.we_vote_id}
                      showSupport
                      firstInstance={isFirstBallotItem}
                      checkCandidateHasEndorsements={this.checkCandidateHasEndorsements}
                    />
                  </FlexColumn>
                  )}

                  {/* Oppose column */}
                  {hasOppose && (
                  <FlexColumn $hasIssues={this.state.hasIssues} data-modal-trigger style={{ flex: `0 0 ${endorsementColWidth}px`, maxWidth: endorsementColWidth }}>
                    <PositionRowListCompressed
                      ballotItemWeVoteId={oneCandidate.we_vote_id}
                      showOppose
                      firstInstance={isFirstBallotItem}
                      checkCandidateHasEndorsements={this.checkCandidateHasEndorsements}
                    />
                  </FlexColumn>
                  )}

                </EndorsementColumns>
                {/* Right column: Opinions */}
                <Suspense fallback={<></>}>
                  <CandidateOpinionsColumn
                    candidateWeVoteId={oneCandidate.we_vote_id}
                    hasOtherColumns={hasContentBeforeOpinions}
                  />
                </Suspense>
              </ColumnsRow>
            </CandidateContentLayout>
          </BallotHorizontallyScrollingContainer>
          {(candidateCount < limitNumberOfCandidatesShownToThisNumber) && (
          <div>
            <HrSeparator />
          </div>
          )}
          <RightArrowOuterWrapper className="u-show-desktop-tablet">
            <RightArrowInnerWrapper id="candidateRightArrowDesktop" onClick={() => { handleHorizontalScroll(this.scrollElement.current, 640, this.checkArrowVisibility, 24); }}>
              {hideRightArrow ? null : <ArrowForwardIos classes={{ fontSize: 'medium' }} />}
            </RightArrowInnerWrapper>
          </RightArrowOuterWrapper>
        </BallotScrollingInnerWrapper>
        {/* ItemActionBar below the scrolling area, full width */}
        {!hideItemActionBar && (
          <ItemActionBarOutsideWrapper>
            <Suspense fallback={<></>}>
              <ItemActionBar
                ballotItemWeVoteId={oneCandidate.we_vote_id}
                ballotItemDisplayName={oneCandidate.ballot_item_display_name}
                commentButtonHide
                externalUniqueId={`OfficeItemCompressed-ItemActionBar-${oneCandidate.we_vote_id}-${externalUniqueId}`}
                hidePositionPublicToggle={!futureFeaturesDisabled && nextReleaseFeaturesEnabled}
                hideStackedFooterDetails={!isExpanded}
                politicianWeVoteId={oneCandidate.politician_we_vote_id}
                positionPublicToggleWrapAllowed
                shareButtonHide
                showCandidateStaffAndChat
                useHelpDefeatOrHelpWin={useHelpDefeatOrHelpWin}
              />
            </Suspense>
          </ItemActionBarOutsideWrapper>
        )}
      </CandidateCardWrapper>
    );
  }
}

BallotScrollingContainer.propTypes = {
  externalUniqueId: PropTypes.string,
  isFirstBallotItem: PropTypes.bool,
  candidateCount: PropTypes.number,
  limitNumberOfCandidatesShownToThisNumber: PropTypes.number,
  oneCandidate: PropTypes.object,
  useHelpDefeatOrHelpWin: PropTypes.bool,
};

// Styles

const CandidateCardWrapper = styled('div').withConfig({
  shouldForwardProp: (prop) => prop !== '$isChosen',
})(({ $isChosen }) => `
  display: flex;
  flex-direction: column;
  background-color: ${$isChosen ? DesignTokenColors.confirmation50 : ''};
  border-left: ${$isChosen ? `5px solid ${DesignTokenColors.confirmation900}` : ''};
  box-shadow: ${$isChosen ? '0 2px 4px rgba(0, 0, 0, 0.12)' : 'none'};
  transition: box-shadow 0.2s ease, background-color 0.3s ease;
  border-bottom: 1px solid #ddd;
  margin-bottom: 12px;
  &:hover {
    background-color: ${$isChosen ? DesignTokenColors.confirmation50 : DesignTokenColors.neutral50};
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.12);
  }
  ${LeftArrowOuterWrapper},
  ${RightArrowOuterWrapper} {
    background: transparent;
  }
`);

const CandidateNameRow = styled('div')`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px 4px;
`;

const CandidateDetailsToggle = styled('button')`
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: 4px;
  margin: 4px 8px 0;
  padding: 4px;
  border: 0;
  background: transparent;
  color: ${DesignTokenColors.neutral600};
  font-size: 12px;
  line-height: 20px;
  &:hover {
    text-decoration: underline;
  }
  &:focus-visible {
    outline: 2px solid ${DesignTokenColors.primary600};
    outline-offset: 2px;
  }
`;

const CandidateNameWithHeart = styled('div')`
  display: flex;
  align-items: center;
  gap: 4px;
  & button {
    white-space: nowrap;
  }
`;

const CandidateContentLayout = styled('div')`
  display: grid;
  grid-template-columns: ${({ $isExpanded }) => ($isExpanded ? `max-content ${OPINIONS_WIDTH}px` : 'max-content max-content')};
  grid-template-areas: ${({ $isExpanded }) => ($isExpanded ? `
    'identity identity'
    'details opinions-heading'
    'details own-opinion'
    'details public-opinions'
  ` : "'identity own-opinion'")};
  column-gap: 16px;
  ${({ $isExpanded }) => ($isExpanded ? '' : `
    align-items: center;
    ${CandidateNameAndPartyWrapper} {
      max-width: none;
    }
  `)}
`;

const CandidateTopSection = styled('div')`
  grid-area: identity;
  padding: 0 8px;
`;

const ColumnsRow = styled('div')`
  display: contents;
  &[hidden] {
    display: none;
  }
`;

const EndorsementColumns = styled('div')`
  grid-area: details;
  display: flex;
  gap: 16px;
`;

const ISSUES_SPACER_WIDTH = 80;
const IssuesColumn = styled('div').withConfig({
  shouldForwardProp: (prop) => prop !== '$hasIssues',
})(({ $hasIssues }) => `
  ${$hasIssues ? `
    flex: 0 0 ${ISSUES_WIDTH}px;
    max-width: ${ISSUES_WIDTH}px;
    padding: 0 16px 8px 8px;
  ` : `
    flex: 0 0 ${ISSUES_SPACER_WIDTH}px;
    max-width: ${ISSUES_SPACER_WIDTH}px;
  `}
`);

const FlexColumn = styled('div').withConfig({
  shouldForwardProp: (prop) => prop !== '$hasIssues',
})(({ $hasIssues }) => `
  border-left: ${$hasIssues ? '1px solid #ddd' : 'none'};
  padding-left: ${$hasIssues ? '16px' : '0'};
`);

const OwnOpinionColumn = styled('div')`
  grid-area: own-opinion;
  width: ${OPINIONS_WIDTH}px;
  ${({ $isExpanded, $hasContentBefore }) => ($isExpanded && $hasContentBefore ? `
    border-left: 1px solid #ddd;
    padding-left: 16px;
  ` : '')}
  &:empty {
    display: none;
  }
`;

const HeartFavoriteToggleLocalWrapper = styled('div')`
  margin-left: 18px;
  max-width: 200px;
  width: 125px;
`;

const HrSeparator = styled('hr')`
  width: 95%;
`;

const ItemActionBarOutsideWrapper = styled('div')`
  display: flex;
  flex-direction: row;
  align-items: center;
  width: 100%;
  margin-top: 12px;
  padding-left: 8px;
  padding-bottom: 12px;
  box-sizing: border-box;
`;

export default BallotScrollingContainer;
