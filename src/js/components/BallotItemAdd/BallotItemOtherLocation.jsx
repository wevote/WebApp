import { Button, FormControlLabel, MenuItem, Radio, RadioGroup, Select, TextField } from '@mui/material';
import PropTypes from 'prop-types';
import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import ElectionActions from '../../actions/ElectionActions';
import { stateCodeMap } from '../../common/utils/addressFunctions';
import apiCalming from '../../common/utils/apiCalming';
import ElectionStore from '../../stores/ElectionStore';
import ModalDisplayTemplateA from '../Widgets/ModalDisplayTemplateA';

function BallotItemOtherLocation ({ hideDefaultLocation, locationTypeIncoming, selectedElectionIncoming, show, stateCode, specificLocationIncoming, submitChoices, textForMapSearch, toggleFunction }) {
  const [defaultLocationForState] = useState('Disneyworld, FL');
  const [electionsUpcoming, setElectionsUpcoming] = useState(ElectionStore.getElectionsUpcomingList());
  const [locationType, setLocationType] = useState(locationTypeIncoming || 'default');
  const [specificLocation, setSpecificLocation] = useState('');
  const [selectedElection, setSelectedElection] = useState('');
  const [selectedState, setSelectedState] = useState(stateCode || '');

  const submitChoicesLocal = () => {
    console.log('BallotItemOtherLocation submitChoicesLocal locationType:', locationType, ', selectedElection:', selectedElection, ', selectedState:', selectedState, ', specificLocation:', specificLocation);
    submitChoices(locationType, selectedElection, selectedState, specificLocation);
    toggleFunction();
  };

  const onElectionStoreChange = () => {
    // console.log('AddBallotItemModal onVoterStoreChange');
    setElectionsUpcoming(ElectionStore.getElectionsUpcomingList());
  };

  useEffect(() => {
    const listener = ElectionStore.addListener(onElectionStoreChange);
    onElectionStoreChange();
    return () => listener.remove();
  }, []);

  useEffect(() => {
    setLocationType(locationTypeIncoming);
  }, [locationTypeIncoming]);

  useEffect(() => {
    setSelectedElection(selectedElectionIncoming == null ? '' : String(selectedElectionIncoming));
  }, [selectedElectionIncoming]);

  useEffect(() => {
    setSpecificLocation(specificLocationIncoming);
  }, [specificLocationIncoming]);

  useEffect(() => {
    if (apiCalming('electionsRetrieve', 60000)) {
      ElectionActions.electionsRetrieve();
    }
  }, []);

  // console.log('BallotItemOtherLocation render electionsUpcoming:', electionsUpcoming);
  let upcomingElections;
  if (selectedState) {
    upcomingElections = electionsUpcoming.filter((election) => election.state_code?.toLowerCase() === selectedState.toLowerCase());
  } else {
    upcomingElections = electionsUpcoming;
  }
  upcomingElections = upcomingElections.sort((a, b) => (a.election_day_text || '').localeCompare(b.election_day_text || ''));
  const validSelectedElection = upcomingElections.some((election) => String(election.google_civic_election_id) === selectedElection) ? selectedElection : '';
  const defaultLocationReady = (locationType === 'default' || locationType === 'ballot') && textForMapSearch;
  const specificLocationReady = locationType === 'specific' && specificLocation;
  const canSubmitChoices = Boolean((defaultLocationReady || specificLocationReady) && validSelectedElection && selectedState);
  const stateName = stateCodeMap[selectedState] || 'your state';
  const electionLabel = (election) => `${election.election_name}${election.election_day_text ? ` - ${election.election_day_text}` : ''}`;

  const textFieldJSX = (
    <Content>
      <div>Find by:</div>
      <Filters>
        <SmallSelect
          value={selectedState}
          displayEmpty
          inputProps={{ 'aria-label': 'State' }}
          onChange={(event) => { setSelectedState(event.target.value); setSelectedElection(''); }}
        >
          <MenuItem value="">Choose state</MenuItem>
          {Object.entries(stateCodeMap).filter(([code]) => code !== 'NA').sort((a, b) => a[1].localeCompare(b[1])).map(([code, name]) => (
            <MenuItem key={code} value={code}>{`${code} - ${name}`}</MenuItem>
          ))}
        </SmallSelect>
        <Or>OR</Or>
        <SmallSelect
          value={validSelectedElection}
          displayEmpty
          inputProps={{ 'aria-label': 'Date and election' }}
          onChange={(event) => setSelectedElection(event.target.value)}
        >
          <MenuItem value="">
            Date &amp; election
            {' - '}
            {validSelectedElection}
          </MenuItem>
          {upcomingElections.map((election) => (
            <MenuItem key={election.google_civic_election_id} value={String(election.google_civic_election_id)}>{electionLabel(election)}</MenuItem>
          ))}
        </SmallSelect>
      </Filters>
      <Panel>
        <strong>{`1. Select from upcoming elections${selectedState ? ` in ${stateName}:` : ':'}`}</strong>
        {upcomingElections.length ? upcomingElections.map((election) => (
          <ElectionButton
            key={election.google_civic_election_id}
            type="button"
            $selected={selectedElection === String(election.google_civic_election_id)}
            aria-pressed={selectedElection === String(election.google_civic_election_id)}
            onClick={() => { setSelectedElection(String(election.google_civic_election_id)); setSelectedState(String(election.state_code)); }}
          >
            {electionLabel(election)}
          </ElectionButton>
        )) : <EmptyText>No upcoming elections found.</EmptyText>}
      </Panel>
      <Panel>
        <strong>2. Select location</strong>
        <Hint>Use default or enter specific</Hint>
        <RadioGroup
          value={locationType}
          onChange={(event) => setLocationType(event.target.value)}
        >
          <FormControlLabel
            value="ballot"
            control={<Radio size="small" />}
            disabled={!textForMapSearch}
            label={`Your ballot: ${textForMapSearch || 'Not available'}`}
          />
          {!hideDefaultLocation && (
            <FormControlLabel
              value="default"
              control={<Radio size="small" />}
              label={`Default for state: ${defaultLocationForState}`}
            />
          )}
          <FormControlLabel
            value="specific"
            control={<Radio size="small" />}
            label="Specific location (enter at least a city)"
          />
        </RadioGroup>
        <LocationRow>
          <TextField
            size="small"
            placeholder="Street address, city, zip code, or county"
            value={specificLocation}
            onChange={(event) => { setSpecificLocation(event.target.value); setLocationType('specific'); }}
            slotProps={{ htmlInput: { 'aria-label': 'Specific location' } }}
            // fullWidth
          />
          <Or>OR</Or>
          {' '}
          <Button disabled>Select on map</Button>
        </LocationRow>
      </Panel>
      <Actions>
        <Button onClick={toggleFunction}>Cancel</Button>
        <Button
          variant="contained"
          disabled={!canSubmitChoices}
          onClick={submitChoicesLocal}
        >
          Apply location
        </Button>
      </Actions>
    </Content>
  );

  return (
    <ModalDisplayTemplateA
      show={show}
      toggleModal={toggleFunction}
      dialogTitleJSX={<>Other location and election</>}
      textFieldJSX={textFieldJSX}
      externalUniqueId="OtherLocation"
    />
  );
}

BallotItemOtherLocation.propTypes = {
  hideDefaultLocation: PropTypes.bool,
  locationTypeIncoming: PropTypes.string,
  selectedElectionIncoming: PropTypes.number,
  show: PropTypes.bool.isRequired,
  specificLocationIncoming: PropTypes.string,
  stateCode: PropTypes.string.isRequired,
  submitChoices: PropTypes.func.isRequired,
  textForMapSearch: PropTypes.string.isRequired,
  toggleFunction: PropTypes.func.isRequired,
};

const Content = styled('div')`
  font-size: 14px;
  padding: 16px 0 24px;
`;

const Filters = styled('div')`
  align-items: center;
  display: flex;
  gap: 12px;
  margin: 12px 0 16px;
  @media (max-width: 500px) { flex-wrap: wrap; }
`;

const SmallSelect = styled(Select)`
  flex: 1;
  font-size: 14px;
  min-width: 150px;
  & .MuiSelect-select { padding: 8px 10px; }
`;

const Or = styled('span')`
  color: #555;
  font-weight: 600;
`;

const Panel = styled('div')`
  background: #ebebeb;
  border-radius: 16px;
  margin: 10px 8px;
  padding: 12px;
  & .MuiFormControlLabel-root { margin: 0; }
  & .MuiFormControlLabel-label { font-size: 14px; }
  & .MuiRadio-root { padding: 4px 8px 4px 0; }
`;

const ElectionButton = styled('button')`
  background: ${(props) => (props.$selected ? '#add3f8' : 'transparent')};
  border: 0;
  border-radius: 16px;
  color: ${(props) => (props.$selected ? '#0756a5' : '#333')};
  cursor: pointer;
  display: block;
  font-weight: ${(props) => (props.$selected ? 600 : 400)};
  margin-top: 4px;
  padding: 3px 10px;
  text-align: left;
  width: 100%;
`;

const Hint = styled('div')`color: #666; margin: 4px 0 8px;`;
const EmptyText = styled('div')`color: #666; margin-top: 8px;`;
const LocationRow = styled('div')`
  align-items: center;
  display: flex;
  gap: 10px;
  margin: 8px 0 12px 20px;
  & .MuiTextField-root { background: white; }
  & .MuiButton-root { white-space: nowrap; }
  @media (max-width: 500px) { flex-wrap: wrap; margin-left: 0; }
`;
const Actions = styled('div')`
  display: flex;
  gap: 16px;
  justify-content: flex-end;
  margin: 20px 8px 0;
  & .MuiButton-root { border-radius: 24px; padding: 8px 20px; }
`;

export default BallotItemOtherLocation;
