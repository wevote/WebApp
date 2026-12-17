import React, { useEffect, useImperativeHandle, useRef } from 'react';
import iframeResize from 'iframe-resizer/js/iframeResizer';
import PropTypes from 'prop-types';

// Based on iframe-resizer-react, Copyright (c) David J. Bradshaw, MIT license.
const resizerOptions = new Set([
  'autoResize', 'bodyBackground', 'bodyMargin', 'bodyPadding', 'checkOrigin',
  'inPageLinks', 'heightCalculationMethod', 'interval', 'log', 'maxHeight',
  'maxWidth', 'minHeight', 'minWidth', 'resizeFrom', 'scrolling', 'sizeHeight',
  'sizeWidth', 'warningTimeout', 'tolerance', 'widthCalculationMethod', 'onClosed',
  'onInit', 'onMessage', 'onMouseEnter', 'onMouseLeave', 'onResized',
]);

export default function IframeResizer ({ title = 'iframe', forwardRef, ...options }) {
  const iframeRef = useRef(null);
  const iframeProps = Object.fromEntries(Object.entries(options).filter(([key]) => !resizerOptions.has(key)));

  useEffect(() => {
    const iframe = iframeRef.current;
    iframeResize({
      ...options,
      onClose: () => {
        if (iframeRef.current) {
          console.warn(`[iframeSizerReact][${iframeRef.current.id}] Close event ignored, to remove the iframe update your React component`);
        }
        return !iframeRef.current;
      },
    }, iframe);
    return () => iframe.iFrameResizer && iframe.iFrameResizer.removeListeners();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useImperativeHandle(forwardRef, () => ({
    resize: () => iframeRef.current.iFrameResizer.resize(),
    moveToAnchor: (anchor) => iframeRef.current.iFrameResizer.moveToAnchor(anchor),
    sendMessage: (message, targetOrigin) => iframeRef.current.iFrameResizer.sendMessage(message, targetOrigin),
  }));

  return <iframe title={title} {...iframeProps} ref={iframeRef} />; // eslint-disable-line react/jsx-props-no-spreading
}

IframeResizer.propTypes = {
  title: PropTypes.string,
  forwardRef: PropTypes.oneOfType([PropTypes.func, PropTypes.shape({ current: PropTypes.any })]),
};
