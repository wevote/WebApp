import { Checkbox, FormControlLabel } from '@mui/material';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';
import PropTypes from 'prop-types';
import * as React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import AppObservableStore, { messageService } from '../../common/stores/AppObservableStore';
import { isIOS } from '../../common/utils/cordovaUtils';
import { isAndroid } from '../../common/utils/isCordovaOrWebApp';
import { renderLog } from '../../common/utils/logging';
import { handleNegativeAppReview } from '../../utils/appReviewFunctions';

/* global $ */

export default function ReviewAppModal (props) {
  const { initialEmail } = props;
  const [open, setOpen] = useState(false);
  const checkBoxInputRef = useRef(false);
  const emailInputRef = useRef('');
  const bodyInputRef = useRef('');

  useEffect(() => {
    // console.log('Cordova:   ReviewAppModal useEffect with no params');
    emailInputRef.current = props.initialEmail;
    const isShowing = AppObservableStore.getShowingNegativeFeedbackModal();
    if (isShowing) {
      return undefined;
    }
    AppObservableStore.setShowingNegativeFeedbackModal(true);
    return () => {
      console.log('ReviewAppModal on unmounting in useEffect, clearing everything.');
      AppObservableStore.setNegativeFeedbackPage('NONE');  // Needed? 12/2026
      AppObservableStore.setShowingNegativeFeedbackModal(false);  // Needed? 12/2026
      AppObservableStore.setShowNegativeFeedbackModal('NONE');
    };
  }, []);

  useEffect(() => {
    const appStateSubscription = messageService.getMessage().subscribe(onAppObservableStoreChange);
    onAppObservableStoreChange();
    return () => {
      appStateSubscription.unsubscribe();
    };
  }, [onAppObservableStoreChange]);

  const onAppObservableStoreChange = useCallback((token) => {
    const tokenText = token ? token.text : '';
    console.log(`ReviewAppModal onAppObservableStoreChange, tokenText: '${tokenText}'`);
    if (tokenText.includes('showNegativeFeedbackModal')) {
      if (tokenText.includes('SETTINGS')) {
        setOpen(true);
        console.log('ReviewAppModal onAppObservableStoreChange, setOpen(true)');
      } else {
        setOpen(false);
        console.log('ReviewAppModal onAppObservableStoreChange, setOpen(false)');
      }
    }
  }, []);

  const handleClose = () => {
    // console.log('ReviewAppModal handleClose() called');
    AppObservableStore.setShowNegativeFeedbackModal('NONE');
  };

  const clickedSend = () => {
    // console.log('ReviewAppModal clickedSend() called');
    const appReviewVersion = 'window.weVoteAppVersion';       // modified by buildSrcCordova.js
    const appReviewPlatform = isIOS() ? 'iOS' : 'Android';
    const appReviewBodyNegativeBypass = bodyInputRef.current.value;
    const okToSend = checkBoxInputRef.current.checked;
    const appReviewEmail = okToSend ?  emailInputRef.current : '';
    const appReviewPathname = window.location.hash;
    handleNegativeAppReview(appReviewVersion, appReviewPlatform, appReviewPathname, appReviewBodyNegativeBypass, appReviewEmail);
    AppObservableStore.setShowNegativeFeedbackModal('NONE');
  };

  renderLog('ReviewAppModal');  // Set LOG_RENDER_EVENTS to log all renders
  return (
    <Dialog
      id={'ReviewAppModalDialog'}
      open={Boolean(open)}
      onClose={handleClose}
      sx={{ '& .MuiDialog-paper': { margin: '2px' } }}
    >
      <DialogTitle sx={{ '& .MuiDialogTitle-root': { padding: '16px 10px' } }}>
        Send feedback to WeVote
      </DialogTitle>
      <DialogContent>
        <DialogContentText>
          <span>
            We would appreciate your feedback
          </span>
        </DialogContentText>
        <div id="feedback-form" style={{ paddingTop: '10px' }}>
          <TextField
            autoFocus
            type="text"
            id="outlined-basic"
            name="FormText"
            fullWidth
            multiline
            // increasing this to four caused the dialog to exceed page constraints on the VoterPositionEntryAndDisplay page
            rows={2}
            variant="outlined"
            // You can't have fontSize less than 16 on text fields in iOS or else it will auto-zoom for accessibility (and will stay zoomed)
            sx={isAndroid() ? { '& .MuiOutlinedInput-input': { fontSize: '12px' } } : {}}
            inputRef={bodyInputRef}
          />
          <FormControlLabel
            control={(
              <Checkbox
                checked={initialEmail && initialEmail.length > 0}
                color="primary"
                id="statusOfferApprovedToBeSaved"
                slotProps={{ input: { ref: checkBoxInputRef } }}
                name="statusOfferApproved"
              />
            )}
            label="WeVote can send me a reply at"
            sx={{ '& .MuiFormControlLabel-label': { fontSize: isAndroid() ? '12px' : '14px', paddingBottom: '4px' } }}
          />
          <TextField id="outlined-basic"
             name="EmailText"
             type="email"
             variant="outlined"
             defaultValue={initialEmail}
             sx={isAndroid() ? { '& .MuiOutlinedInput-input': { fontSize: '12px' } } : {}}
          />
        </div>
      </DialogContent>
      <DialogActions>
        <Button variant="text" color="primary" id="cancelReview" onClick={handleClose}>Cancel</Button>
        <Button variant="contained" onClick={clickedSend}>Send</Button>
      </DialogActions>
    </Dialog>
   );
}
ReviewAppModal.propTypes = {
  initialEmail: PropTypes.string,
};
