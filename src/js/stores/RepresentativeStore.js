import { ReduceStore } from '../common/dispatcher/ReduceStore';
// import OfficeActions from '../actions/OfficeActions';
import Dispatcher from '../common/dispatcher/Dispatcher';

// import normalizedImagePath from '../common/utils/normalizedImagePath'; // eslint-disable-line import/no-cycle
// import stringContains from '../common/utils/stringContains';
// import OfficeStore from './OfficeStore';

class RepresentativeStore extends ReduceStore {
  getInitialState () {
    return {
      allCachedOfficeHeld: {}, // Dictionary with office_held_we_vote_id as key and OfficeHeld as value
      allCachedRepresentatives: {}, // Dictionary with representative_we_vote_id as key and representative as value
      allCachedRepresentativeWeVoteIdsByCampaignXWeVoteId: {}, // key == campaignXWeVoteId, value = representativeWeVoteId
      allCachedRepresentativeWeVoteIdsByPolitician: {}, // Dictionary with politician_we_vote_id as key and list of representatives as value
      numberOfRepresentativesRetrievedByOfficeHeld: {}, // Dictionary with office_we_vote_id as key and number of representatives as value
      representativeListsByOfficeHeldWeVoteId: {}, // Dictionary with office_we_vote_id as key and list of representatives in the office as value
      voterOfficeHeldWeVoteIdList: [], // List of the we_vote_ids of this voter's representatives (elected officials)
      voterRepresentatives: [], // Dictionary from voterRepresentativesRetrieve
    };
  }

  getRepresentativeByLinkedCampaignXWeVoteId (campaignXWeVoteId) {
    const representativeWeVoteId = this.getState().allCachedRepresentativeWeVoteIdsByCampaignXWeVoteId[campaignXWeVoteId] || '';
    const representative = this.getState().allCachedRepresentatives[representativeWeVoteId];
    // console.log('RepresentativeStore getRepresentativeByLinkedCampaignXWeVoteId campaignXWeVoteId:', campaignXWeVoteId, ', representative:', representative);
    if (representative === undefined) {
      return {};
    }
    return representative;
  }

  getRepresentativeByWeVoteId (representativeWeVoteId) {
    return this.getState().allCachedRepresentatives[representativeWeVoteId] || {};
  }

  getRepresentativeListByOfficeHeldWeVoteId (officeWeVoteId) {
    // console.log('officeWeVoteId:', officeWeVoteId, ', this.getState().representativeListsByOfficeHeldWeVoteId:', this.getState().representativeListsByOfficeHeldWeVoteId);
    const representativeListsDict = this.getState().representativeListsByOfficeHeldWeVoteId;
    if (representativeListsDict) {
      return representativeListsDict[officeWeVoteId] || [];
    } else {
      return [];
    }
  }

  getRepresentativeList () {
    const representativeList = Object.values(this.getState().allCachedRepresentatives);
    return representativeList || [];
  }

  getRepresentativeName (representativeWeVoteId) {
    const representative = this.getState().allCachedRepresentatives[representativeWeVoteId] || {};
    if (representative && representative.ballot_item_display_name) {
      return representative.ballot_item_display_name;
    }
    return '';
  }

  getNumberOfRepresentativesRetrievedByOffice (officeWeVoteId) {
    return this.getState().numberOfRepresentativesRetrievedByOfficeHeld[officeWeVoteId] || 0;
  }

  getVoterCanEditThisRepresentative (representativeWeVoteId = '') {
    console.log('representativeWeVoteId:', representativeWeVoteId);
    return false;
  }

  getVoterRepresentatives () {
    return this.getState().voterRepresentatives;
  }

  isRepresentativeInStore (representativeId) {
    const representative = this.getState().allCachedRepresentatives[representativeId] || {};
    return !!(representative.we_vote_id);
  }

  reduce (state, action) {
    const {
      allCachedOfficeHeld,
      allCachedRepresentatives, allCachedRepresentativeWeVoteIdsByCampaignXWeVoteId,
      allCachedRepresentativeWeVoteIdsByPolitician,
      numberOfRepresentativesRetrievedByOfficeHeld,
    } = state;
    let {
      representativeListsByOfficeHeldWeVoteId,
    } = state;
    // Exit if we don't have a successful response (since we expect certain variables in a successful response below)
    if (!action.res || !action.res.success) return state;

    let officeHeldList;
    let politician;
    let revisedState;
    let representative;
    let representativeList;
    let representativeWeVoteIds;
    let voterOfficeHeldWeVoteIdList;

    switch (action.type) {
      case 'politicianRetrieve':
      case 'politicianRetrieveAsOwner':
        if (!action.res || !action.res.success) return state;
        revisedState = state;
        politician = action.res;
        // console.log('PoliticianStore politicianRetrieve, politician:', politician);
        if ('representative_list' in politician) {
          representativeWeVoteIds = [];
          for (let i = 0; i < politician.representative_list.length; ++i) {
            representative = politician.representative_list[i];
            allCachedRepresentatives[representative.we_vote_id] = representative;
            if (representative && representative.linked_campaignx_we_vote_id) {
              allCachedRepresentativeWeVoteIdsByCampaignXWeVoteId[representative.linked_campaignx_we_vote_id] = representative.we_vote_id;
            }
            representativeWeVoteIds.push(representative.we_vote_id);
          }
          if (representativeWeVoteIds.length > 0) {
            allCachedRepresentativeWeVoteIdsByPolitician[politician.politician_we_vote_id] = representativeWeVoteIds;
          }
        }
        revisedState = { ...revisedState, allCachedRepresentatives };
        revisedState = { ...revisedState, allCachedRepresentativeWeVoteIdsByCampaignXWeVoteId };
        revisedState = { ...revisedState, allCachedRepresentativeWeVoteIdsByPolitician };
        return revisedState;

      case 'representativeRetrieve':
        representative = action.res;
        allCachedRepresentatives[representative.we_vote_id] = representative;
        console.log('RepresentativeStore representativeRetrieve, representative:', representative);
        // TODO: 2023-05-18 This causes a crash bug but doesn't seem to be needed at the time
        // if (representative && representative.linked_campaignx_we_vote_id) {
        //   allCachedRepresentativeWeVoteIdsByCampaignXWeVoteId[representative.linked_campaignx_we_vote_id] = representative.we_vote_id;
        // }
        return {
          ...state,
          allCachedRepresentatives,
          // allCachedRepresentativeWeVoteIdsByCampaignXWeVoteId,
        };

      case 'representativesQuery':
      case 'representativesRetrieve':
        // Make sure we have information for the office the representative is running for
        if (action.type === 'representativesQuery') {
          representativeList = action.res.representatives || [];
        } else {
          representativeList = action.res.representative_list || [];
        }
        // console.log('RepresentativeStore representativesQuery representativeList:', representativeList);
        if (!representativeListsByOfficeHeldWeVoteId) {
          representativeListsByOfficeHeldWeVoteId = {};
        }
        representativeList.forEach((one) => {
          // console.log('representative:', one);
          allCachedRepresentatives[one.we_vote_id] = one;
          if (one && one.linked_campaignx_we_vote_id) {
            allCachedRepresentativeWeVoteIdsByCampaignXWeVoteId[one.linked_campaignx_we_vote_id] = one.we_vote_id;
          }
          if (one.office_held_we_vote_id) {
            if (!(one.office_held_we_vote_id in representativeListsByOfficeHeldWeVoteId)) {
              representativeListsByOfficeHeldWeVoteId[one.office_held_we_vote_id] = [];
            }
            representativeListsByOfficeHeldWeVoteId[one.office_held_we_vote_id].push(one);
            numberOfRepresentativesRetrievedByOfficeHeld[one.office_held_we_vote_id] = representativeListsByOfficeHeldWeVoteId[one.office_held_we_vote_id].length;
          }
        });

        return {
          ...state,
          allCachedRepresentatives,
          allCachedRepresentativeWeVoteIdsByCampaignXWeVoteId,
          representativeListsByOfficeHeldWeVoteId,
          numberOfRepresentativesRetrievedByOfficeHeld,
        };

      case 'voterRepresentativesRetrieve':
        officeHeldList = action.res.office_held_list || [];
        // console.log('RepresentativeStore voterRepresentativesRetrieve officeHeldList:', officeHeldList);
        if (!representativeListsByOfficeHeldWeVoteId) {
          representativeListsByOfficeHeldWeVoteId = {};
        }
        voterOfficeHeldWeVoteIdList = []; // Clear out prior list
        officeHeldList.forEach((oneOfficeHeld) => {
          // console.log('oneOfficeHeld:', oneOfficeHeld);
          voterOfficeHeldWeVoteIdList.push(oneOfficeHeld.we_vote_id);
          allCachedOfficeHeld[oneOfficeHeld.we_vote_id] = oneOfficeHeld;
          representativeList = oneOfficeHeld.representative_list || [];
          representativeList.forEach((oneRepresentative) => {
            // console.log('representative:', oneRepresentative);
            allCachedRepresentatives[oneRepresentative.we_vote_id] = oneRepresentative;
            if (oneRepresentative && oneRepresentative.linked_campaignx_we_vote_id) {
              allCachedRepresentativeWeVoteIdsByCampaignXWeVoteId[oneRepresentative.linked_campaignx_we_vote_id] = oneRepresentative.we_vote_id;
            }
            if (oneRepresentative.office_held_we_vote_id) {
              if (!(oneRepresentative.office_held_we_vote_id in representativeListsByOfficeHeldWeVoteId)) {
                representativeListsByOfficeHeldWeVoteId[oneRepresentative.office_held_we_vote_id] = [];
              }
              representativeListsByOfficeHeldWeVoteId[oneRepresentative.office_held_we_vote_id].push(oneRepresentative);
              numberOfRepresentativesRetrievedByOfficeHeld[oneRepresentative.office_held_we_vote_id] = representativeListsByOfficeHeldWeVoteId[oneRepresentative.office_held_we_vote_id].length;
            }
          });
        });

        return {
          ...state,
          allCachedRepresentatives,
          allCachedRepresentativeWeVoteIdsByCampaignXWeVoteId,
          numberOfRepresentativesRetrievedByOfficeHeld,
          representativeListsByOfficeHeldWeVoteId,
          voterOfficeHeldWeVoteIdList,
          voterRepresentatives: officeHeldList,
        };

      default:
        return state;
    }
  }
}

export default new RepresentativeStore(Dispatcher);
