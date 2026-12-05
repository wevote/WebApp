import React from 'react';
import styled from 'styled-components';
import colors from '../../common/components/Style/Colors';
import DesignTokenColors from '../../common/components/Style/DesignTokenColors';
import { isIOs6p1OrSmaller, isIOSAppOnMac, isIPad, isIPadGiantSize, isIPhoneDuo, isIPhoneDuoUnFolded, isIPhoneSmall } from '../../common/utils/cordovaUtils';
import { isCordova, isWebApp } from '../../common/utils/isCordovaOrWebApp';
import isMobileScreenSize from '../../common/utils/isMobileScreenSize';
import showBallotDecisionsTabs from '../../utilsApi/showBallotDecisionsTabs'; // 2024-04-16 Upgrade to using this

export const BallotAddress = styled('button').withConfig({
  shouldForwardProp: (prop) => !['centerText', 'allowTextWrap'].includes(prop),
})(({ allowTextWrap, centerText }) => (`
  all: unset;
  margin-left: 2px;
  ${isMobileScreenSize() ? 'width: 70%;' : 'font-size: 18px;'}
  ${!isMobileScreenSize() && centerText && centerText.length > 0 ? 'text-align: center;' : ''}
  {*/ July 2026, since the edit pencil was added at some point, these no longer apply to the
     address text, ie the next 3 lines seem useless */}
  ${allowTextWrap || isMobileScreenSize() || isCordova() ? '' : 'overflow: hidden;'}
  ${allowTextWrap || isMobileScreenSize() || isCordova() ? '' : 'text-overflow: ellipsis;'}
  ${allowTextWrap || isMobileScreenSize() || isCordova() ? '' : 'white-space: nowrap;'}
`));

export const BallotAddressWrapper = styled('div')`
  width: '100%',
`;

export const ClickBlockWrapper = styled('div')`
`;

export const ComponentWrapper = styled('div')`
`;

export const ContentWrapper = styled('div').withConfig({
  shouldForwardProp: (prop) => !['spaceBetween'].includes(prop),
})(({ spaceBetween }) => (`
  display: flex;
  flex: 1;
  min-height: ${() => (isIPhoneSmall() ? '66px' : '110px')};
  ${spaceBetween ? 'justify-content: space-between;' : 'justify-content: center;'}
`));

export const ElectionDateBelow = styled('div')`
`;

export const ElectionDateRight = styled('div')`
    font-size: 18px;
`;

export const ElectionNameBlock = styled('div').withConfig({
  shouldForwardProp: (prop) => !['allowTextWrap'].includes(prop),
})(({ allowTextWrap }) => (`
  ${allowTextWrap ? '' : 'overflow: hidden;'}
  ${allowTextWrap ? '' : 'text-overflow: ellipsis;'}
  ${allowTextWrap ? '' : 'white-space: nowrap;'}
`));

function electionNameH1Width () {
  let size = window.screen.width > 576 ? '30px' : '26px';
  if (isCordova() && isIOs6p1OrSmaller()) {
    size = '20px';
  }
  return size;
}

export const ElectionNameH1 = styled('h1').withConfig({
  shouldForwardProp: (prop) => !['centerText'].includes(prop),
})(({ centerText, theme }) => (`
  font-size: ${electionNameH1Width()};
  padding-top: 5px;
  padding-bottom: ${() => (isIPhoneDuoUnFolded()) ? '8px;' : '18px;'}
  ${theme.breakpoints.down('sm')} {
    white-space: normal;
  }
  ${() => (isIOs6p1OrSmaller() ? 'font-weight: 600;' : '')}
  line-height: 1;
  margin: 0px;
  ${centerText ? 'text-align: center;' : ''}
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
`));

export const ElectionNameScrollContent = styled('div')`
`;

export const ElectionStateLabel = styled('div').withConfig({
  shouldForwardProp: (prop) => !['centerText'].includes(prop),
})(({ centerText }) => (`
  color: ${colors.middleGrey};
  font-size: 14px;
  font-weight: 600;
  letter-spacing: .1em;
  margin-left: 2px;
  ${centerText ? 'text-align: center;' : ''}
  text-transform: uppercase;
`));

/* eslint-disable no-nested-ternary */
export const OverflowContent = styled('div').withConfig({
  shouldForwardProp: (prop) => !['turnOffVoteByBelow'].includes(prop),
})(({ theme, turnOffVoteByBelow }) => (`
  display: block;
  flex: 1;
  ${isWebApp() ? (turnOffVoteByBelow ? 'height: 72px;' : 'height: 97px;') : ''}
  ${theme.breakpoints.down('sm')} {
    height: unset;
  }
`));

export const OverflowContainer = styled('div').withConfig({
  shouldForwardProp: (prop) => !['allowTextWrap'].includes(prop),
})(({ allowTextWrap }) => (`
  ${allowTextWrap ? '' : 'max-width: fit-content;'}
  ${allowTextWrap ? '' : 'overflow: hidden;'}
  ${allowTextWrap ? '' : 'text-overflow: ellipsis;'}
  ${allowTextWrap ? '' : 'white-space: nowrap;'}
`));

export const VoteByBelowLabel = styled('div')`
  margin-right: 4px;
`;

export const VoteByBelowWrapper = styled('div').withConfig({
  shouldForwardProp: (prop) => !['centerText'].includes(prop),
})(({ centerText, theme }) => (`
  display: flex;
  ${centerText ? 'justify-content: center;' : 'justify-content: start;'}
  margin: -2px 0 0 2px;
  ${theme.breakpoints.up('md')} {
    display: none;
  }
`));

export const VoteByRightLabel = styled('div')`
  color: ${DesignTokenColors.neutral600};
  font-size: 12px;
  letter-spacing: .1em;
  text-transform: uppercase;
`;

export const VoteByRightWrapper = styled('div')(({ theme }) => (`
  margin-left: 8px;
  margin-top: 4px;
  ${theme.breakpoints.down('md')} {
    display: none;
  }
`));

export function ballotWrapperBodyStyles () {
  const twoColumnDisplay = isIOSAppOnMac() || isIPadGiantSize();
  let styles = {      // initially row from main.css
    display: 'flex',
    flexWrap: 'wrap',
    marginRight: '-15px',
    marginLeft: '-15px',
    marginTop: isIPhoneDuo() ? '186px' : '16px',
  };

  if (showBallotDecisionsTabs()) {
    styles.paddingTop = '36px';
  } else if (isIPad()) {
    styles.paddingTop = '10px';
  } else if (isWebApp() || twoColumnDisplay) {
    styles.paddingTop = '105px';
  } else {
    styles = {};
  }
  return styles;
}

export function AddressSpanLimited ({ id, className, innerComponent }) {
  if (isMobileScreenSize()) {
    return (
      <AddressSpanLimitedMobile className={className} id={id}>
        {innerComponent}
      </AddressSpanLimitedMobile>
    );
  } else {
    return (
      <AddressSpanLimitedDesktop className={className} id={id}>
        {innerComponent}
      </AddressSpanLimitedDesktop>
    );
  }
}

export const AddressSpanLimitedDesktop = styled('span')`
  //color: #206DB3; /* primary500 */
`;

export const AddressSpanLimitedMobile = styled('div')`
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: inline-block;
  width: 100%;
  margin-bottom: -7px;
`;
