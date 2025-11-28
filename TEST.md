# AR Dementia Aid - Test Instructions

## Pre-Test Setup

1. **Start Local Server:**
   ```bash
   cd "/Users/pranavkale/Desktop/alzihmer glasses"
   python3 -m http.server 8000
   ```

2. **Open in Browser:**
   - Chrome/Edge: `http://localhost:8000`
   - For mobile testing: Use your computer's IP address (e.g., `http://192.168.1.100:8000`)

## Test Checklist

### ✅ Initial Loading
- [ ] Page loads without errors
- [ ] CSS styling appears correctly
- [ ] "Loading face recognition models..." appears
- [ ] Models load successfully (check console for errors)
- [ ] Status message shows "Face recognition models loaded successfully!"

### ✅ Camera Functionality
- [ ] "Start Camera" button works
- [ ] Browser requests camera permission
- [ ] Camera feed appears in video container
- [ ] Button changes to "Stop Camera" with red styling
- [ ] Camera can be stopped and restarted

### ✅ Face Detection
- [ ] Face detection overlay appears when face is visible
- [ ] Multiple faces are detected simultaneously
- [ ] Detection continues in real-time
- [ ] Labels disappear when face leaves view

### ✅ Introduce Yourself Feature
- [ ] "Introduce Yourself" button opens modal
- [ ] Modal shows "Please look at the camera..." message
- [ ] Face capture status updates to "Face captured!" when face detected
- [ ] Name and relation input fields work
- [ ] "Save" button adds person to known faces
- [ ] Modal closes after saving
- [ ] Success message appears

### ✅ Face Recognition
- [ ] Known faces show green overlay with "This is your [relation] [name]"
- [ ] Unknown faces show orange overlay with "Sorry, I don't know this person"
- [ ] Recognition works for multiple saved people
- [ ] Recognition updates in real-time

### ✅ Known People Management
- [ ] "👥 Known People" button toggles list
- [ ] List shows saved people with status icons
- [ ] ✓ for people with face data
- [ ] ⚠️ for demo entries without face data
- [ ] "×" button removes individual people
- [ ] "Clear All" button removes all people (with confirmation)

### ✅ Medicine Reminders
- [ ] "⚙️ Settings" button opens settings modal
- [ ] Time picker allows setting reminder times
- [ ] "Add Reminder" creates new reminder
- [ ] Active reminders list shows added times
- [ ] "Remove" button deletes reminders
- [ ] Test: Set reminder for current time + 1 minute, verify popup appears

### ✅ Medicine Reminder Popup
- [ ] Popup appears at set time
- [ ] Shows "⏰ Medicine Reminder" with pulsing animation
- [ ] "Got it!" button dismisses reminder
- [ ] Auto-dismisses after 30 seconds if not clicked

### ✅ Mobile Responsiveness (Test on Phone)
- [ ] Interface adapts to mobile screen size
- [ ] Camera permissions work on mobile
- [ ] Touch interactions work smoothly
- [ ] Face labels scale appropriately
- [ ] Modals fit properly on mobile screen
- [ ] Status messages don't overflow

### ✅ Browser Compatibility
- [ ] Chrome: Full functionality
- [ ] Edge: Full functionality
- [ ] Safari: Camera and face recognition work
- [ ] Firefox: Face detection and recognition work

### ✅ Data Persistence
- [ ] Refresh page, known people are remembered
- [ ] Refresh page, medicine reminders are remembered
- [ ] Known faces work after browser restart
- [ ] Face recognition accuracy maintained across sessions

### ✅ Error Handling
- [ ] Graceful handling of camera permission denied
- [ ] Error message if face-api.js models fail to load
- [ ] Validation for empty name/relation fields
- [ ] Handling when no face is detected during introduction

### ✅ Performance
- [ ] Smooth camera feed with no lag
- [ ] Face detection doesn't cause frame drops
- [ ] Multiple faces detected without performance issues
- [ ] Memory usage remains stable during extended use

## Test Scenarios

### Scenario 1: First-Time User
1. Open app for first time
2. Grant camera permissions
3. Wait for models to load
4. Start camera
5. Use "Introduce Yourself" to add yourself
6. Verify recognition works

### Scenario 2: Multiple People
1. Add 3-4 different people using "Introduce Yourself"
2. Test recognition with different people in front of camera
3. Test with multiple faces in view simultaneously
4. Verify correct labeling for each person

### Scenario 3: Medicine Reminders
1. Set reminder for 1 minute in future
2. Continue using app normally
3. Verify popup appears at correct time
4. Test auto-dismiss functionality
5. Add multiple reminders for different times

### Scenario 4: Mobile Usage
1. Access from mobile device on same network
2. Test portrait and landscape orientations
3. Verify all buttons and interactions work with touch
4. Test camera switching (front/back if available)

## Expected Results

### Face Recognition Accuracy
- **Good lighting**: 95%+ recognition accuracy
- **Multiple angles**: Recognition works from -45° to +45°
- **Distance**: Works from 1-6 feet from camera
- **Multiple faces**: Can handle 3-5 faces simultaneously

### Performance Benchmarks
- **Model loading**: <30 seconds on good connection
- **Face detection**: <100ms per frame
- **Camera start**: <5 seconds
- **Memory usage**: Stable under 500MB

## Troubleshooting Common Issues

### Models Won't Load
- Check internet connection
- Try different CDN: Use local face-api.js files if needed
- Clear browser cache
- Check browser console for specific errors

### Camera Issues
- Verify HTTPS or localhost usage
- Check if another app is using camera
- Try different browser
- Restart browser

### Recognition Not Working
- Ensure good lighting on face
- Try different distances from camera
- Re-train faces in better lighting
- Adjust matchThreshold in code (currently 0.6)

### Mobile Issues
- Use landscape orientation for better camera view
- Ensure sufficient memory available
- Close other browser tabs
- Check mobile browser version compatibility

## Success Criteria

The demo is successful if:
- ✅ All core features work as expected
- ✅ Face recognition accuracy >90% in good conditions
- ✅ No major performance issues
- ✅ Works on both desktop and mobile
- ✅ Data persists across sessions
- ✅ Error handling is graceful

---

**Note**: This is a technical demonstration. For production use with actual dementia patients, additional accessibility features, medical compliance, and extensive testing would be required.