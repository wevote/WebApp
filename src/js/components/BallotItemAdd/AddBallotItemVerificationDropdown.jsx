import CloseIcon from '@mui/icons-material/Close';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { Button, CircularProgress, IconButton, Popper } from '@mui/material';
import { styled } from '@mui/material/styles';
import PropTypes from 'prop-types';
import React, { useEffect, useRef, useState } from 'react';
import DesignTokenColors from '../../common/components/Style/DesignTokenColors';
import { renderLog } from '../../common/utils/logging';
import BallotItemPopover from './BallotItemPopover';

export default function  AddBallotItemVerificationDropdown (props) {
  renderLog('AddBallotItemVerificationDropdown  functional component');
  const { anchorEl, ballotItemChoiceHandler, ballotItemChoiceTimeoutHandler, display, onClose, possibleCandidateList, possibleMeasureList, possibleOfficeList, stateCode } = props;
  const dialog = anchorEl?.closest('[role="dialog"]');
  const candidateListExists = possibleCandidateList && possibleCandidateList.length > 0;
  const measureListExists = possibleMeasureList && possibleMeasureList.length > 0;
  const officeListExists = possibleOfficeList && possibleOfficeList.length > 0;
  const sameState = (candidate) => Boolean(stateCode && candidate.state_code &&
    candidate.state_code.toLowerCase() === stateCode.toLowerCase());
  const otherState = (candidate) => Boolean(stateCode && candidate.state_code && !sameState(candidate));
  const candidatesFromOtherStatesToFollow = (possibleCandidateList || []).filter((candidate) => otherState(candidate) && candidate.is_candidate === true);
  const politiciansFromOtherStatesToAdd = (possibleCandidateList || []).filter((candidate) => otherState(candidate) && candidate.is_politician === true);
  const politiciansFromYourStateToAdd = (possibleCandidateList || []).filter((candidate) => sameState(candidate) && candidate.is_politician === true);
  const personFromYourStateToAdd = (possibleCandidateList || []).filter((candidate) => sameState(candidate) && candidate.is_politician_to_add === true);
  const remainingCandidates = (possibleCandidateList || []).filter((candidate) => (
    !candidatesFromOtherStatesToFollow.includes(candidate) && !politiciansFromOtherStatesToAdd.includes(candidate) && !politiciansFromYourStateToAdd.includes(candidate) && !personFromYourStateToAdd.includes(candidate)
  ));
  const candidateGroups = [
    { title: 'Candidates from other states to follow', candidates: candidatesFromOtherStatesToFollow, key: 'candidatesOtherState-' },
    { title: 'Politicians from other states to add', candidates: politiciansFromOtherStatesToAdd, key: 'politiciansOtherState-' },
    { title: 'Politicians from your state to add', candidates: politiciansFromYourStateToAdd, key: 'politiciansYourState-' },
    { title: 'Matching candidates', candidates: remainingCandidates, key: 'matchingCandidates-' },
    { title: 'Politician not found', candidates: personFromYourStateToAdd, key: 'politiciansNotFound-' },
  ];
  const [noResults, setNoResults] = useState(false);
  const [viewedItem, setViewedItem] = useState(null);
  const [viewAnchor, setViewAnchor] = useState(null);
  const openItem = (event, item) => {
    setViewAnchor(event.currentTarget);
    setViewedItem(item);
  };
  const closeItem = () => {
    setViewAnchor(null);
    setViewedItem(null);
  };
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const timeoutHandlerRef = useRef(ballotItemChoiceTimeoutHandler);
  timeoutHandlerRef.current = ballotItemChoiceTimeoutHandler;

  useEffect(() => {
    if (!display) closeItem();
  }, [display]);

  useEffect(() => {
    setNoResults(false);
    if (!display || !anchorEl || candidateListExists || measureListExists || officeListExists) return undefined;

    let closeTimer;
    const waitBeforeCloseDuration = 2000;
    const searchDuration = 3000;
    const searchTimer = setTimeout(() => {
      setNoResults(true);
      closeTimer = setTimeout(() => {
        if (timeoutHandlerRef.current) {
          console.log('AddBallotItemVerificationDropdown ballotItemChoiceTimeoutFunction called');
          timeoutHandlerRef.current();
        }
        onCloseRef.current();
      }, waitBeforeCloseDuration);
    }, searchDuration);
    return () => {
      clearTimeout(searchTimer);
      clearTimeout(closeTimer);
    };
  }, [display, anchorEl, candidateListExists, measureListExists, officeListExists]);

  return (
    <Popper
      anchorEl={anchorEl}
      container={dialog?.parentElement}
      open={display && Boolean(anchorEl)}
      placement="bottom-start"
      modifiers={[{
        name: 'matchAnchorWidth',
        enabled: true,
        phase: 'beforeWrite',
        fn: ({ state }) => { Object.assign(state.styles.popper, { width: `${state.rects.reference.width}px` }); },
      }]}
      sx={{ zIndex: (theme) => theme.zIndex.modal + 1 }}
    >
      {(candidateListExists || measureListExists || officeListExists) && (
        <DropdownBoxStyled>
          <SuggestionsNotice>
            <UnorderedList>
              <li>
                To avoid duplicates, review these items with this name.
              </li>
            </UnorderedList>
            <IconButton aria-label="Close suggestions" size="small" onClick={onClose}>
              <CloseIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </SuggestionsNotice>
          {officeListExists && (
            <nav aria-label="Item suggestions">
              <SuggestionsTitle>
                Possible offices (
                {possibleOfficeList.length}
                )
              </SuggestionsTitle>
              <SuggestionList>
                {possibleOfficeList.map((possibleOffice, index) => (
                  <React.Fragment key={possibleOffice.office_we_vote_id || `officeKey-${possibleOffice.item_name}-${possibleOffice.office_name}-${index}`}>
                    {possibleOffice.is_office_to_add ? (
                      <SuggestionRow>
                        <SuggestionName>{possibleOffice.item_name}</SuggestionName>
                        <SuggestionDetails>
                          {stateCode}
                        </SuggestionDetails>
                        <ViewButton startIcon={<VisibilityOutlinedIcon />} onClick={(event) => openItem(event, possibleOffice)}>View</ViewButton>
                        <SelectButton variant="outlined" onClick={() => ballotItemChoiceHandler(possibleOffice)}>
                          + New office
                        </SelectButton>
                      </SuggestionRow>
                    ) : (
                      <SuggestionRow>
                        <SuggestionName>{possibleOffice.item_name}</SuggestionName>
                        <SuggestionDetails>
                          {stateCode}
                        </SuggestionDetails>
                        <ViewButton startIcon={<VisibilityOutlinedIcon />} onClick={(event) => openItem(event, possibleOffice)}>View</ViewButton>
                        <SelectButton variant="outlined" onClick={() => ballotItemChoiceHandler(possibleOffice)}>
                          + Select
                        </SelectButton>
                      </SuggestionRow>
                    )}
                  </React.Fragment>
                ))}
              </SuggestionList>
            </nav>
          )}
          {candidateGroups.filter((group) => group.candidates.length > 0).map((group) => (
            <nav aria-label="Item suggestions" key={group.title}>
              <SuggestionsTitle>
                {group.title}
                {' ('}
                {group.candidates.length}
                )
              </SuggestionsTitle>
              <SuggestionList>
                {group.candidates.map((possibleCandidate, index) => (
                  <SuggestionRow key={possibleCandidate.candidate_we_vote_id || `${group.key}${possibleCandidate.item_name}-${possibleCandidate.office_name}-${index}`}>
                    <SuggestionName>{possibleCandidate.item_name}</SuggestionName>
                    <SuggestionDetails>
                      {[possibleCandidate.office_name, possibleCandidate.state_code].filter(Boolean).join(' - ')}
                    </SuggestionDetails>
                    <ViewButton startIcon={<VisibilityOutlinedIcon />} onClick={(event) => openItem(event, possibleCandidate)}>View</ViewButton>
                    {possibleCandidate.is_politician ? (
                      <>
                        {sameState(possibleCandidate) ? (
                          <SelectButton variant="outlined" onClick={() => ballotItemChoiceHandler(possibleCandidate)}>
                            + Create new candidacy
                          </SelectButton>
                        ) : (
                          <SelectButton variant="outlined" onClick={() => ballotItemChoiceHandler(possibleCandidate)}>
                            + Create new candidacy in
                            {' '}
                            {possibleCandidate.state_code}
                          </SelectButton>
                        )}
                      </>
                    ) : (
                      <>
                        {possibleCandidate.is_politician_to_add ? (
                          <>
                            <SelectButton variant="outlined" onClick={() => ballotItemChoiceHandler(possibleCandidate)}>
                              + Add politician
                            </SelectButton>
                          </>
                        ) : (
                          <>
                            {sameState(possibleCandidate) ? (
                              <SelectButton variant="outlined" onClick={() => ballotItemChoiceHandler(possibleCandidate)}>
                                + Follow (same state)
                              </SelectButton>
                            ) : (
                              <SelectButton variant="outlined" onClick={() => ballotItemChoiceHandler(possibleCandidate)}>
                                + Follow (other state)
                              </SelectButton>
                            )}
                          </>
                        )}
                      </>
                    )}
                  </SuggestionRow>
                ))}
              </SuggestionList>
            </nav>
          ))}
          {measureListExists && (
            <nav aria-label="Item suggestions">
              <SuggestionsTitle>
                Matching measures, propositions or referendum (
                {possibleMeasureList.length}
                )
              </SuggestionsTitle>
              <SuggestionList>
                {possibleMeasureList.map((possibleMeasure, index) => (
                  <SuggestionRow key={possibleMeasure.measure_we_vote_id || `measureKey-${possibleMeasure.item_name}-${possibleMeasure.office_name}-${index}`}>
                    <SuggestionName>{possibleMeasure.item_name}</SuggestionName>
                    <SuggestionDetails>
                      {[possibleMeasure.office_name, stateCode].filter(Boolean).join(' - ')}
                    </SuggestionDetails>
                    <ViewButton startIcon={<VisibilityOutlinedIcon />} onClick={(event) => openItem(event, possibleMeasure)}>View</ViewButton>
                    <SelectButton variant="outlined" onClick={() => ballotItemChoiceHandler(possibleMeasure)}>
                      Select
                    </SelectButton>
                  </SuggestionRow>
                ))}
              </SuggestionList>
            </nav>
          )}
        </DropdownBoxStyled>
      )}
      {(!candidateListExists && !measureListExists && !officeListExists) && (
        <SearchingBox role="status">
          {!noResults && <CircularProgress size={16} thickness={3} color="inherit" />}
          <SearchingText>{noResults ? 'We don’t have this info in our database yet.' : 'Searching WeVote’s database...'}</SearchingText>
          <IconButton aria-label="Close suggestions" size="small" onClick={onClose}>
            <CloseIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </SearchingBox>
      )}
      <BallotItemPopover anchorEl={viewAnchor} item={viewedItem} onClose={closeItem} />
    </Popper>
  );
}
AddBallotItemVerificationDropdown.propTypes = {
  anchorEl: PropTypes.object,
  ballotItemChoiceHandler: PropTypes.func.isRequired,
  ballotItemChoiceTimeoutHandler: PropTypes.func,
  display: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  possibleCandidateList: PropTypes.array,
  possibleMeasureList: PropTypes.array,
  possibleOfficeList: PropTypes.array,
  stateCode: PropTypes.string,
};

const DropdownBoxStyled = styled('div')(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  boxShadow: theme.shadows[3],
  padding: '12px',
  width: '100%',
}));

const SearchingBox = styled(DropdownBoxStyled)`
  align-items: center;
  border: 1px solid #ccc;
  border-radius: 10px;
  color: #666;
  display: flex;
  gap: 8px;
  padding: 6px 10px 6px 14px;
`;

const SearchingText = styled('span')`
  flex: 1;
`;

const SuggestionsNotice = styled('div')`
  align-items: flex-start;
  display: flex;
`;

const UnorderedList = styled('ul')`
  background-color: ${DesignTokenColors.caution50};
  border: 1px solid rgb(174, 178, 190);
  border-radius: 10px;
  margin-bottom: 6px;
  padding-bottom: 6px;
  padding-top: 6px;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
`;

const SuggestionsTitle = styled('div')`
  font-size: 16px;
  font-weight: 600;
  margin: 12px 8px 6px;
`;

const SuggestionList = styled('ul')`
  background-color: #eaeaea;
  border-radius: 14px;
  list-style: none;
  margin: 0;
  max-height: 240px;
  overflow-y: auto;
  padding: 0 14px;
`;

const SuggestionRow = styled('li')`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  min-height: 46px;
  padding: 8px 2px;

  & + & {
    border-top: 1px solid #ccc;
  }
`;

const SuggestionName = styled('span')`
  flex: 1 1 110px;
  overflow-wrap: anywhere;
`;

const SuggestionDetails = styled('span')`
  color: #666;
  flex: 2 1 150px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
`;

const SelectButton = styled(Button)`
  background-color: ${DesignTokenColors.whiteUI};
  border-radius: 20px;
  line-height: 1.2;
  margin-left: auto;
  min-width: 0;
  padding: 4px 12px;
  text-transform: none;
`;

const ViewButton = styled(Button)`
  min-width: 0;
  padding: 4px 0;
  text-transform: none;
  white-space: nowrap;
  & .MuiButton-startIcon { margin-right: 4px; }
`;
