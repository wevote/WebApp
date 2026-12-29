import styled, { createGlobalStyle } from 'styled-components';
import PropTypes from 'prop-types';
import React, { Suspense, useEffect, useRef, useState } from 'react';
import withStyles from '@mui/styles/withStyles';
import withTheme from '@mui/styles/withTheme';
import CloseIcon from '@mui/icons-material/Close';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import {
  Button, FormControl, IconButton, InputAdornment, MenuItem, Select, TextField,
  Typography,
} from '@mui/material';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import DesignTokenColors from '../../common/components/Style/DesignTokenColors';
import ModalDisplayTemplateA, { templateAStyles } from '../Widgets/ModalDisplayTemplateA';
import { renderLog } from '../../common/utils/logging';
import BallotActions from '../../actions/BallotActions';
import ElectionActions from '../../actions/ElectionActions';
import BallotStore from '../../stores/BallotStore';
import ElectionStore from '../../stores/ElectionStore';
import VoterStore from '../../stores/VoterStore';
import $ajax from '../../utils/service';
import AddBallotItemVerificationDropdown from './AddBallotItemVerificationDropdown';
import BallotItemsCrowdsourcedToBeAdded from './BallotItemsCrowdsourcedToBeAdded';
import initializejQuery from '../../common/utils/initializejQuery';
import apiCalming from '../../common/utils/apiCalming';

const BallotItemOtherLocation = React.lazy(() => import(/* webpackChunkName: 'BallotItemOtherLocation' */ './BallotItemOtherLocation'));


function AddBallotItemModal ({ show, toggleFunction }) {
  renderLog('AddBallotItemModal');  // Set LOG_RENDER_EVENTS to log all renders

  const [activeStep, setActiveStep] = useState(1);
  const [ballotItemList, setBallotItemList] = useState([]);
  const [candidateCrowdsourcedId, setCandidateCrowdsourcedId] = useState(0);
  const [candidateName, setCandidateName] = useState('');
  const [candidateNameAnchor, setCandidateNameAnchor] = useState(null);
  const [candidateWarnings, setCandidateWarnings] = useState([]);
  const [candidateWeVoteId, setCandidateWeVoteId] = useState('');
  const [currentCandidateDict, setCurrentCandidateDict] = useState({});
  const [currentOfficeDict, setCurrentOfficeDict] = useState({});
  const [displayCandidateVerificationDropdown, setDisplayCandidateVerificationDropdown] = useState(false);
  const [displayMeasureVerificationDropdown, setDisplayMeasureVerificationDropdown] = useState(false);
  const [displayOfficeVerificationDropdown, setDisplayOfficeVerificationDropdown] = useState(false);
  const [displayVerificationDropdown, setDisplayVerificationDropdown] = useState(false);
  const [electionChosen, setElectionChosen] = useState({});
  const [electionDateForDisplay, setElectionDateForDisplay] = useState('');
  const [googleCivicElectionId, setGoogleCivicElectionId] = useState(VoterStore.electionId());
  const [itemCanBeSaved, setItemCanBeSaved] = useState(false);
  const [itemName, setItemName] = useState('');
  const [itemNameAnchor, setItemNameAnchor] = useState(null);
  const [itemNameIsMostLikelyType, setItemNameIsMostLikelyType] = useState('');
  const [locationChoice, setLocationChoice] = useState('ballot');
  const [locationType, setLocationType] = useState('default');
  const [measureCrowdsourcedId, setMeasureCrowdsourcedId] = useState(0);
  const [measureName, setMeasureName] = useState('');
  const [measureNameAnchor, setMeasureNameAnchor] = useState(null);
  const [measureWeVoteId, setMeasureWeVoteId] = useState('');
  const [officeCrowdsourcedId, setOfficeCrowdsourcedId] = useState(0);
  const [officeName, setOfficeName] = useState('');
  const [officeNameAnchor, setOfficeNameAnchor] = useState(null);
  const [officeWarnings, setOfficeWarnings] = useState([]);
  const [officeWeVoteId, setOfficeWeVoteId] = useState('');
  const [otherPartyText, setOtherPartyText] = useState('');
  const [politicalParty, setPoliticalParty] = useState('');
  const [politicianWeVoteId, setPoliticianWeVoteId] = useState('');
  const [possibleCandidateList, setPossibleCandidateList] = useState([]);
  const [possibleMeasureList, setPossibleMeasureList] = useState([]);
  const [possibleOfficeList, setPossibleOfficeList] = useState([]);
  const [showBallotItemOtherLocationModal, setShowBallotItemOtherLocationModal] = useState(false);
  const [showCandidateOfficeFields, setShowCandidateOfficeFields] = useState(false);
  const [showItemNameOnly, setShowItemNameOnly] = useState(true);
  const [showMeasureFields, setShowMeasureFields] = useState(false);
  const [specificLocation, setSpecificLocation] = useState('');
  const [stateCode, setStateCode] = useState(VoterStore.getStateCodeFromTextForMapSearch() || VoterStore.getStateCodeFromIPAddress());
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

  const figureOutItemNameIsMostLikelyType = (response) => {
    const onlyOneIsTrue = [
      response.is_most_likely_measure,
      response.is_most_likely_office,
      response.is_most_likely_person,
    ].filter((value) => value === true).length === 1;
    // console.log('figureOutItemNameIsMostLikelyType response:', response, ', onlyOneIsTrue:', onlyOneIsTrue);
    if (onlyOneIsTrue) {
      if (response.is_most_likely_measure) {
        setItemNameIsMostLikelyType('measure');
      } else if (response.is_most_likely_office) {
        setItemNameIsMostLikelyType('office');
      } else if (response.is_most_likely_person) {
        setItemNameIsMostLikelyType('candidate');
      }
    } else {
      setItemNameIsMostLikelyType('');
    }
  };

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
          // Add calculate here
          figureOutItemNameIsMostLikelyType(resp);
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

  const submitOtherLocationChoices = (incomingLocationType, incomingGoogleCivicElectionId, incomingStateCode, incomingSpecificLocation) => {
    console.log('AddBallotItemModal submitOtherLocationChoices incomingLocationType:', incomingLocationType, ', incomingGoogleCivicElectionId:', incomingGoogleCivicElectionId, ', incomingStateCode:', incomingStateCode, ', incomingSpecificLocation:', incomingSpecificLocation);
    setGoogleCivicElectionId(incomingGoogleCivicElectionId || 0);
    if (incomingLocationType === 'default') {
      setLocationChoice('ballot');
    } else if (incomingLocationType === 'specific') {
      setLocationChoice('specific');
    }
    setStateCode(incomingStateCode || '');
    setSpecificLocation(incomingSpecificLocation || '');
  };

  const onBallotStoreChange = () => {
    console.log('AddBallotItemModal onBallotStoreChange');
    setBallotItemList(BallotStore.getBallotItemCrowdsourcedList());
  };

  const onVoterStoreChange = () => {
    // console.log('AddBallotItemModal onVoterStoreChange');
    setGoogleCivicElectionId(VoterStore.electionId());
    setStateCode(VoterStore.getStateCodeFromTextForMapSearch() || VoterStore.getStateCodeFromIPAddress());
    setTextForMapSearch(VoterStore.getTextForMapSearch());
  };

  const calculateCandidateWarnings = (selectedDict) => {
    const candidateWarningTemp = [];
    if (Object.keys(selectedDict).length === 0) {
      candidateWarningTemp.push('Candidate is required');
    }
    const chooseElectionInState = electionChosen && electionChosen.state_code && selectedDict.state_code && selectedDict.state_code.toUpperCase() !== electionChosen.state_code.toUpperCase();
    const chooseLocationInState = selectedDict.state_code && stateCode && selectedDict.state_code.toUpperCase() !== stateCode.toUpperCase();
    if (chooseElectionInState && chooseLocationInState) {
      candidateWarningTemp.push(`Choose location and election in ${selectedDict.state_code.toUpperCase()}`);
    } else {
      if (chooseLocationInState) {
        candidateWarningTemp.push(`Choose location in ${selectedDict.state_code.toUpperCase()}`);
      }
      if (chooseElectionInState) {
        candidateWarningTemp.push(`Choose election in ${selectedDict.state_code.toUpperCase()}`);
      }
    }
    setCandidateWarnings(candidateWarningTemp);
  };

  const calculateOfficeWarnings = (selectedDict) => {
    const officeWarningTemp = [];
    if (Object.keys(selectedDict).length === 0) {
      officeWarningTemp.push('Office is required');
    }
    setOfficeWarnings(officeWarningTemp);
  };

  const calculateIfNewItemCanBeSaved = () => {
    // Count the number of items in candidateWarnings
    let numberOfWarnings = candidateWarnings.length || 0;
    numberOfWarnings += officeWarnings.length || 0;
    setItemCanBeSaved(numberOfWarnings === 0);
  };

  const ballotItemChoiceFunction = (selectedDict) => {
    // TODO: Consider adding
    // setLocationType
    // setSpecificLocation
    // setCandidateWeVoteId(selectedDict.office_name || '');
    if (selectedDict.is_candidate || selectedDict.is_candidate_to_add || selectedDict.is_politician || selectedDict.is_politician_to_add) {
      setCandidateCrowdsourcedId(selectedDict.candidate_crowdsourced_id || 0);
      setCandidateName(selectedDict.candidate_name || '');
      setMeasureCrowdsourcedId(0);
      setMeasureName('');
      if (selectedDict.office_name) {
        setOfficeCrowdsourcedId(selectedDict.office_crowdsourced_id || 0);
        setOfficeName(selectedDict.office_name || '');
      }
      setShowCandidateOfficeFields(true);
      setShowItemNameOnly(false);
      setShowMeasureFields(false);
      // Analysis of whether we can save or not
      setCurrentCandidateDict(selectedDict);
      calculateCandidateWarnings(selectedDict);
      calculateOfficeWarnings(currentOfficeDict);
      calculateIfNewItemCanBeSaved();
    } else if (selectedDict.is_office || selectedDict.is_office_to_add) {
      if (selectedDict.candidate_name) {
        setCandidateCrowdsourcedId(selectedDict.candidate_crowdsourced_id || 0);
        setCandidateName(selectedDict.candidate_name || '');
      }
      setOfficeCrowdsourcedId(selectedDict.office_crowdsourced_id || 0);
      setOfficeName(selectedDict.office_name || '');
      setMeasureCrowdsourcedId(0);
      setMeasureName('');
      setShowCandidateOfficeFields(true);
      setShowItemNameOnly(false);
      setShowMeasureFields(false);
      // Analysis of whether we can save or not
      setCurrentOfficeDict(selectedDict);
      calculateCandidateWarnings(currentCandidateDict);
      calculateOfficeWarnings(selectedDict);
      calculateIfNewItemCanBeSaved();
    } else if (selectedDict.is_measure) {
      setCandidateCrowdsourcedId(0);
      setCandidateName('');
      setMeasureCrowdsourcedId(selectedDict.measure_crowdsourced_id || 0);
      setMeasureName(selectedDict.measure_name || '');
      setOfficeCrowdsourcedId(0);
      setOfficeName('');
      setShowCandidateOfficeFields(false);
      setShowItemNameOnly(false);
      setShowMeasureFields(true);
    } else {
      setItemName(selectedDict.item_name || '');
      setCandidateCrowdsourcedId(0);
      setCandidateName('');
      setMeasureCrowdsourcedId(0);
      setMeasureName('');
      setOfficeCrowdsourcedId(0);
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

  const ballotItemChoiceTimeoutFunction = () => {
    console.log('ballotItemChoiceTimeoutFunction itemNameIsMostLikelyType:', itemNameIsMostLikelyType);
    // If you search for a ballot item, but don't find any results, switch to the most likely form based on the name
    // console.log('ballotItemChoiceTimeoutFunction itemNameIsMostLikelyType:', itemNameIsMostLikelyType);
    if (itemNameIsMostLikelyType === 'candidate') {
      setCandidateName(itemName || '');
      setMeasureName('');
      setShowCandidateOfficeFields(true);
      setShowItemNameOnly(false);
      setShowMeasureFields(false);
      setItemName('');
      // Analysis of whether we can save or not TODO TEST
      setCurrentCandidateDict({});
      calculateCandidateWarnings({});
      calculateOfficeWarnings(currentOfficeDict);
      calculateIfNewItemCanBeSaved();
    } else if (itemNameIsMostLikelyType === 'office') {
      setCandidateName('');
      setMeasureName('');
      setOfficeName(itemName);
      setShowCandidateOfficeFields(true);
      setShowItemNameOnly(false);
      setShowMeasureFields(false);
      setItemName('');
      // Analysis of whether we can save or not TODO TEST
      setCurrentOfficeDict({});
      calculateCandidateWarnings(currentCandidateDict);
      calculateOfficeWarnings({});
      calculateIfNewItemCanBeSaved();
    } else if (itemNameIsMostLikelyType === 'measure') {
      setCandidateName('');
      setMeasureName(itemName);
      setOfficeName('');
      setShowCandidateOfficeFields(false);
      setShowItemNameOnly(false);
      setShowMeasureFields(true);
      setItemName('');
    } else {
      // Remain as uncategorized itemName
      setCandidateName('');
      setMeasureName('');
      setOfficeName('');
      setShowCandidateOfficeFields(false);
      setShowItemNameOnly(true);
      setShowMeasureFields(false);
    }
    setDisplayCandidateVerificationDropdown(false);
    setDisplayMeasureVerificationDropdown(false);
    setDisplayOfficeVerificationDropdown(false);
    setDisplayVerificationDropdown(false);
    setPossibleCandidateList([]);
    setPossibleOfficeList([]);
    setPossibleMeasureList([]);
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
      candidateCrowdsourcedId,
      candidateName,
      candidateWeVoteId,
      measureCrowdsourcedId,
      measureName,
      measureWeVoteId,
      officeCrowdsourcedId,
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
    const tempElection = ElectionStore.getElectionByGoogleCivicElectionId(googleCivicElectionId);
    setElectionDateForDisplay(tempElection.election_day_text || '');
    setElectionChosen(tempElection);
  }, [googleCivicElectionId]);

  useEffect(() => {
    const showIt = locationChoice === 'other';
    setShowBallotItemOtherLocationModal(showIt);
  }, [locationChoice]);

  useEffect(() => {
    const ballotStoreListener = BallotStore.addListener(onBallotStoreChange);
    onBallotStoreChange();
    return () => {
      ballotStoreListener.remove();
    };
  }, []);

  useEffect(() => {
    const voterStoreListener = VoterStore.addListener(onVoterStoreChange);
    onVoterStoreChange();
    return () => {
      voterStoreListener.remove();
    };
  }, []);

  useEffect(() => {
    if (!show) {
      setDisplayVerificationDropdown(false);
      setLocationChoice('ballot');
    }
  }, [show]);

  useEffect(() => {
    BallotActions.voterBallotItemsCrowdsourcedRetrieved();
    if (apiCalming('electionsRetrieve', 10000)) {
      ElectionActions.electionsRetrieve();
    }
  }, []);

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
          <span className="u-show-mobile">When visible to the public?</span>
          <span className="u-show-desktop-tablet">When will my item(s) be visible to the public?</span>
        </VisibilityInfo>
      </Step1Step2Switcher>
      {activeStep === 1 ? (
        <AddBallotItemModalWrapper>
          <EnterAndSaveNewItem>
            <EnterAndSaveNewItemTitle>Enter and save new item</EnterAndSaveNewItemTitle>
            <TextFieldOuterWrapper>
              <ItemNameContainer>
                <LocationLabel id="addLocationSettingLabel">Location &amp; election</LocationLabel>
                <FormControl fullWidth>
                  <LocationSelect
                    id="addLocationSettingInput"
                    labelId="addLocationSettingLabel"
                    onChange={(event) => setLocationChoice(event.target.value)}
                    value={locationChoice}
                    MenuProps={{ slotProps: { paper: { sx: { mt: 0.5 } } } }}
                  >
                    <LocationMenuItem value="ballot">
                      {`Your ballot${textForMapSearch ? ` | ${textForMapSearch}` : ''}`}
                      {electionDateForDisplay && ` | ${electionDateForDisplay}`}
                    </LocationMenuItem>
                    {specificLocation && (
                      <LocationMenuItem value="specific">
                        {`Other location${specificLocation ? ` | ${specificLocation}` : ''}`}
                        {electionDateForDisplay && ` | ${electionDateForDisplay}`}
                      </LocationMenuItem>
                    )}
                    <LocationMenuItem value="other">
                      Choose other location
                      <ChevronRightIcon fontSize="small" />
                    </LocationMenuItem>
                  </LocationSelect>
                </FormControl>
              </ItemNameContainer>
            </TextFieldOuterWrapper>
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
                  ballotItemChoiceTimeoutHandler={ballotItemChoiceTimeoutFunction}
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
                    ballotItemChoiceHandler={ballotItemChoiceFunction}
                    display={displayOfficeVerificationDropdown}
                    onClose={resetAddBallotItemVerificationDropdown}
                    possibleOfficeList={possibleOfficeList}
                    stateCode={stateCode}
                  />
                  {officeWarnings && officeWarnings.length > 0 && (
                    <TypographyStyled component="ul" variant="body2" color="error">
                      {officeWarnings.map((warning) => (
                        <li key={warning}>{warning}</li>
                      ))}
                    </TypographyStyled>
                  )}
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
                  {candidateWarnings && candidateWarnings.length > 0 && (
                    <TypographyStyled component="ul" variant="body2" color="error">
                      {candidateWarnings.map((warning) => (
                        <li key={warning}>{warning}</li>
                      ))}
                    </TypographyStyled>
                  )}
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
                disabled={itemCanBeSaved}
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
          {(ballotItemList && ballotItemList.length > 0) ? (
            <BallotItemsCrowdsourcedToBeAdded ballotItemList={ballotItemList} />
          ) : (
            <div>No items saved.</div>
          )}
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

  // console.log('AddBallotItemModal render VoterStore.getStateCode():', VoterStore.getStateCode(), ', VoterStore.getStateCodeFromIPAddress():', VoterStore.getStateCodeFromIPAddress(), ', VoterStore.getStateCodeFromTextForMapSearch():', VoterStore.getStateCodeFromTextForMapSearch());
  return (
    <>
      <ModalDisplayTemplateA
        show={show}
        toggleModal={toggleFunction}
        dialogTitleJSX={<>{dialogTitleText}</>}
        textFieldJSX={textFieldJSX}
        tallMode
      />
      <Suspense fallback={<div>&nbsp;</div>}>
        <BallotItemOtherLocation
          locationTypeIncoming={locationType}
          selectedElectionIncoming={googleCivicElectionId == null || googleCivicElectionId === '' ? undefined : Number(googleCivicElectionId)}
          show={showBallotItemOtherLocationModal}
          specificLocationIncoming={specificLocation || ''}
          stateCode={stateCode || ''}
          submitChoices={submitOtherLocationChoices}
          textForMapSearch={textForMapSearch || ''}
          toggleFunction={() => setShowBallotItemOtherLocationModal(false)}
        />
      </Suspense>
    </>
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

const LocationLabel = styled('div')`
  color: #666;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 4px;
`;

const LocationSelect = styled(Select)`
  background-color: ${DesignTokenColors.whiteUI};
  border-radius: 10px;
  font-size: 14px;

  & .MuiSelect-select {
    padding: 9px 14px;
  }
`;

const LocationMenuItem = styled(MenuItem)`
  border-radius: 20px;
  font-size: 14px;
  margin: 0 8px;
  min-height: 34px;

  &.Mui-selected, &.Mui-selected:hover {
    background-color: #e2f1ff;
  }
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

const TypographyStyled = styled(Typography)`
  font-size: 16px;
  margin-bottom: 8px;
  margin-top: 4px;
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

export default withTheme(withStyles(templateAStyles)(AddBallotItemModal));
