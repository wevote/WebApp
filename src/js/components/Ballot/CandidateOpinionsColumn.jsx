import PropTypes from 'prop-types';
import React, { Component } from 'react';
import styled from 'styled-components';
import DesignTokenColors from '../../common/components/Style/DesignTokenColors';
import { renderLog } from '../../common/utils/logging';
import AppObservableStore from '../../common/stores/AppObservableStore';
import CandidateStore from '../../stores/CandidateStore';
import OrganizationStore from '../../stores/OrganizationStore';
import VoterStore from '../../stores/VoterStore';
import { getPositionFollowersCount } from './opinionsHelpers';
import PositionList from './PositionList';

const OPINIONS_TO_SHOW = 2;

class CandidateOpinionsColumn extends Component {
  constructor (props) {
    super(props);
    this.state = {
      opinions: [],
      opinionsCount: 0,
    };
  }

  componentDidMount () {
    this.candidateStoreListener = CandidateStore.addListener(this.onStoreChange.bind(this));
    this.organizationStoreListener = OrganizationStore.addListener(this.onStoreChange.bind(this));
    this.onStoreChange();
  }

  componentWillUnmount () {
    this.candidateStoreListener.remove();
    this.organizationStoreListener.remove();
  }

  onStoreChange () {
    const { candidateWeVoteId } = this.props;
    const allPositions = CandidateStore.getAllCachedPositionsByCandidateWeVoteId(candidateWeVoteId);
    const currentVoterWeVoteId = VoterStore.getLinkedOrganizationWeVoteId();
    const opinions = allPositions
      .filter(
        (position) => position.is_support &&
          position.statement_text && position.statement_text.length > 0 &&
          !(position.speaker_display_name && position.speaker_display_name.startsWith('Voter-')) &&
          position.speaker_we_vote_id !== currentVoterWeVoteId,
      )
      .sort((a, b) => getPositionFollowersCount(b) - getPositionFollowersCount(a));
    this.setState({
      opinions,
      opinionsCount: opinions.length,
    });
  }

  onClickShowOrganizationModalWithPositions = () => {
    const { candidateWeVoteId } = this.props;
    AppObservableStore.setOrganizationModalBallotItemWeVoteId(candidateWeVoteId);
    AppObservableStore.setShowOrganizationModal(true);
    AppObservableStore.setHideOrganizationModalBallotItemInfo(true);
  };

  render () {
    renderLog('CandidateOpinionsColumn');
    const { hasOtherColumns } = this.props;
    const { opinions, opinionsCount } = this.state;
    const hideHeader = !hasOtherColumns && opinionsCount === 0;
    const headerText = opinionsCount > 0 ? `${opinionsCount} ${opinionsCount === 1 ? 'Opinion' : 'Opinions'}` : 'Opinions';

    return (
      <OpinionsWrapper $hasOtherColumns={hasOtherColumns}>
        {!hideHeader && <OpinionsCountHeader>{headerText}</OpinionsCountHeader>}

        {opinions.length > 0 && (
          <PublicOpinions>
            <PositionList
              compactMode
              incomingPositionList={opinions}
              maxToShow={OPINIONS_TO_SHOW}
              onSeeMoreClick={this.onClickShowOrganizationModalWithPositions}
              positionListExistsTitle={<span />}
            />
          </PublicOpinions>
        )}
      </OpinionsWrapper>
    );
  }
}

CandidateOpinionsColumn.propTypes = {
  candidateWeVoteId: PropTypes.string.isRequired,
  hasOtherColumns: PropTypes.bool,
};

const OpinionsCountHeader = styled('div')`
  grid-area: opinions-heading;
  color: ${DesignTokenColors.neutralUI900};
  font-size: 14px;
  font-weight: 500;
  padding-bottom: 8px;
`;

const OpinionsWrapper = styled('div')`
  display: contents;
  > div {
    border-left: ${({ $hasOtherColumns }) => ($hasOtherColumns ? '1px solid #ddd' : 'none')};
    padding-left: ${({ $hasOtherColumns }) => ($hasOtherColumns ? '16px' : '0')};
  }
`;

const PublicOpinions = styled('div')`
  grid-area: public-opinions;
  padding-top: 12px;
`;

export default CandidateOpinionsColumn;
