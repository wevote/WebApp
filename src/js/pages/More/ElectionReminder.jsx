import React from 'react';
import ReactIframeResizer from '../../common/components/IframeResizer';

export default function ElectionReminder () {
  // return <ReactIframeResizer iframeResizerOptions={{ checkOrigin: false }} id="election-reminder-iframe" src="https://reminders.vote.org/?partner=111111&campaign=free-tools" />;
  return <ReactIframeResizer style={{ width: '1px', minWidth: '100%' }} id="election-reminder-iframe" src="https://reminders.vote.org/?partner=111111&campaign=free-tools" />;
}
