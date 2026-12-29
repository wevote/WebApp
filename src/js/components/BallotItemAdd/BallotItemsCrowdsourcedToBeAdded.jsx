import React, { useState } from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import moment from 'moment';
import ElectionStore from '../../stores/ElectionStore';
import BallotItemGroupEditModal from './BallotItemGroupEditModal';
import BallotActions from '../../actions/BallotActions';

function BallotItemsCrowdsourcedToBeAdded ({ ballotItemList }) {
  const [, setEdits] = useState(new Map());
  const [ballotItemToEdit, setBallotItemToEdit] = useState(null);
  const ballotItemListModified = [];
  let ballotItemModified = {};
  let oneCandidateModified = {};
  ballotItemList.forEach((ballotItem) => {
    const isOffice = ballotItem.office_crowdsourced_id || ballotItem.office_name || ballotItem.office_we_vote_id;
    const isMeasure = ballotItem.measure_crowdsourced_id || ballotItem.measure_name || ballotItem.measure_we_vote_id;
    let ballotItemGroupKey;
    if (isOffice) {
      ballotItemGroupKey = `office-${ballotItem.office_crowdsourced_id}-${ballotItem.office_we_vote_id}-${ballotItem.office_name}`;
    } else if (isMeasure) {
      ballotItemGroupKey = `measure-${ballotItem.measure_crowdsourced_id}-${ballotItem.measure_we_vote_id}-${ballotItem.measure_name}`;
    }
    ballotItemModified = { ...ballotItem };
    ballotItemModified.ballotItemGroupKey = ballotItemGroupKey;
    ballotItemModified.isOffice = isOffice;
    ballotItemModified.isMeasure = isMeasure;
    const candidateListModified = [];
    ballotItem.candidate_list.forEach((oneCandidate) => {
      oneCandidateModified = { ...oneCandidate };
      oneCandidateModified.candidateKey = `candidate-${oneCandidate.candidate_crowdsourced_id}-${oneCandidate.candidate_we_vote_id}-${ballotItem.candidate_name}`;
      candidateListModified.push(oneCandidateModified);
    });
    ballotItemModified.candidate_list = candidateListModified;
    //
    ballotItemListModified.push(ballotItemModified);
  });

  const deleteCrowdsourcedItem = (valuesDictionaryIncoming) => {
    console.log('BallotItemsCrowdsourcedToBeAdded deleteCrowdsourcedItem valuesDictionaryIncoming:', valuesDictionaryIncoming);
    const valuesDictionary = { ...valuesDictionaryIncoming };
    valuesDictionary.deleteItem = true;
    BallotActions.voterBallotItemCrowdsourcedDelete(valuesDictionary);
  };

  const displayEditLinks = (ballotItem, group = ballotItem) => (
    <Actions>
      <Action type="button" onClick={() => setBallotItemToEdit(group)}>Edit</Action>
      {(ballotItem.candidate_crowdsourced_id || ballotItem.measure_crowdsourced_id || ballotItem.office_crowdsourced_id) && (
        <>
          <span aria-hidden="true"> | </span>
          <Action type="button" onClick={() => deleteCrowdsourcedItem(ballotItem)}>Remove</Action>
        </>
      )}
    </Actions>
  );

  return (
    <BallotItemList>
      {ballotItemListModified.map((ballotItem) => {
        const election = ballotItem.google_civic_election_id ? ElectionStore.getElectionByGoogleCivicElectionId(ballotItem.google_civic_election_id) : null;
        const dateText = election?.election_day_text || ballotItem.candidate_list[0]?.election_day_text;
        const date = dateText && moment(dateText, 'YYYY-MM-DD', true).isValid() ? moment(dateText, 'YYYY-MM-DD').format('MMM D, YYYY') : dateText;
        return (
          <BallotItemWrapper key={ballotItem.ballotItemGroupKey}>
            <BallotItemRow>
              <OfficeName>
                {ballotItem.isOffice && ballotItem.office_name}
                {ballotItem.isMeasure && ballotItem.measure_name}
              </OfficeName>
              <Location>{[ballotItem.location || 'your ballot', date].filter(Boolean).join(' | ')}</Location>
              {displayEditLinks(ballotItem)}
            </BallotItemRow>
            {ballotItem.candidate_list.map((oneCandidate) => {
              const name = oneCandidate.candidate_name || '';
              if (!name) return null;
              return (
                <BallotItemRow key={oneCandidate.candidateKey}>
                  <ItemName>{[name, oneCandidate.political_party].filter(Boolean).join(', ')}</ItemName>
                  {displayEditLinks(oneCandidate, ballotItem)}
                </BallotItemRow>
              );
            })}
          </BallotItemWrapper>
        );
      })}
      {ballotItemToEdit && (
        <BallotItemGroupEditModal
          items={ballotItemToEdit.candidate_list.length ? ballotItemToEdit.candidate_list.map((candidate) => ({ ...ballotItemToEdit, ...candidate })) : [ballotItemToEdit]}
          onCancel={() => setBallotItemToEdit(null)}
          onSave={(candidateList) => {
            setEdits((previous) => {
              const next = new Map(previous);
              ballotItemToEdit.candidate_list.forEach((ballotItem, index) => next.set(ballotItem, candidateList[index]));
              return next;
            });
            setBallotItemToEdit(null);
          }}
        />
      )}
    </BallotItemList>
  );
}

BallotItemsCrowdsourcedToBeAdded.propTypes = {
  ballotItemList: PropTypes.arrayOf(PropTypes.object).isRequired,
};

const BallotItemList = styled('div')`
  width: 100%;
`;

const BallotItemWrapper = styled('div')`
  margin-bottom: 12px;
`;

const BallotItemRow = styled('div')`
  display: flex;
  align-items: baseline;
  gap: 12px;
  padding: 5px 0;
  @media (max-width: 600px) {
    flex-wrap: wrap;
  }
`;

const ItemName = styled('span')`
  flex: 1;
  min-width: 150px;
`;

const OfficeName = styled(ItemName)`
  font-weight: 600;
`;

const Location = styled('span')`
  text-align: right;
`;

const Actions = styled('span')`
  white-space: nowrap;
`;

const Action = styled('button')`
  border: 0;
  padding: 0;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
  &:disabled { cursor: default; opacity: 0.6; }
`;

export default BallotItemsCrowdsourcedToBeAdded;
