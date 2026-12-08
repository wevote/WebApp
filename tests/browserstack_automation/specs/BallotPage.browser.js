
import { driver, expect, browser } from '@wdio/globals';
import ReadyPage from '../page_objects/ready.browser';
import BallotPage from '../page_objects/ballot.browser';

const waitTime = 5000;
const verifyAddressModal = async () => {
  await (BallotPage.getBallotAddressElement).click();
  await driver.pause(waitTime);

  await expect(BallotPage.getBallotModalTitleElement).toHaveText('Enter Your Address');
};
beforeEach(async function () {
  // @ts-ignore
  if (this.currentTest.title !== 'verifyBallotPageLinksNavigations') {
    // Skip for the specific test case
    await ReadyPage.load();
    await driver.maximizeWindow();
    await driver.pause(waitTime);
  }
});


async function getTextsfromElements (elements) {
  const text = [];
  for (const element of elements) {
    const elementText = await element.getText();
    text.push(elementText);
    console.log('text:', text);
  }
  return text;
}

const mockBallotResponse = async (responses) => {
  await browser.execute((mockResponses) => {
    window.$.ajaxTransport('+*', (options) => {
      const url = new URL(options.url, window.location.origin);
      const endpoint = url.pathname.split('/').filter(Boolean).pop();
      const response = mockResponses[endpoint];
      if (!response) return undefined;

      let responseTimer;
      return {
        send: (headers, complete) => {
          responseTimer = setTimeout(() => complete(200, 'OK', { json: response }), 0);
        },
        abort: () => clearTimeout(responseTimer),
      };
    });
  }, responses);
};



describe('Ballot PageBrowser', async () => {
  // BallotLocation_001// WV-971 .
  it('verifyBallotPageLinksNavigations', async () => {
    await ReadyPage.load();
    await driver.maximizeWindow();
    await expect(BallotPage.getViewBallotElement).toBeClickable();
    await (BallotPage.getViewBallotElement).click();

    await expect(browser).toHaveUrl(expect.stringContaining('ballot'));
    await expect(BallotPage.getBallotTopElement).toBeClickable();
    await expect(browser).toHaveUrl(expect.stringContaining('ballot'));
  });

  it('verifyBallotAddressLinks', async () => {
    await verifyAddressModal();
    await (BallotPage.getBallotModalCloseElement).click();
    await BallotPage.getBallotTopElement.click();
    await verifyAddressModal();
  });

  it('verifyBallotAddressModalClosesOnCancel', async () => {
    await BallotPage.getBallotTopElement.click();
    await expect(browser).toHaveUrl(expect.stringContaining('/ballot'));
    await BallotPage.getBallotAddressElement.click();
    await expect(BallotPage.getBallotModalTitleElement).toHaveText('Enter Your Address');

    await BallotPage.getBallotModalCancelElement.click();
    await expect(BallotPage.getBallotModalElement).not.toBeDisplayed();
  });

  it('verifyBallotAddressModalClosesOnBack', async () => {
    await expect(browser).toHaveUrl(expect.stringContaining('/ready'));
    await BallotPage.getBallotTopElement.click();
    await expect(browser).toHaveUrl(expect.stringContaining('/ballot'));

    await BallotPage.getBallotElectionNameElement.click();
    await BallotPage.getBallotModalChangeAddressElement.click();
    await expect(BallotPage.getBallotModalTitleElement).toHaveText('Enter Your Address');
    await expect(BallotPage.getBallotModalInputElement).toBeDisplayed();

    await browser.back();
    await expect(browser).toHaveUrl(expect.stringContaining('/ready'));
    await expect(BallotPage.getBallotModalElement).not.toBeDisplayed();
  });

  it('validateBallotModalUIComponents', async () => {
    await BallotPage.getBallotAddressElement.click();


    await expect(BallotPage.getBallotModalInputElement).toBeDisplayed();
    await BallotPage.getBallotModalInputElement.click();
    await expect(await BallotPage.getBallotModalInputElement.getAttribute('placeholder')).toBe('Street number, full address and ZIP...');
    await expect(BallotPage.getBallotModalSaveElement).toBeClickable();
    await expect(BallotPage.getBallotModalCancelElement).toBeClickable();
  });



  const addressData = {
    validAddress: {
      input: '345 Park Avenue, San Jose, CA, USA',
      expectSuggestion: true,
    },
    partialAddress: {
      input: '345 Park Avenue',
      expectSuggestion: true,
    },
    genericAddress: {
      input: 'Park Avenue',
      expectSuggestion: true,
    },

    emptyAddress: {
      input: '',
      expectSuggestion: false,
    },

    invalidAddress: {
      input: 'xyz123',
      expectSuggestion: false,
    },
  };

  // BallotLocation_007 ,BallotLocation_008 ,BallotLocation_009 ,BallotLocation_010 ,BallotLocation_011

  Object.entries(addressData).forEach(([label, data]) => {
    it(`verifyAddressFromAutocompleteDropdown  ${label}`, async () => {
      await BallotPage.getBallotAddressElement.click();
      await BallotPage.getBallotModalInputElement.addValue(data.input);
      await browser.pause(3000);
      let allSuggestions = [];
      if (data.expectSuggestion) {
        await browser.waitUntil(async () => {
          // @ts-ignore
          allSuggestions = BallotPage.getAutoCompleteAddressElements;
          return await allSuggestions.length > 0;
        }, {
          timeout: 5000,
          timeoutMsg: 'Autocomplete suggestions did not appear',
        });

        await browser.pause(1000);
        const inputValue = await BallotPage.getBallotModalInputElement.getValue();
        const promises = await allSuggestions.map(async (suggestion) => {
          console.log('allSuggestions:', await suggestion.getText());
          await expect(suggestion).toHaveText(expect.stringContaining(inputValue.split(' ')[0].trim()));
        });
        await Promise.all(promises).then(() => console.log('All suggestions contain the input value'));
      } else {
        const suggestions = BallotPage.getAutoCompleteAddressElements;
        await expect(await suggestions.length).toEqual(0);
      }

      await browser.keys('Tab');
      await expect(BallotPage.getBallotModalInputElement).toHaveValue(expect.stringContaining(data.input));
    });
  });

  // BallotLocation_012
  it('verifyAddressLocationFromAutocompleteDropdown', async () => {
    const validAdd = addressData.partialAddress;
    await BallotPage.getBallotAddressElement.click();
    await BallotPage.getBallotModalInputElement.addValue(validAdd.input);

    await browser.pause(1000);
    const suggestionsT = await BallotPage.getAutoCompleteAddressElements;
    await browser.waitUntil(async () => (suggestionsT.length) > 0,
      {
        timeout: 5000,
        timeoutMsg: 'Autocomplete suggestions did not appear',

      });
    const suggestions = await getTextsfromElements(suggestionsT);
    await browser.pause(3000);
    const locations = await BallotPage.getBallotAddressLocation;

    const locationTexts = await getTextsfromElements(locations);
    await browser.keys('Tab');
    const allContainExpectedLocation = suggestions.every((text) => locationTexts.some((location) => text.includes(location)));
    expect(allContainExpectedLocation).toBe(true);
  });

  // BallotLocation_015 //BallotLocation_017

  it('verifyKeyboardAccessibilityInAddressSuggestionsAndSelectedAddressInAddressInput', async () => {
    const validAdd = addressData.partialAddress;
    await BallotPage.getBallotAddressElement.click();
    await BallotPage.getBallotModalInputElement.addValue(validAdd.input);

    await browser.waitUntil(async () => {
      const suggestions = await BallotPage.getAutoCompleteAddressElements;
      return await suggestions.length > 0;
    }, {
      timeout: 10000,
      timeoutMsg: 'Autocomplete suggestions did not appear',
    });

    const suggestionsLen = await BallotPage.getAutoCompleteAddressElements.length;

    for (let i = 0; i < suggestionsLen; i++) {
      await browser.keys('ArrowDown');
      const activeElement = await BallotPage.getHighlightedAutoCompleteAddressElement;
      console.log('activeElement:', await activeElement.getText());
      const activeElementText = await activeElement.getText();
      await BallotPage.getBallotAddressElement.waitForDisplayed({ timeout: 5000 });
      const inputValue = await BallotPage.getBallotModalInputElement.getValue();
      await expect(activeElementText.slice(0, 15)).toBe(inputValue.slice(0, 15));
    }
    const firstSuggestion = await BallotPage.getAutoCompleteAddressElements[0];
    await firstSuggestion.click();
    const inputValue = await BallotPage.getBallotModalInputElement.getValue();
    await browser.pause(3000);
    await BallotPage.getBallotModalSaveElement.click();
    await BallotPage.getBallotAddressElement.waitForDisplayed({
      timeout: 10000,
      timeoutMsg: 'Ballot title did not appear after save',
    });
    await browser.pause(6000);
    const selectedAddress = await BallotPage.getBallotAddressElement.getText();
    await expect(selectedAddress.slice(0, 12)).toEqual(inputValue.slice(0, 12));
  });

  // BallotLocation_016
  it('verifyTabFunctionalityOfAddressModal', async () => {
    await BallotPage.getBallotAddressElement.click();
    // Press Tab repeatedly and check focus dynamically
    for (let i = 0; i < 5; i++) { // adjust count as per number of elements
      await browser.keys('Tab');
      const activeElementRef = await browser.getActiveElement();
      // Wrap it as a WebdriverIO element
      const activeElement = await browser.$(activeElementRef);
      // Now you can call element commands
      const tagName = await activeElement.getTagName();
      const isVisible = await activeElement.isDisplayed();
      console.log(`Tab ${i + 1}: tag=${tagName}, visible=${isVisible}`);
      await expect(isVisible).toBe(true);
    }
  });

  describe('Ballot Search', () => {
    const searchBallot = {
      success: true,
      google_civic_election_id: 2999999,
      ballot_item_list: [
        {
          kind_of_ballot_item: 'OFFICE',
          we_vote_id: 'wv01attorney',
          ballot_item_display_name: 'Attorney General',
          candidate_list: [
            { we_vote_id: 'wv01candbrown01', ballot_item_display_name: 'Alex Brown' },
            { we_vote_id: 'wv01candgreen01', ballot_item_display_name: 'Blair Green' },
          ],
        },
        {
          kind_of_ballot_item: 'OFFICE',
          we_vote_id: 'wv01governor',
          ballot_item_display_name: 'Governor',
          candidate_list: [
            { we_vote_id: 'wv01candattorney01', ballot_item_display_name: 'Glen Attorney' },
            { we_vote_id: 'wv01candhunter01', ballot_item_display_name: 'Henry Hunter' },
          ],
        },
      ],
    };
    const candidateNames = searchBallot.ballot_item_list.flatMap((office) => (
      office.candidate_list.map((candidate) => candidate.ballot_item_display_name)
    ));

    beforeEach(async () => {
      await mockBallotResponse({ voterBallotItemsRetrieve: searchBallot });
      await BallotPage.getBallotTopElement.click();
      await Promise.all(candidateNames.map(async (name) => (
        expect(await BallotPage.getCandidateByText(name)).toBeDisplayed()
      )));
    });

    // Helper function
    const verifySearchResults = async (query, expectedCandidates) => {
      await BallotPage.getBallotSearchIconElement.click();
      await BallotPage.getBallotSearchInputElement.setValue(query);
      await browser.keys('Enter');

      await Promise.all(candidateNames.filter((candidate) => !expectedCandidates.includes(candidate)).map(async (candidate) => (
        expect(await BallotPage.getCandidateByText(candidate)).not.toBeDisplayed()
      )));
      await Promise.all(expectedCandidates.map(async (candidate) => (
        expect(await BallotPage.getCandidateByText(candidate)).toBeDisplayed()
      )));
    };

    it('verifyBallotSearchWithOfficeAndCandidateMatches', async () => {
      await verifySearchResults('Attorney', ['Alex Brown', 'Blair Green', 'Glen Attorney']);
    });

     it('verifyBallotSearchByOfficeName', async () => {
      await verifySearchResults('Attorney General', ['Alex Brown', 'Blair Green']);
    });

    it('verifyBallotSearchByCandidateName', async () => {
      await verifySearchResults('Glen Attorney', ['Glen Attorney']);
    });
  });

  describe('Ballot candidate expansion', () => {
    const candidates = [
      { we_vote_id: 'wv01candexpansionneutral', ballot_item_display_name: 'Alex Brown', party: 'Independent' },
      { we_vote_id: 'wv01candexpansionother', ballot_item_display_name: 'Blair Green', party: 'Independent' },
      { we_vote_id: 'wv01candexpansionchosen', ballot_item_display_name: 'Henry Hunter', party: 'Democrat' },
      { we_vote_id: 'wv01candexpansionopposed', ballot_item_display_name: 'Joyce Lee', party: 'Republican' },
    ];
    const savedOpinion = 'I support Henry because of his public service.';
    const ballot = {
      success: true,
      ballot_found: true,
      google_civic_election_id: 2999998,
      election_name: 'Candidate expansion election',
      ballot_item_list: [
        {
          kind_of_ballot_item: 'OFFICE',
          we_vote_id: 'wv01offexpansionneutral',
          ballot_item_display_name: 'Governor',
          candidate_list: candidates.slice(0, 2),
        },
        {
          kind_of_ballot_item: 'OFFICE',
          we_vote_id: 'wv01offexpansionchosen',
          ballot_item_display_name: 'Controller',
          candidate_list: [candidates[2]],
        },
        {
          kind_of_ballot_item: 'OFFICE',
          we_vote_id: 'wv01offexpansionopposed',
          ballot_item_display_name: 'Treasurer',
          candidate_list: [candidates[3]],
        },
      ],
    };
    beforeEach(async () => {
      await mockBallotResponse({
        voterBallotItemsRetrieve: ballot,
        voterAllPositionsRetrieve: {
          success: true,
          position_list: [
            {
              position_we_vote_id: 'wv01posexpansionchosen',
              ballot_item_we_vote_id: candidates[2].we_vote_id,
              is_support: true,
              is_oppose: false,
              statement_text: savedOpinion,
            },
            {
              position_we_vote_id: 'wv01posexpansionopposed',
              ballot_item_we_vote_id: candidates[3].we_vote_id,
              is_support: false,
              is_oppose: true,
              statement_text: '',
            },
          ],
        },
      });
      await BallotPage.getBallotTopElement.click();
      await Promise.all(candidates.map(async (candidate) => (
        expect(await BallotPage.getCandidateByText(candidate.ballot_item_display_name)).toBeDisplayed()
      )));
    });

    afterEach(async () => {
      await browser.setViewport({ width: 1600, height: 1000 });
    });

    [
      { candidate: candidates[0], status: 'neutral', actionId: 'itemActionBarSupportButton-' },
      { candidate: candidates[2], status: 'chosen', actionId: 'itemActionBarStopSupportButton-', opinion: savedOpinion },
      { candidate: candidates[3], status: 'opposed', actionId: 'itemActionBarHelpDefeatButton-' },
    ].forEach(({ candidate, status, actionId, opinion }) => {
      it(`collapses and expands a ${status} candidate without changing the choice`, async () => {
        const card = BallotPage.getCandidateCard(candidate.we_vote_id);
        const toggle = await BallotPage.getCandidateDetailsToggle(candidate.we_vote_id);
        const details = await BallotPage.getCandidateDetails(candidate.we_vote_id);
        const detailsId = await toggle.getAttribute('aria-controls');
        const opinionElement = opinion ?
          card.$(`.//*[text()="${opinion}"]`) :
          card.$('input[placeholder="What\'s your opinion?"]');

        await expect(toggle).toHaveText('Show less');
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        await expect(details).not.toHaveAttribute('hidden');
        await expect(card.$(`button[id^="${actionId}"]`)).toExist();
        await opinionElement.scrollIntoView();
        await expect(opinionElement).toBeDisplayed();

        await toggle.click();

        await expect(toggle).toHaveText('Show more');
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        await expect(toggle).toHaveAttribute('aria-controls', detailsId);
        await expect(details).toHaveAttribute('hidden');
        if (opinion) {
          await expect(card.$(`.//*[text()="${opinion}"]`)).toBeDisplayed();
          await expect(card.$('[data-voter-opinion]')).toBeDisplayed();
        } else {
          await expect(opinionElement).not.toBeDisplayed();
          await expect(card.$('[data-voter-opinion]')).not.toBeDisplayed();
        }
        await expect(await BallotPage.getCandidateByText(candidate.ballot_item_display_name)).toBeDisplayed();
        await expect(card.$('button[aria-label="Comments"]')).toBeDisplayed();
        await expect(card.$(`button[id^="${actionId}"]`)).toExist();

        await toggle.click();

        await expect(toggle).toHaveText('Show less');
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        await expect(toggle).toHaveAttribute('aria-controls', detailsId);
        await expect(details).not.toHaveAttribute('hidden');
        const restoredOpinionElement = opinion ?
          card.$(`.//*[text()="${opinion}"]`) :
          card.$('input[placeholder="What\'s your opinion?"]');
        await restoredOpinionElement.scrollIntoView();
        await expect(restoredOpinionElement).toBeDisplayed();
      });
    });

    it('keeps candidate expansion independent and gives each details panel a distinct ID', async () => {
      const toggles = await Promise.all(candidates.map((candidate) => BallotPage.getCandidateDetailsToggle(candidate.we_vote_id)));
      const detailsIds = await Promise.all(toggles.map((toggle) => toggle.getAttribute('aria-controls')));
      expect(new Set(detailsIds).size).toBe(candidates.length);
      expect(detailsIds.every(Boolean)).toBe(true);

      await toggles[0].click();

      await expect(await BallotPage.getCandidateDetails(candidates[0].we_vote_id)).toHaveAttribute('hidden');
      await Promise.all(candidates.slice(1).map(async (candidate, index) => {
        await expect(toggles[index + 1]).toHaveText('Show less');
        await expect(await BallotPage.getCandidateDetails(candidate.we_vote_id)).not.toHaveAttribute('hidden');
      }));
      expect(await Promise.all(toggles.map((toggle) => toggle.getAttribute('aria-controls')))).toEqual(detailsIds);
    });

    [
      { width: 1600, stacked: false },
      { width: 993, stacked: false },
      { width: 991, stacked: true },
      { width: 390, stacked: true },
      { width: 320, stacked: true },
    ].forEach(({ width, stacked }) => {
      it(`keeps comments on the right and only hides stacked footer details while collapsed at ${width}px`, async () => {
        await browser.setViewport({ width, height: 1000 });
        expect(await browser.execute(() => window.innerWidth)).toBe(width);
        const card = BallotPage.getCandidateCard(candidates[2].we_vote_id);
        const toggle = await BallotPage.getCandidateDetailsToggle(candidates[2].we_vote_id);
        const candidateName = await BallotPage.getCandidateByText(candidates[2].ballot_item_display_name);
        const candidateNameSize = await candidateName.getSize();
        const visibilitySections = Array.from(await card.$$('[data-candidate-footer-detail="visibility"]').getElements());
        const staffSections = Array.from(await card.$$('[data-candidate-footer-detail="staff"]').getElements());

        expect(await Promise.all(visibilitySections.map((section) => section.isDisplayed()))).toContain(true);
        expect(await Promise.all(staffSections.map((section) => section.isDisplayed()))).toContain(true);

        await toggle.click();

        if (stacked) {
          await Promise.all([...visibilitySections, ...staffSections].map(async (section) => {
            await expect(section).not.toBeDisplayed();
          }));
        } else {
          expect(await Promise.all(visibilitySections.map((section) => section.isDisplayed()))).toContain(true);
          expect(await Promise.all(staffSections.map((section) => section.isDisplayed()))).toContain(true);
        }
        await expect(card.$('button[aria-label="Comments"]')).toBeDisplayed();
        const comment = card.$('[data-voter-opinion]');
        const identity = card.$('[data-candidate-identity]');
        await expect(comment).toBeDisplayed();
        const [identityLocation, identitySize, commentLocation, commentSize] = await Promise.all([
          identity.getLocation(), identity.getSize(), comment.getLocation(), comment.getSize(),
        ]);
        expect(commentLocation.x).toBeGreaterThanOrEqual(identityLocation.x + identitySize.width);
        expect(commentLocation.y).toBeLessThan(identityLocation.y + identitySize.height);
        expect(identityLocation.y).toBeLessThan(commentLocation.y + commentSize.height);
        expect(await candidateName.getSize()).toEqual(candidateNameSize);

        const scrollArea = card.$(`#ballotItemScrollingArea-${candidates[2].we_vote_id}`);
        const { scrollWidth, clientWidth } = await scrollArea.execute((element) => ({
          scrollWidth: element.scrollWidth,
          clientWidth: element.clientWidth,
        }));
        if (width <= 390) {
          expect(scrollWidth).toBeGreaterThan(clientWidth);
        }
        await scrollArea.scrollIntoView({ block: 'center', inline: 'nearest' });
        if (scrollWidth > clientWidth) {
          await browser.action('wheel').scroll({
            origin: await scrollArea.getElement(),
            deltaX: scrollWidth,
            deltaY: 0,
            duration: 100,
          }).perform();
          await browser.waitUntil(async () => (await scrollArea.getProperty('scrollLeft')) > 0, {
            timeout: 3000,
            timeoutMsg: 'Collapsed candidate card did not scroll horizontally',
          });
        }
        await expect(card.$(`.//*[text()="${savedOpinion}"]`)).toBeDisplayedInViewport();

        if (width === 993) {
          await browser.setViewport({ width: 991, height: 1000 });
          await Promise.all([...visibilitySections, ...staffSections].map(async (section) => {
            await expect(section).not.toBeDisplayed();
          }));
          await browser.setViewport({ width, height: 1000 });
          await expect(visibilitySections[0]).toBeDisplayed();
          await expect(staffSections[0]).toBeDisplayed();
        }

        await toggle.click();

        expect(await Promise.all(visibilitySections.map((section) => section.isDisplayed()))).toContain(true);
        expect(await Promise.all(staffSections.map((section) => section.isDisplayed()))).toContain(true);
      });
    });

    ['Enter', 'Space'].forEach((key) => {
      it(`expands and collapses candidate details with ${key}`, async () => {
        const toggle = await BallotPage.getCandidateDetailsToggle(candidates[0].we_vote_id);
        const details = await BallotPage.getCandidateDetails(candidates[0].we_vote_id);

        await toggle.click();
        await expect(toggle).toBeFocused();
        await expect(details).toHaveAttribute('hidden');

        await browser.keys(key);
        await expect(details).not.toHaveAttribute('hidden');
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        await expect(toggle).toBeFocused();

        await browser.keys(key);
        await expect(details).toHaveAttribute('hidden');
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      });
    });
  });
});
