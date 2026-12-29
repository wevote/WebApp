import AppObservableStore from '../common/stores/AppObservableStore'; // eslint-disable-line import/no-cycle
import Dispatcher from '../common/dispatcher/Dispatcher';

// let voterBallotItemRetrievedWithZeroCivicId = false;

export default {
  allBallotItemsRetrieve (googleCivicElectionId, stateCode = '') {
    // This API is always retrieved from our CDN per: WebApp/src/js/utils/service.js
    Dispatcher.loadEndpoint('allBallotItemsRetrieve', {
      google_civic_election_id: googleCivicElectionId,
      state_code: stateCode,
    });
  },

  allBallotItemsRetrieveCalled () {
    Dispatcher.dispatch({ type: 'allBallotItemsRetrieveCalled', payload: true });
  },

  ballotItemOptionsClear () {
    Dispatcher.dispatch({
      type: 'ballotItemOptionsClear',
      res: {
        success: true,
      },
    });
  },

  ballotItemOptionsRetrieve (googleCivicElectionId = 0, searchString = '', stateCode = '') {
    Dispatcher.loadEndpoint('ballotItemOptionsRetrieve', {
      google_civic_election_id: googleCivicElectionId,
      search_string: searchString,
      state_code: stateCode,
    });
  },

  setBallotCaveat (newBallotCaveat) {
    Dispatcher.dispatch({ type: 'setBallotCaveat', payload: newBallotCaveat });
  },

  completionLevelFilterTypeSave (completionLevelFilterType = '') {
    Dispatcher.dispatch({
      type: 'completionLevelFilterTypeSave',
      res: {
        completion_level_filter_type_saved: completionLevelFilterType,
        success: true,
      },
    });
  },

  raceLevelFilterTypeSave (raceLevelFilterType = '') {
    Dispatcher.dispatch({
      type: 'raceLevelFilterTypeSave',
      res: {
        race_level_filter_type_saved: raceLevelFilterType,
        success: true,
      },
    });
  },

  /* eslint-disable camelcase */
  voterBallotItemCrowdsourcedDelete (incomingBallotItem) {
    const {
      candidate_crowdsourced_id, candidate_name, candidate_we_vote_id,
      deleteItem,
      measure_crowdsourced_id, measure_name, measure_we_vote_id,
      office_crowdsourced_id, office_name, office_we_vote_id,
      google_civic_election_id,
      state_code, text_for_map_search,
    } = incomingBallotItem;
    console.log('voterBallotItemCrowdsourcedDelete incomingBallotItem', incomingBallotItem);
    Dispatcher.loadEndpoint('voterBallotItemCrowdsourcedSave', {
      candidate_crowdsourced_id,
      candidate_name,
      candidate_we_vote_id,
      delete_item: deleteItem,
      google_civic_election_id,
      measure_crowdsourced_id,
      measure_name,
      measure_we_vote_id,
      office_crowdsourced_id,
      office_name,
      office_we_vote_id,
      state_code,
      text_for_map_search,
    });
  },
  /* eslint-enable camelcase */

  voterBallotItemCrowdsourcedSave (incomingDictionary) {
    const {
      candidateCrowdsourcedId, candidateName, candidateWeVoteId,
      deleteItem,
      measureCrowdsourcedId, measureName, measureWeVoteId,
      officeCrowdsourcedId, officeName, officeWeVoteId,
      googleCivicElectionId,
      stateCode, textForMapSearch,
    } = incomingDictionary;
    console.log('voterBallotItemCrowdsourcedSave incomingDictionary', incomingDictionary);
    Dispatcher.loadEndpoint('voterBallotItemCrowdsourcedSave', {
      candidate_crowdsourced_id: candidateCrowdsourcedId,
      candidate_name: candidateName,
      candidate_we_vote_id: candidateWeVoteId,
      delete_item: deleteItem,
      google_civic_election_id: googleCivicElectionId,
      measure_crowdsourced_id: measureCrowdsourcedId,
      measure_name: measureName,
      measure_we_vote_id: measureWeVoteId,
      office_crowdsourced_id: officeCrowdsourcedId,
      office_name: officeName,
      office_we_vote_id: officeWeVoteId,
      state_code: stateCode,
      text_for_map_search: textForMapSearch,
    });
  },

  voterBallotItemsCrowdsourcedRetrieved () {
    Dispatcher.loadEndpoint('voterBallotItemCrowdsourcedSave', {});
  },

  voterBallotItemsRetrieve (googleCivicElectionId = 0, ballotReturnedWeVoteId = '', ballotLocationShortcut = '') {
    // 2022-04-30 We want to allow this API to be called more than once per session
    // if (googleCivicElectionId === 0 && voterBallotItemRetrievedWithZeroCivicId) {
    //   // console.log('We only allow voterBallotItemsRetrieve with googleCivicElectionId === 0, once per session');
    // } else {
    //   // console.log('BallotActions voterBallotItemsRetrieve with googleCivicElectionId: ', googleCivicElectionId);
    //   if (googleCivicElectionId === 0) voterBallotItemRetrievedWithZeroCivicId = true;
    //   AppObservableStore.voterBallotItemsRetrieveHasBeenCalled(true);
    //   Dispatcher.loadEndpoint('voterBallotItemsRetrieve', {
    //     use_test_election: false,
    //     google_civic_election_id: googleCivicElectionId,
    //     ballot_returned_we_vote_id,
    //     ballot_location_shortcut,
    //   });
    // }
    AppObservableStore.setVoterBallotItemsRetrieveHasBeenCalled(true);
    Dispatcher.loadEndpoint('voterBallotItemsRetrieve', {
      use_test_election: false,
      google_civic_election_id: googleCivicElectionId,
      ballot_returned_we_vote_id: ballotReturnedWeVoteId,
      ballot_location_shortcut: ballotLocationShortcut,
    });
  },

  voterBallotListRetrieve () {
    Dispatcher.loadEndpoint('voterBallotListRetrieve');
  },

  voterBallotItemOpenOrClosedSave: (ballotItemUnfurledTracker) => {
    Dispatcher.dispatch({
      type: 'voterBallotItemOpenOrClosedSave',
      res: {
        ballot_item_unfurled_tracker: ballotItemUnfurledTracker,
        success: true,
      },
    });
  },
};
