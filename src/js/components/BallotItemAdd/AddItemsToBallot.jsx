import PropTypes from 'prop-types';
import React, { useState } from 'react';
import TagManager from 'react-gtm-module';
import styled from 'styled-components';
import useMediaQuery from '@mui/material/useMediaQuery';
import DesignTokenColors from '../../common/components/Style/DesignTokenColors';
import AppObservableStore from '../../common/stores/AppObservableStore';
import VoterStore from '../../stores/VoterStore';
import { getPageDetails } from '../../utils/lookupPageNameAndPageTypeDict';
import { CommentContainer, InputBox } from '../Widgets/ModalDisplayTemplateB';

function AddItemsToBallot ({ externalUniqueId }) {
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);
  const isMobile = useMediaQuery('(max-width: 575px)');

  const toggleEditModalLocal = (isClosedWithoutSubmitting = true) => {
    // console.log('AddItemsToBallot.toggleEditModalLocal: ballotItemWeVoteId:', ballotItemWeVoteId, ', effectiveWeVoteId: ', effectiveWeVoteId, 'kindOfBallotItem:', kindOfBallotItem, 'politicianWeVoteId:', politicianWeVoteId, 'draftStatementText:', draftStatementText, ', visibilitySetting:', visibilitySetting);
    if (VoterStore.getVoterIsSignedIn()) {
      AppObservableStore.setShowAddBallotItemModal(true);
    } else {
      AppObservableStore.setShowSignInModal(true);
    }
    // Track modal close event only when user closes without submitting (e.g., clicking X button)
    // When closing after successful submission, pass false to avoid duplicate tracking
    if (isEditProfileModalOpen && isClosedWithoutSubmitting) {
      const closeButtonId = `closeModalDisplayTemplateBeditPosition-${externalUniqueId}`;
      const dataLayerObject = {
        event: 'action',
        pageDetails: getPageDetails(),
        userDetails: VoterStore.getAnalyticsUserDetails(),
        actionDetails: {
          actionType: 'close',
          componentName: 'AddItemsToBallot',
          buttonId: closeButtonId,
        },
      };
      TagManager.dataLayer({ dataLayer: dataLayerObject });
    }
  };

  return (
    <AddItemsToBallotContainer>
      <IntroText>
        <span className="u-show-mobile">Add items to your ballot.</span>
        <span className="u-show-desktop-tablet">Don&apos;t see what you&apos;re expecting? Add items to your ballot.</span>
      </IntroText>
      <CommentContainerWrapper>
        <CommentContainer>
          <InputBoxStyled
            aria-label="Item name (candidate, proposition, measure or referendum)"
            onClick={toggleEditModalLocal}
            placeholder={isMobile ? 'Item name (candidate, proposition, etc.)' : 'Item name (candidate, proposition, measure or referendum)'}
            readOnly
            type="text"
          />
        </CommentContainer>
      </CommentContainerWrapper>
    </AddItemsToBallotContainer>
  );
}
AddItemsToBallot.propTypes = {
  externalUniqueId: PropTypes.string,
};

export const AddItemsToBallotContainer = styled('div').withConfig({
  shouldForwardProp: (prop) => prop !== '$noBottomMargin',
})`
  align-items: flex-start;
  background-color: ${DesignTokenColors.primary50};
  border-radius: 16px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  margin: ${({ $noBottomMargin }) => ($noBottomMargin ? '0' : '0 0 12px 0')};
  padding: 8px;
  width: 100%;
`;

const CommentContainerWrapper = styled('div')`
  width: 100%;
`;

const InputBoxStyled = styled(InputBox)`
  overflow: hidden;
  width: 100%;
  min-width: 0;
`;

const IntroText = styled('div')`
  font-weight: 400;
  padding: 4px 8px;
`;

export default AddItemsToBallot;
