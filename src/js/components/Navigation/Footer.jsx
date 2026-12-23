import withStyles from '@mui/styles/withStyles';
import React, { Component, Suspense } from 'react';
import styled from 'styled-components';
import AppObservableStore, { messageService } from '../../common/stores/AppObservableStore';
import { normalizedHref } from '../../common/utils/hrefUtils';
import { isAndroid, isWebApp } from '../../common/utils/isCordovaOrWebApp';
import isMobileScreenSize, { handleResize } from '../../common/utils/isMobileScreenSize';
import { getApplicationViewBooleans } from '../../utils/applicationUtils';
// importRemoveCordovaListenersToken2  -- Do not remove this line!


const DelayedLoad = React.lazy(() => import(/* webpackChunkName: 'DelayedLoad' */ '../../common/components/Widgets/DelayedLoad'));
const FooterBar = React.lazy(() => import(/* webpackChunkName: 'FooterBar' */ './FooterBar'));
const FooterMain = React.lazy(() => import(/* webpackChunkName: 'FooterMain' */ './FooterMain'));



// Wrapper component for all footers
class Footer extends Component {
  constructor (props) {
    super(props);
    this.state = {
      previousPathname: '',
      showFooterBar: false,
      showFooterMain: false,
      showShareButtonFooter: false,
    };
    this.handleResizeLocal = this.handleResizeLocal.bind(this);
  }

  componentDidMount () {
    // console.log('Footer componentDidMount');
    this.onAppObservableStoreChange();
    this.appStateSubscription = messageService.getMessage().subscribe((msg) => this.onAppObservableStoreChange(msg));
    window.addEventListener('scroll', this.handleWindowScroll);
    window.addEventListener('resize', this.handleResizeLocal);
    this.updateCachedSiteVars();
  }

  static getDerivedStateFromError (error) {
    console.error(`${__filename} error derived state: ${error}`);
    return { hasError: true };
  }

  componentDidCatch (error, info) {
    // We should get this information to Splunk!
    console.error('Footer caught error: ', `${error} with info: `, info);
  }

  componentWillUnmount () {
    this.appStateSubscription.unsubscribe();
    window.removeEventListener('scroll', this.handleWindowScroll);
    window.removeEventListener('resize', this.handleResizeLocal);
    // removeCordovaListenersToken -- Do not remove this line!
  }

  handleWindowScroll = (evt) => {
    const { scrollTop } = evt.target.scrollingElement;
    if (scrollTop > 60 && !AppObservableStore.getScrolledDown()) {
      AppObservableStore.setScrolled(true);
    }
    if (scrollTop < 60 && AppObservableStore.getScrolledDown()) {
      AppObservableStore.setScrolled(false);
    }
  };

  handleResizeLocal () {
    if (handleResize('Footer')) {
      // console.log('Footer handleResizeEntry update');
      this.updateCachedSiteVars();
    }
  }

  onAppObservableStoreChange () {
    // console.log('Footer onAppObservableStoreChange');
    const siteVars = getApplicationViewBooleans(normalizedHref());
    // console.log('Footer onAppObservableStoreChange siteVars:', siteVars);
    const {
      showFooterBar,
      showFooterMain,
      showShareButtonFooter,
    } = siteVars;
    const pathname = normalizedHref();
    const {
      previousPathname,
      showFooterBar: previousShowFooterBar,
      showFooterMain: previousShowFooterMain,
      showShareButtonFooter: previousShowShareButtonFooter,
    } = this.state;
    // console.log('Footer onAppObservableStoreChange state after update: ', this.state);
    if (previousPathname !== pathname) {
      this.setState({
        previousPathname: pathname,
        showFooterBar,
        showFooterMain,
        showShareButtonFooter,
      });
    } else {
      if (previousShowFooterBar !== showFooterBar) {
        this.setState({
          showFooterBar,
        });
      }
      if (previousShowFooterMain !== showFooterMain) {
        this.setState({
          showFooterMain,
        });
      }
      if (previousShowShareButtonFooter !== showShareButtonFooter) {
        this.setState({
          showShareButtonFooter,
        });
      }
    }
  }

  updateCachedSiteVars () {
    const siteVars = getApplicationViewBooleans(normalizedHref());
    // console.log('Footer componentDidMount siteVars:', siteVars);
    const { showFooterBar, showFooterMain, showShareButtonFooter } = siteVars;
    const pathname = normalizedHref();
    this.setState({
      previousPathname: pathname,
      showFooterBar,
      showFooterMain,
      showShareButtonFooter,
    });
  }

  render () {
    const { showFooterBar, showFooterMain } = getApplicationViewBooleans(normalizedHref());
    // console.log('Footer before render  showFooterBar, showFooterMain:', showFooterBar, showFooterMain);

    return (
      <FooterWrapper id="footer">
        {(showFooterMain) && (
          <FooterMainWrapper>
            <Suspense fallback={<span>&nbsp;</span>}>
              <DelayedLoad waitBeforeShow={1000}>
                <FooterMain />
              </DelayedLoad>
            </Suspense>
          </FooterMainWrapper>
        )}
        {showFooterBar && (
          <FooterBarWrapperFooter className={isWebApp() ? 'footroom-wrapper' : 'footroom-wrapper-cordova'}>
            <Suspense fallback={<span>&nbsp;</span>}>
              <FooterBar />
            </Suspense>
          </FooterBarWrapperFooter>
        )}
      </FooterWrapper>
    );
  }
}

const styles = () => ({
});

const FooterBarWrapperFooter = styled('div')`
    z-index: 2000;    // Suddenly needed on Dec 23, 2026, no idea what changed
`;

const FooterMainWrapper = styled('div')`
  ${isMobileScreenSize() ? 'display: none' : ''};
`;

const FooterWrapper = styled('div')`
  ${isAndroid() && 'margin-top: -200px'}   // Remove gap when displaying CordovaGovernmentOuterWrapper
`;

export default withStyles(styles)(Footer);
