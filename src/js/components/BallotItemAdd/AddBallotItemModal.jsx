import styled, { createGlobalStyle } from 'styled-components';
import PropTypes from 'prop-types';
import React, { useEffect, useRef, useState } from 'react';
import withStyles from '@mui/styles/withStyles';
import withTheme from '@mui/styles/withTheme';
import CloseIcon from '@mui/icons-material/Close';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { Button, IconButton, InputAdornment, TextField } from '@mui/material';
import DesignTokenColors from '../../common/components/Style/DesignTokenColors';
import ModalDisplayTemplateA, { templateAStyles } from '../Widgets/ModalDisplayTemplateA';
import { renderLog } from '../../common/utils/logging';
import BallotActions from '../../actions/BallotActions';
import VoterStore from '../../stores/VoterStore';
import $ajax from '../../utils/service';
import AddBallotItemVerificationDropdown from './AddBallotItemVerificationDropdown';
import initializejQuery from '../../common/utils/initializejQuery';


function AddBallotItemModal ({ show, toggleFunction }) {
  renderLog('AddBallotItemModal');  // Set LOG_RENDER_EVENTS to log all renders

  const [activeStep, setActiveStep] = useState(1);
  const [candidateName, setCandidateName] = useState('');
  const [candidateNameAnchor, setCandidateNameAnchor] = useState(null);
  const [candidateWeVoteId, setCandidateWeVoteId] = useState('');
  const [displayCandidateVerificationDropdown, setDisplayCandidateVerificationDropdown] = useState(false);
  const [displayMeasureVerificationDropdown, setDisplayMeasureVerificationDropdown] = useState(false);
  const [displayOfficeVerificationDropdown, setDisplayOfficeVerificationDropdown] = useState(false);
  const [displayVerificationDropdown, setDisplayVerificationDropdown] = useState(false);
  const [googleCivicElectionId, setGoogleCivicElectionId] = useState(0);
  const [itemName, setItemName] = useState('');
  const [itemNameAnchor, setItemNameAnchor] = useState(null);
  const [measureName, setMeasureName] = useState('');
  const [measureNameAnchor, setMeasureNameAnchor] = useState(null);
  const [measureWeVoteId, setMeasureWeVoteId] = useState('');
  const [officeName, setOfficeName] = useState('');
  const [officeNameAnchor, setOfficeNameAnchor] = useState(null);
  const [officeWeVoteId, setOfficeWeVoteId] = useState('');
  const [otherPartyText, setOtherPartyText] = useState('');
  const [politicalParty, setPoliticalParty] = useState('');
  const [politicianWeVoteId, setPoliticianWeVoteId] = useState('');
  const [possibleCandidateList, setPossibleCandidateList] = useState([]);
  const [possibleMeasureList, setPossibleMeasureList] = useState([]);
  const [possibleOfficeList, setPossibleOfficeList] = useState([]);
  const [showCandidateOfficeFields, setShowCandidateOfficeFields] = useState(false);
  const [showItemNameOnly, setShowItemNameOnly] = useState(true);
  const [showMeasureFields, setShowMeasureFields] = useState(false);
  const [stateCode, setStateCode] = useState(VoterStore.getStateCode() || VoterStore.getStateCodeFromIPAddress());
  const [textForMapSearch, setTextForMapSearch] = useState(VoterStore.getTextForMapSearch());
  const searchTimer = useRef(null);

  useEffect(() => () => clearTimeout(searchTimer.current), []);

  const clearFieldAdornment = (value, label, setValue, closeDropdown, clearResults) => ({
    endAdornment: value ? (
      <InputAdornment position="end">
        <IconButton
          aria-label={`Clear ${label}`}
          size="small"
          onClick={() => {
            clearTimeout(searchTimer.current);
            setValue('');
            closeDropdown(false);
            clearResults([]);
          }}
        >
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </InputAdornment>
    ) : null,
  });

  const handleCandidateNameChange = (event) => {
    const { value } = event.target;
    setCandidateName(value);
    setDisplayCandidateVerificationDropdown(Boolean(value));
    clearTimeout(searchTimer.current);

    const delayWhileTyping = 750;  // In milliseconds
    searchTimer.current = setTimeout(() => initializejQuery(() => {
      // console.log('handleItemNameChange before ajax');
      $ajax({
        endpoint: 'voterBallotItemCrowdsourcedSearch',
        // for testing this api only on local server
        // baseUrl: 'https://wevotedeveloper.com:8000/apis/v1/',  // Comment out for production!
        data: {
          google_civic_election_id: googleCivicElectionId,
          item_uncategorized_name: value,
          state_code: stateCode,
          text_for_map_search: textForMapSearch,
        },
        success: (resp) => {
          console.log('voterBallotItemCrowdsourcedSearch', resp);
          setPossibleCandidateList(resp.possible_candidate_list);
        },
      });
    }), delayWhileTyping);
  };

  const handleItemNameChange = (event) => {
    const { value } = event.target;
    setItemName(value);
    setDisplayVerificationDropdown(Boolean(value));
    clearTimeout(searchTimer.current);

    const delayWhileTyping = 750;  // In milliseconds
    searchTimer.current = setTimeout(() => initializejQuery(() => {
      // console.log('handleItemNameChange before ajax');
      $ajax({
        endpoint: 'voterBallotItemCrowdsourcedSearch',
        // for testing this api only on local server
        // baseUrl: 'https://wevotedeveloper.com:8000/apis/v1/',  // Comment out for production!
        data: {
          google_civic_election_id: googleCivicElectionId,
          item_uncategorized_name: value,
          state_code: stateCode,
          text_for_map_search: textForMapSearch,
        },
        success: (resp) => {
          console.log('voterBallotItemCrowdsourcedSearch', resp);
          setPossibleCandidateList(resp.possible_candidate_list);
          setPossibleMeasureList(resp.possible_measure_list);
          setPossibleOfficeList(resp.possible_office_list);
        },
      });
    }), delayWhileTyping);
  };

  const handleMeasureNameChange = (event) => {
    const { value } = event.target;
    setMeasureName(value);
    setDisplayMeasureVerificationDropdown(Boolean(value));
    clearTimeout(searchTimer.current);

    const delayWhileTyping = 750;  // In milliseconds
    searchTimer.current = setTimeout(() => initializejQuery(() => {
      // console.log('handleMeasureNameChange before ajax');
      $ajax({
        endpoint: 'voterBallotItemCrowdsourcedSearch',
        // for testing this api only on local server
        // baseUrl: 'https://wevotedeveloper.com:8000/apis/v1/',  // Comment out for production!
        data: {
          google_civic_election_id: googleCivicElectionId,
          item_uncategorized_name: value,
          state_code: stateCode,
          text_for_map_search: textForMapSearch,
        },
        success: (resp) => {
          console.log('voterBallotItemCrowdsourcedSearch', resp);
          setPossibleCandidateList(resp.possible_candidate_list);
        },
      });
    }), delayWhileTyping);
  };

  const handleOfficeNameChange = (event) => {
    const { value } = event.target;
    setOfficeName(value);
    setDisplayOfficeVerificationDropdown(Boolean(value));
    clearTimeout(searchTimer.current);

    const delayWhileTyping = 750;  // In milliseconds
    searchTimer.current = setTimeout(() => initializejQuery(() => {
      // console.log('handleOfficeNameChange before ajax');
      $ajax({
        endpoint: 'voterBallotItemCrowdsourcedSearch',
        // for testing this api only on local server
        // baseUrl: 'https://wevotedeveloper.com:8000/apis/v1/',  // Comment out for production!
        data: {
          google_civic_election_id: googleCivicElectionId,
          office_name: value,
          state_code: stateCode,
          text_for_map_search: textForMapSearch,
        },
        success: (resp) => {
          console.log('voterBallotItemCrowdsourcedSearch', resp);
          setPossibleOfficeList(resp.possible_office_list);
        },
      });
    }), delayWhileTyping);
  };

  const considerOpeningDropdown = (event, kindOfInput) => {
    // If there is an itemName value already in the input field,
    //  but it hasn't been used to search for candidates, measures, or offices,
    //  then open the dropdown
    if (kindOfInput === 'candidateName' && candidateName && candidateName.length > 0) {
      handleCandidateNameChange(event);
    }
    if (kindOfInput === 'itemName' && itemName && itemName.length > 0) {
      handleItemNameChange(event);
    }
    if (kindOfInput === 'measureName' && measureName && measureName.length > 0) {
      handleMeasureNameChange(event);
    }
    if (kindOfInput === 'officeName' && officeName && officeName.length > 0) {
      handleOfficeNameChange(event);
    }
  };

  const onVoterStoreChange = () => {
    // console.log('AddBallotItemModal onVoterStoreChange');
    setGoogleCivicElectionId(VoterStore.electionId());
    setStateCode(VoterStore.getStateCode() || VoterStore.getStateCodeFromIPAddress());
    setTextForMapSearch(VoterStore.getTextForMapSearch());
  };

  const ballotItemChoiceFunction = (selectedDict) => {
    // setCandidateWeVoteId(selectedDict.office_name || '');
    if (selectedDict.is_candidate) {
      setCandidateName(selectedDict.candidate_name || '');
      setMeasureName('');
      if (selectedDict.office_name) {
        setOfficeName(selectedDict.office_name || '');
      }
      setShowCandidateOfficeFields(true);
      setShowItemNameOnly(false);
      setShowMeasureFields(false);
    } else if (selectedDict.is_office) {
      if (selectedDict.candidate_name) {
        setCandidateName(selectedDict.candidate_name || '');
      }
      setMeasureName('');
      setOfficeName(selectedDict.office_name || '');
      setShowCandidateOfficeFields(true);
      setShowItemNameOnly(false);
      setShowMeasureFields(false);
    } else if (selectedDict.is_measure) {
      setCandidateName('');
      setMeasureName(selectedDict.measure_name || '');
      setOfficeName('');
      setShowCandidateOfficeFields(false);
      setShowItemNameOnly(false);
      setShowMeasureFields(true);
    } else {
      setItemName(selectedDict.item_name || '');
      setCandidateName('');
      setMeasureName('');
      setOfficeName('');
      setShowCandidateOfficeFields(false);
      setShowItemNameOnly(true);
      setShowMeasureFields(false);
    }
    setPoliticalParty(selectedDict.political_party || '');
    setPoliticianWeVoteId(selectedDict.politician_we_vote_id || '');
    setPossibleCandidateList([]);
    setDisplayCandidateVerificationDropdown(false);
    setDisplayMeasureVerificationDropdown(false);
    setDisplayOfficeVerificationDropdown(false);
    setDisplayVerificationDropdown(false);
  };

  const resetAddBallotItemVerificationDropdown = () => {
    setDisplayCandidateVerificationDropdown(false);
    setDisplayMeasureVerificationDropdown(false);
    setDisplayOfficeVerificationDropdown(false);
    setDisplayVerificationDropdown(false);
    setPossibleCandidateList([]);
    setPossibleMeasureList([]);
    setPossibleOfficeList([]);
  };

  const resetInputForm = () => {
    setItemName('');
    setOfficeName('');
    setCandidateName('');
    setMeasureName('');
    setPoliticalParty('');
    setPoliticianWeVoteId('');
    setPossibleCandidateList([]);
    setPossibleMeasureList([]);
    setPossibleOfficeList([]);
    setDisplayCandidateVerificationDropdown(false);
    setDisplayMeasureVerificationDropdown(false);
    setDisplayOfficeVerificationDropdown(false);
    setDisplayVerificationDropdown(false);
    setShowCandidateOfficeFields(false);
    setShowItemNameOnly(true);
    setShowMeasureFields(false);
  };

  const saveDraftItem = () => {
    const valuesDictionary = {
      candidateName,
      candidateWeVoteId,
      measureName,
      measureWeVoteId,
      officeName,
      officeWeVoteId,
      googleCivicElectionId,
      stateCode,
      textForMapSearch,
    };
    console.log('AddBallotItemModal saveDraftItem');
    BallotActions.voterBallotItemCrowdsourcedSave(valuesDictionary);
  };

  useEffect(() => {
    const voterStoreListener = VoterStore.addListener(onVoterStoreChange);
    onVoterStoreChange();
    return () => {
      voterStoreListener.remove();
    };
  }, []);

  useEffect(() => {
    if (!show) setDisplayVerificationDropdown(false);
  }, [show]);

  if (!show) {
    return null;
  }

  const dialogTitleText = 'Add item(s) to your ballot';
  const textFieldJSX = (
    <>
      <ModalTitleBackground />
      <Step1Step2Switcher>
        <StepButton type="button" $active={activeStep === 1} aria-pressed={activeStep === 1} onClick={() => setActiveStep(1)}>
          <StepNumber $active={activeStep === 1}>1</StepNumber>
          <span>Enter &amp; save</span>
        </StepButton>
        <StepConnector />
        <StepButton type="button" $active={activeStep === 2} aria-pressed={activeStep === 2} onClick={() => setActiveStep(2)}>
          <StepNumber $active={activeStep === 2}>2</StepNumber>
          <span>Share choices</span>
        </StepButton>
        <VisibilityInfo>
          <InfoOutlinedIcon sx={{ fontSize: 18 }} aria-hidden="true" />
          <span>When will my item(s) be visible to the public?</span>
        </VisibilityInfo>
      </Step1Step2Switcher>
      {activeStep === 1 ? (
        <AddBallotItemModalWrapper>
          <EnterAndSaveNewItem>
            <EnterAndSaveNewItemTitle>Enter and save new item</EnterAndSaveNewItemTitle>
            {showItemNameOnly && (
              <TextFieldOuterWrapper>
                <ItemNameContainer ref={setItemNameAnchor}>
                  <TextFieldStyled
                    id="addBallotItemInput"
                    label="Item name or office"
                    required
                    value={itemName}
                    onChange={handleItemNameChange}
                    onFocus={(event) => considerOpeningDropdown(event, 'itemName')}
                    slotProps={{ input: clearFieldAdornment(itemName, 'item name or office', setItemName, resetAddBallotItemVerificationDropdown, setPossibleCandidateList) }}
                    placeholder="Name of candidate, proposition, measure, or referendum"
                    variant="outlined"
                    fullWidth
                  />
                </ItemNameContainer>
                <AddBallotItemVerificationDropdown
                  anchorEl={itemNameAnchor}
                  ballotItemChoiceHandler={ballotItemChoiceFunction}
                  display={displayVerificationDropdown}
                  onClose={resetAddBallotItemVerificationDropdown}
                  possibleCandidateList={possibleCandidateList}
                  possibleMeasureList={possibleMeasureList}
                  possibleOfficeList={possibleOfficeList}
                  stateCode={stateCode}
                />
              </TextFieldOuterWrapper>
            )}
            {showCandidateOfficeFields && (
              <>
                <TextFieldOuterWrapper>
                  <ItemNameContainer ref={setOfficeNameAnchor}>
                    <TextFieldStyled
                      id="addOfficeInput"
                      label="Office"
                      required
                      value={officeName}
                      onChange={handleOfficeNameChange}
                      onFocus={(event) => considerOpeningDropdown(event, 'officeName')}
                      slotProps={{ input: clearFieldAdornment(officeName, 'office', setOfficeName, setDisplayOfficeVerificationDropdown, setPossibleOfficeList) }}
                      placeholder="Name of office"
                      variant="outlined"
                      fullWidth
                    />
                  </ItemNameContainer>
                  <AddBallotItemVerificationDropdown
                    anchorEl={officeNameAnchor}
                    display={displayOfficeVerificationDropdown}
                    onClose={resetAddBallotItemVerificationDropdown}
                    possibleOfficeList={possibleOfficeList}
                    ballotItemChoiceHandler={ballotItemChoiceFunction}
                    stateCode={stateCode}
                  />
                </TextFieldOuterWrapper>
                <TextFieldOuterWrapper>
                  <ItemNameContainer ref={setCandidateNameAnchor}>
                    <TextFieldStyled
                      id="addCandidateInput"
                      label="Candidate name"
                      required
                      value={candidateName}
                      onChange={handleCandidateNameChange}
                      onFocus={(event) => considerOpeningDropdown(event, 'candidateName')}
                      slotProps={{ input: clearFieldAdornment(candidateName, 'candidate name', setCandidateName, setDisplayCandidateVerificationDropdown, setPossibleCandidateList) }}
                      placeholder="Name of candidate"
                      variant="outlined"
                      fullWidth
                    />
                  </ItemNameContainer>
                  <AddBallotItemVerificationDropdown
                    anchorEl={candidateNameAnchor}
                    ballotItemChoiceHandler={ballotItemChoiceFunction}
                    display={displayCandidateVerificationDropdown}
                    onClose={resetAddBallotItemVerificationDropdown}
                    possibleCandidateList={possibleCandidateList}
                    stateCode={stateCode}
                  />
                </TextFieldOuterWrapper>
              </>
            )}
            {showMeasureFields && (
              <>
                <ItemNameContainer ref={setMeasureNameAnchor}>
                  <TextFieldStyled
                    id="addMeasureNameInput"
                    label="Measure, referendum, or proposition"
                    required
                    value={measureName}
                    onChange={handleMeasureNameChange}
                    onFocus={(event) => considerOpeningDropdown(event, 'measureName')}
                    slotProps={{ input: clearFieldAdornment(measureName, 'measure name', setMeasureName, setDisplayMeasureVerificationDropdown, setPossibleCandidateList) }}
                    placeholder="Name of measure, proposition, or referendum"
                    variant="outlined"
                    fullWidth
                  />
                </ItemNameContainer>
                <AddBallotItemVerificationDropdown
                  anchorEl={measureNameAnchor}
                  display={displayMeasureVerificationDropdown}
                  onClose={resetAddBallotItemVerificationDropdown}
                  possibleMeasureList={possibleMeasureList}
                  ballotItemChoiceHandler={ballotItemChoiceFunction}
                />
              </>
            )}
            <SaveOrReset>
              <SaveItemButton
                variant="outlined"
                color="secondary"
                disabled={showItemNameOnly}
                onClick={saveDraftItem}
              >
                Save item
              </SaveItemButton>
              {!showItemNameOnly && (
              <ResetDiv onClick={resetInputForm}>
                Reset form
              </ResetDiv>
              )}
            </SaveOrReset>
          </EnterAndSaveNewItem>
          <ItemsToBeAddedTitle>Review items to be added</ItemsToBeAddedTitle>
          <div>No items saved.</div>
          <br />

          <SubmitActionsWrapper>
            <CancelButton
              variant="outlined"
              color="secondary"
              sx={{ mt: 2, mr: 2 }}
              onClick={toggleFunction}
            >
              Cancel
            </CancelButton>
            <SubmitButton
              variant="contained"
              color="primary"
              disabled
              sx={{ mt: 2 }}
              onClick={() => { setActiveStep(2); }}
            >
              Next
            </SubmitButton>
          </SubmitActionsWrapper>
        </AddBallotItemModalWrapper>
      ) : <ShareChoicesWrapper />}
    </>
  );

  return (
    <ModalDisplayTemplateA
      show={show}
      toggleModal={toggleFunction}
      dialogTitleJSX={<>{dialogTitleText}</>}
      textFieldJSX={textFieldJSX}
      tallMode
    />
  );
}
AddBallotItemModal.propTypes = {
  show: PropTypes.bool.isRequired,
  toggleFunction: PropTypes.func.isRequired,
};

const AddBallotItemModalWrapper = styled('div')`
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  margin-top: 15px;
`;

const CancelButton = styled(Button)`
  border-radius: 50px;
`;

const EnterAndSaveNewItem = styled('div')`
  background-color: ${DesignTokenColors.neutralUI50};
  border-radius: 10px;
  padding: 15px;
`;

const EnterAndSaveNewItemTitle = styled('div')`
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 15px;
  text-transform: uppercase;
`;

const ItemNameContainer = styled('div')`
  border-radius: 10px;
  position: relative;
`;

const ItemsToBeAddedTitle = styled('div')`
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 15px;
  margin-top: 24px;
  text-transform: uppercase;
`;

const ModalTitleBackground = createGlobalStyle`
  .MuiDialog-paper:has(#addBallotItemInput) .MuiDialogTitle-root {
    background-color: ${DesignTokenColors.neutralUI50} !important;
  }
`;

const ResetDiv = styled('div')`
  align-items: center;
  cursor: pointer;
  display: flex;
  justify-content: center;
  padding: 0 24px;
`;

const SaveItemButton = styled(Button)`
  background-color: ${DesignTokenColors.whiteUI};
  border-radius: 24px;
`;

const SaveOrReset = styled('div')`
  display: flex;
`;

const ShareChoicesWrapper = styled('div')`
  height: 100%;
  margin-top: 15px;
`;

const Step1Step2Switcher = styled('div')`
  align-items: flex-start;
  display: flex;
  justify-content: flex-start;
  margin-top: 15px;
`;

const StepButton = styled('button')`
  align-items: center;
  background: none;
  border: 0;
  color: ${(props) => (props.$active ? '#0756a5' : '#333')};
  cursor: pointer;
  display: flex;
  flex-direction: column;
  font-size: 16px;
  font-weight: ${(props) => (props.$active ? 600 : 400)};
  gap: 6px;
  padding: 0;
`;

const StepNumber = styled('span')`
  align-items: center;
  background: ${(props) => (props.$active ? '#0756a5' : 'transparent')};
  border: 2px solid ${(props) => (props.$active ? '#0756a5' : '#333')};
  border-radius: 50%;
  color: ${(props) => (props.$active ? '#fff' : '#333')};
  display: flex;
  font-size: 12px;
  font-weight: 600;
  height: 20px;
  justify-content: center;
  width: 20px;
`;

const StepConnector = styled('div')`
  background: #ccc;
  flex: 0 1 50px;
  height: 1px;
  margin: 10px 10px 0;
`;

const VisibilityInfo = styled('div')`
  align-items: flex-start;
  border-left: 1px solid #ccc;
  display: flex;
  flex: 1 1 220px;
  gap: 8px;
  margin-left: 24px;
  padding-left: 24px;
`;

const SubmitActionsWrapper = styled('div')`
    display: flex;
    justify-content: center;
    gap: 10px;
    padding: 10px 0 20px;
    position: sticky;
    bottom: 0;
    z-index: 2;
    background: ${DesignTokenColors.whiteUI};
    border-top: 1px solid #eee
`;

const SubmitButton = styled(Button)`
    border-radius: 50px;
`;

const TextFieldOuterWrapper = styled('div')`
  margin-bottom: 15px;
`;

const TextFieldStyled = styled(TextField)`
  background-color: ${DesignTokenColors.whiteUI};
  border-radius: 10px;

  & .MuiInputLabel-root, & .MuiInputBase-input {
    font-size: 16px;
  }

  & .MuiOutlinedInput-root fieldset {
    border-radius: 10px;
  }
`;

export default withTheme(withStyles(templateAStyles)(AddBallotItemModal));
