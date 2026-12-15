import PropTypes from 'prop-types';
import React, { Component, Suspense } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import AppObservableStore, { messageService } from '../../common/stores/AppObservableStore';
import { isIPad } from '../../common/utils/cordovaUtils';
import { isCordova, isWebApp } from '../../common/utils/isCordovaOrWebApp';
import { renderLog } from '../../common/utils/logging';
import webAppConfig from '../../config';
import { appReviewImmediately } from '../../utils/appReviewFunctions';
import { DeviceInformationSpan, TermsAndPrivacyText } from '../Style/pageLayoutStyles';
import DeviceDialog from '../Widgets/DeviceDialog';

const OpenExternalWebSite = React.lazy(() => import(/* webpackChunkName: 'OpenExternalWebSite' */ '../../common/components/Widgets/OpenExternalWebSite'));

class SettingsSectionFooter extends Component {
  constructor (props) {
    super(props);
    this.state = {
      inPrivateLabelMode: false,
      showDeviceDialog: false,
      siteConfigurationHasBeenRetrieved: false,
    };
    this.deviceTableVisibilityOn = this.deviceTableVisibilityOn.bind(this);
    this.deviceTableVisibilityOff = this.deviceTableVisibilityOff.bind(this);
  }

  componentDidMount () {
    // console.log('SettingsSectionFooter componentDidMount');
    this.onAppObservableStoreChange();
    this.appStateSubscription = messageService.getMessage().subscribe((msg) => this.onAppObservableStoreChange(msg));
  }

  componentWillUnmount () {
    this.appStateSubscription.unsubscribe();
  }

  // eslint-disable-next-line no-unused-vars
  onAppObservableStoreChange () {
    // console.log('------ SettingsSectionFooter, onAppObservableStoreChange received: ', msg);
    const inPrivateLabelMode = AppObservableStore.getHideWeVoteLogo(); // Using this setting temporarily
    const siteConfigurationHasBeenRetrieved = AppObservableStore.siteConfigurationHasBeenRetrieved();
    this.setState({
      inPrivateLabelMode,
      siteConfigurationHasBeenRetrieved,
    });
  }

  openHowItWorksModal = () => {
    // console.log('Opening modal');
    AppObservableStore.setShowHowItWorksModal(true);
  };

  closeDrawerHandler = () => {
    const { drawerOpenGlobalVariableName } = this.props;
    if (drawerOpenGlobalVariableName) {
      AppObservableStore.setDrawerOpen(drawerOpenGlobalVariableName, false);
    }
  };

  deviceTableVisibilityOff () {
    const { showDeviceDialog } = this.state;
    if (showDeviceDialog === true) {
      this.setState({ showDeviceDialog: false });
    }
  }

  deviceTableVisibilityOn () {
    this.setState({ showDeviceDialog: true });
  }

  reviewImmediately (page) {
    console.log(' reviewImmediately before setNegativeFeedbackPage page: ', page);
    AppObservableStore.setNegativeFeedbackPage(page);
    appReviewImmediately();
  }

  render () {
    renderLog('SettingsSectionFooter');  // Set LOG_RENDER_EVENTS to log all renders
    const { centered } = this.props;
    const { inPrivateLabelMode, siteConfigurationHasBeenRetrieved } = this.state;
    if (!siteConfigurationHasBeenRetrieved) {
      return null;
    }

    return (
      <Wrapper>
        {isCordova() && (
          <OneRow centered={centered}>
            <span className="u-cursor--pointer u-link-color-on-hover" onClick={() => this.reviewImmediately('SETTINGS')}>
              Review this app!
            </span>
          </OneRow>
        )}
        <OneRow centered={centered}>
          <span className="u-cursor--pointer u-link-color-on-hover" onClick={() => this.reviewImmediately('SETTINGS')}>
            Review this app!
          </span>
        </OneRow>
        <OneRow centered={centered}>
          <span className="u-cursor--pointer u-link-color-on-hover" onClick={this.openHowItWorksModal}><TermsAndPrivacyText id="footerLinkHowItWorks">How&nbsp;It&nbsp;Works</TermsAndPrivacyText></span>
          <span style={{ paddingLeft: 15 }} />
          <Link to="/more/faq" onClick={this.closeDrawerHandler}><TermsAndPrivacyText id="footerLinkAbout&FAQ">About&nbsp;&amp;&nbsp;FAQ</TermsAndPrivacyText></Link>
        </OneRow>
        <OneRow centered={centered}>
          <Suspense fallback={<></>}>
            <OpenExternalWebSite
              linkIdAttribute="footerLinkWeVoteHelp"
              url="https://help.wevote.us/hc/en-us"
              target="_blank"
              body={(
                <TermsAndPrivacyText>Help</TermsAndPrivacyText>
              )}
            />
          </Suspense>
          <span style={{ paddingLeft: 15 }} />
          <Link to="/privacy" onClick={this.closeDrawerHandler}><TermsAndPrivacyText id="footerLinkPrivacy">Privacy</TermsAndPrivacyText></Link>
          <span style={{ paddingLeft: 15 }} />
          <Link to="/more/terms" onClick={this.closeDrawerHandler}><TermsAndPrivacyText id="footerLinkTerms">Terms</TermsAndPrivacyText></Link>
        </OneRow>
        <OneRow centered={centered}>
          {(isWebApp() && !inPrivateLabelMode) && (
            <>
              <Suspense fallback={<></>}>
                <OpenExternalWebSite
                  linkIdAttribute="footerLinkTeam"
                  url={`${webAppConfig.WE_VOTE_URL_PROTOCOL + webAppConfig.WE_VOTE_HOSTNAME}/more/about`}
                  target="_blank"
                  body={(
                    <TermsAndPrivacyText>Team</TermsAndPrivacyText>
                  )}
                />
              </Suspense>
              <span style={{ paddingLeft: 15 }} />
              <Suspense fallback={<></>}>
                <OpenExternalWebSite
                  linkIdAttribute="footerLinkCredit"
                  url={`${webAppConfig.WE_VOTE_URL_PROTOCOL + webAppConfig.WE_VOTE_HOSTNAME}/more/credits`}
                  target="_blank"
                  body={(
                    <TermsAndPrivacyText className="u-no-break">Credits &amp; Thanks</TermsAndPrivacyText>
                  )}
                />
              </Suspense>
            </>
          )}
          {isCordova() && (
            <>
              <Link to="/more/faq" onClick={this.closeDrawerHandler}><TermsAndPrivacyText>Frequently Asked Questions</TermsAndPrivacyText></Link>
              <span style={{ paddingLeft: 15 }} />
              <Link to="/more/attributions" onClick={this.closeDrawerHandler}><TermsAndPrivacyText>Attributions</TermsAndPrivacyText></Link>
            </>
          )}
        </OneRow>
        {(isCordova() || !inPrivateLabelMode) && (
          <DoesNotSupport centered={centered} id="profileSideBarText">
            WeVote does not support or oppose any political candidate or party.
          </DoesNotSupport>
        )}
        { isCordova() && (
          <DoesNotSupport centered={centered}>
            <DeviceInformationSpan onClick={() => this.deviceTableVisibilityOn()}>
              Device Information
            </DeviceInformationSpan>
            <DeviceDialog visibilityOffFunction={this.deviceTableVisibilityOff} show={this.state.showDeviceDialog} />
          </DoesNotSupport>
        )}
      </Wrapper>
    );
  }
}
SettingsSectionFooter.propTypes = {
  centered: PropTypes.bool,
  drawerOpenGlobalVariableName: PropTypes.string,
};

const DoesNotSupport = styled('div').withConfig({
  shouldForwardProp: (prop) => !['centered'].includes(prop),
})(({ centered }) => (`
  color: #999;
  font-size: .9em;
  font-weight: 400;
  margin-top: 24px;
  ${centered ? 'text-align: center;' : ''}
  ${isIPad ? 'width: 210px;' : ''}
`));

const OneRow = styled('div').withConfig({
  shouldForwardProp: (prop) => !['centered'].includes(prop),
})(({ centered }) => (`
  ${centered ? 'display: flex;' : ''}
  ${centered ? 'justify-content: center;' : ''}
  margin-bottom: 8px;
  ${isIPad ? 'width: 210px;' : ''}
`));

const Wrapper = styled('div')`
`;

export default SettingsSectionFooter;
