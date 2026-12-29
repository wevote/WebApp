import { Button, FormControl, MenuItem, Select, TextField } from '@mui/material';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import PropTypes from 'prop-types';
import React, { useState } from 'react';
import styled from 'styled-components';
import ElectionStore from '../../stores/ElectionStore';
import VoterStore from '../../stores/VoterStore';
import ModalDisplayTemplateA from '../Widgets/ModalDisplayTemplateA';
import BallotItemOtherLocation from './BallotItemOtherLocation';

function BallotItemGroupEditModal ({ items, onCancel, onSave }) {
  const [drafts, setDrafts] = useState(() => items.map((item) => ({ ...item })));
  const [showOtherLocation, setShowOtherLocation] = useState(false);
  const firstItem = drafts[0];
  const ballotLocation = VoterStore.getTextForMapSearch() || '';
  const ballotElectionId = VoterStore.electionId();
  const ballotState = VoterStore.getStateCodeFromTextForMapSearch() || VoterStore.getStateCodeFromIPAddress() || '';
  const locationChoice = firstItem.text_for_map_search === ballotLocation && String(firstItem.google_civic_election_id) === String(ballotElectionId) ? 'ballot' : 'specific';
  const election = ElectionStore.getElectionByGoogleCivicElectionId(firstItem.google_civic_election_id) || {};
  const ballotElection = ElectionStore.getElectionByGoogleCivicElectionId(ballotElectionId) || {};

  const updateAll = (changes) => setDrafts((previous) => previous.map((item) => ({ ...item, ...changes })));
  const submitOtherLocationChoices = (locationType, selectedElection, selectedState, specificLocation) => {
    updateAll({
      google_civic_election_id: selectedElection,
      state_code: selectedState,
      text_for_map_search: locationType === 'ballot' ? ballotLocation : specificLocation,
    });
  };

  const textFieldJSX = (
    <Content>
      <Notice>Changes are temporary and only appear in this review. They are not saved to your ballot drafts.</Notice>
      <LocationLabel id="edit-location-label">Location &amp; election</LocationLabel>
      <FormControl fullWidth>
        <LocationSelect
          labelId="edit-location-label"
          value={locationChoice}
          onChange={(event) => {
            if (event.target.value === 'other') {
              setShowOtherLocation(true);
            } else if (event.target.value === 'ballot') {
              updateAll({ google_civic_election_id: ballotElectionId, state_code: ballotState, text_for_map_search: ballotLocation });
            }
          }}
          MenuProps={{ slotProps: { paper: { sx: { mt: 0.5 } } } }}
        >
          <MenuItem value="ballot">{`Your ballot${ballotLocation ? ` | ${ballotLocation}` : ''}${ballotElection.election_day_text ? ` | ${ballotElection.election_day_text}` : ''}`}</MenuItem>
          {locationChoice === 'specific' && (
            <MenuItem value="specific">
              {`Other location${firstItem.text_for_map_search ? ` | ${firstItem.text_for_map_search}` : ''}${election.election_day_text ? ` | ${election.election_day_text}` : ''}`}
            </MenuItem>
          )}
          <MenuItem value="other">
            Choose other location
            <ChevronRightIcon fontSize="small" />
          </MenuItem>
        </LocationSelect>
      </FormControl>
      <Field
        label="Office"
        required
        value={firstItem.office_name || ''}
        placeholder="Name of office"
        onChange={(event) => updateAll({ office_name: event.target.value, office_we_vote_id: '' })}
        fullWidth
      />
      {drafts.map((item, index) => {
        const name = item.candidate_name ?? item.item_name ?? item.ballot_item_display_name;
        if (!name && !Object.prototype.hasOwnProperty.call(item, 'candidate_name')) return null;
        return (
          <Field
            key={item.we_vote_id || item.id || index} // eslint-disable-line react/no-array-index-key
            label="Candidate name"
            required
            value={name || ''}
            placeholder="Name of candidate"
            onChange={(event) => {
              const { value } = event.target;
              setDrafts((previous) => previous.map((draft, draftIndex) => (draftIndex === index ? {
                ...draft,
                candidate_name: value,
                item_name: draft.item_name === name ? value : draft.item_name,
                ballot_item_display_name: draft.ballot_item_display_name === name ? value : draft.ballot_item_display_name,
                candidate_we_vote_id: '',
              } : draft)));
            }}
            fullWidth
          />
        );
      })}
      <Actions>
        <Button onClick={onCancel}>Cancel</Button>
        <Button variant="contained" disabled={!firstItem.office_name?.trim() || drafts.some((item) => Object.prototype.hasOwnProperty.call(item, 'candidate_name') && !item.candidate_name?.trim())} onClick={() => onSave(drafts)}>Save</Button>
      </Actions>
    </Content>
  );

  return (
    <>
      <ModalDisplayTemplateA show toggleModal={onCancel} dialogTitleJSX={<>Edit office and candidates</>} textFieldJSX={textFieldJSX} externalUniqueId="EditBallotItemGroup" />
      {showOtherLocation && (
        <BallotItemOtherLocation
          show
          hideDefaultLocation
          locationTypeIncoming={locationChoice}
          selectedElectionIncoming={Number(firstItem.google_civic_election_id) || undefined}
          specificLocationIncoming={firstItem.text_for_map_search || ''}
          stateCode={firstItem.state_code || ''}
          submitChoices={submitOtherLocationChoices}
          textForMapSearch={ballotLocation}
          toggleFunction={() => setShowOtherLocation(false)}
        />
      )}
    </>
  );
}

BallotItemGroupEditModal.propTypes = {
  items: PropTypes.arrayOf(PropTypes.object).isRequired,
  onCancel: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
};

const Content = styled('div')`padding: 16px 0 24px;`;
const Notice = styled('p')`color: #6b4c00; font-size: 14px;`;
const LocationLabel = styled('div')`color: #666; font-size: 14px; font-weight: 600; margin-bottom: 4px;`;
const LocationSelect = styled(Select)`background: white; border-radius: 10px; font-size: 14px;`;
const Field = styled(TextField)`&& { margin-top: 20px; background: white; }`;
const Actions = styled('div')`
  display: flex;
  gap: 16px;
  justify-content: flex-end;
  margin: 20px 8px 0;
  & .MuiButton-root { border-radius: 24px; padding: 8px 20px; }
`;

export default BallotItemGroupEditModal;
