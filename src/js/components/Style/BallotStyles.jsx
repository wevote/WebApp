import styled from 'styled-components';
import DesignTokenColors from '../../common/components/Style/DesignTokenColors';
import { isCordova } from '../../common/utils/isCordovaOrWebApp';
import isMobileScreenSize from '../../common/utils/isMobileScreenSize';

export const BallotSharedCandidateNameH4 = styled('h4')`
  color: #4371cc;
  font-weight: 400;
  font-size: 24px;
  margin-bottom: 0 !important;
  min-width: 124px;
  white-space: nowrap;
  &:hover {
    text-decoration: underline;
  }
`;

export const BallotSharedCandidateParty = styled('div')`
  opacity: 0.8;
  white-space: nowrap;
`;

export const BallotSharedCandidatesOuterWrapper = styled('div')`
  align-items: center;
  display: flex;
  flex-direction: column;
  // height: 100%;
  width: 100%;
`;

export const BallotSharedOfficeNameH2 = styled('div')(({ theme }) => (`
  // For some reason if styled('h2') it breaks down
  font-size: 20px;
  margin-bottom: 6px;
  white-space: nowrap;
  width: fit-content;
  ${theme.breakpoints.down('sm')} {
    font-size: 28px;
  }
`));

export const BallotSharedOfficeItemWrapper = styled('div')`
  align-items: center;
  display: flex;
  border: 1px solid #fff;
  flex-direction: column;
  margin-bottom: 60px;
  padding: 0 !important;
  position: relative;
`;

export const Candidate = styled('div')`
  display: flex;
  flex-flow: row nowrap;
  flex-grow: 8;
  min-width: 0;
`;

export const CandidateBottomRow = styled('div')`
  margin-top: 4px;
`;

export const CandidateContainer = styled('div')`
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: flex-start;
  width: 100%;
`;

export const CandidateInfo = styled('div')(({ theme }) => (`
  display: block;
  height: 100%;
  margin: 0 !important;
  padding: 8px !important;
  transition: all 200ms ease-in;
  ${theme.breakpoints.down('md')} {
    padding: 8px 8px 4px 8px !important;
  }
`));

export const constrainedTextMobileStyles = isMobileScreenSize() || isCordova() ? `
  height: auto;
  white-space: initial;
` : '';

// Defaults to style in mobile
export const CandidateNameH1 = styled('h1')(({ theme }) => (`
  font-size: 14px;
  margin-bottom: 2px;
  margin-top: 8px;
  font-weight: bold;
  ${theme.breakpoints.up('md')} {
    margin-top: 0;
    font-size: 16px;
  }
`));

export const CandidateNameH4 = styled('button').withConfig({
  shouldForwardProp: (prop) => !['showAsLink'].includes(prop),
})`
  color: ${(props) => (props?.showAsLink ? `${DesignTokenColors.primary600}` : '#000')};
  font-weight: 400;
  font-size: 20px;
  margin-bottom: 0 !important;
  white-space: normal;
  border: none;
  background-color: transparent;
  padding: 0;
  text-align: left;
  &:hover {
    ${(props) => (props?.showAsLink ? 'text-decoration: underline;' : '')};
  }
  ${constrainedTextMobileStyles}
`;

export const CandidateImageAndMatchWrapper = styled('div')`
  display: flex;
  flex-flow: column nowrap;
  align-items: flex-start;
  justify-content: flex-start;
  flex-shrink: 0;
`;

export const CandidateNameAndPartyWrapper = styled('div')`
  display: flex;
  flex-flow: column nowrap;
  align-items: flex-start;
  justify-content: flex-start;
  min-width: 0;
  max-width: 225px;

  @media (width < 450px) {
    max-width: 100%;
  }
`;

export const CandidateParty = styled('div')`
  opacity: 0.8;
  white-space: normal;
`;

export const CandidateTopRow = styled('div')`
  cursor: pointer;
  display: flex;
  flex-flow: row nowrap;
  justify-content: space-between;
`;

export const CandidateWrapper = styled('div')(({ theme }) => (`
  flex: 0 0 auto;
  min-width: 0;
  max-width: calc(100% - 60px);
  ${theme.breakpoints.up('sm')} {
    min-width: 320px;
  }
`));

export const DisplayNameWrapper = styled('div')`
  padding-bottom: 0;
`;

export const OfficeHeaderIcons = styled('div')`
  display: inline-flex;
  align-items: center;
`;

export const OfficeItemCompressedWrapper = styled('div')`
  display: flex;
  border: 1px solid #fff;
  flex-direction: column;
  margin-bottom: 60px;
  padding: 0 !important;
  position: relative;
`;

export const OfficeNameH2 = styled('div')(({ theme }) => (`
  // For some reason if styled('h2') it breaks down
  align-items: center;
  display: flex;
  font-size: 32px;
  justify-content: flex-start;
  width: fit-content;
  ${theme.breakpoints.down('sm')} {
    font-size: 28px;
  }
`));

export const OfficeNamePortion = styled('div')`
  display: flex;
  align-items: center;
  justify-content: flex-start;
`;

export const PrimaryPartyWrapper = styled('div')`
  font-size: 18px;
  margin-left: 3px;
`;

export const VerticalLine = styled('div')`
  border-left: 1px solid ${DesignTokenColors.neutral200};
  height: 24px;
  align-self: center;
  margin: 0 4px;
`;

export const VoteAgainstCandidate = styled('span')`
  color: red;
  font-size: 16px;
`;

export const VoteAgainstMeasure = styled('span')`
`;

export const VoteForCandidate = styled('span')`
  font-size: 16px;
`;

export const VoteForMeasure = styled('span')`
`;
