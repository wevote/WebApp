import React from 'react';
import ReactIframeResizer from '../../common/components/IframeResizer';

export default function AbsenteeBallot () {
  // return <ReactIframeResizer iframeResizerOptions={{ checkOrigin: false }} id="absentee-ballot-iframe" src="https://absentee.vote.org/?partner=111111&campaign=free-tools" />;
  return <ReactIframeResizer style={{ width: '1px', minWidth: '100%' }} id="absentee-ballot-iframe" src="https://absentee.vote.org/?partner=111111&campaign=free-tools" />;
}
