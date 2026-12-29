import CloseIcon from '@mui/icons-material/Close';
import { IconButton, Popover } from '@mui/material';
import PropTypes from 'prop-types';
import React from 'react';

export default function BallotItemPopover ({ anchorEl, item, onClose }) {
  return (
    <Popover
      open={Boolean(anchorEl)}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      sx={{ zIndex: (theme) => theme.zIndex.modal + 2 }}
      slotProps={{ paper: { sx: { p: 2, maxWidth: 'min(500px, 90vw)', maxHeight: '60vh' } } }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong>Ballot item details</strong>
        <IconButton aria-label="Close" size="small" onClick={onClose}>
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </div>
      <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', marginBottom: 0 }}>{JSON.stringify(item, null, 2)}</pre>
    </Popover>
  );
}

BallotItemPopover.propTypes = {
  anchorEl: PropTypes.object,
  item: PropTypes.object,
  onClose: PropTypes.func.isRequired,
};
