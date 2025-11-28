# AR Dementia Aid - Face Recognition Helper

A browser-based assistive technology demo that uses face recognition to help identify people and provide medicine reminders.

## Features

✅ **Live Face Recognition**: Uses device camera to detect and recognize faces in real-time  
✅ **Identity Overlay**: Shows person's name and relationship when recognized  
✅ **Unknown Person Detection**: Alerts when an unrecognized face appears  
✅ **Voice Introduction**: Speak your name and relationship to add yourself to the system  
✅ **Manual Entry Alternative**: Type name and relationship if voice isn't available  
✅ **Medicine Reminders**: Timed popup reminders for medication  
✅ **Mobile Responsive**: Works on smartphones and tablets  
✅ **Local Storage**: All data saved locally in browser

## Quick Start

1. **Open in Browser**: Open `index.html` in Chrome or Edge
2. **Allow Camera**: Grant camera permissions when prompted
3. **Load Models**: Wait for face recognition models to download (first time only)
4. **Start Camera**: Click "Start Camera" button
5. **Introduce Yourself**: Use "Introduce Yourself" to add known people
6. **Set Reminders**: Use Settings to add medicine reminders

## Usage Guide

### Adding Known People

**Voice Introduction (Recommended):**
1. Click "Introduce Yourself" button
2. Look at the camera to capture your face
3. Click "🎤 Start Voice Recording"
4. Say: "My name is [Your Name], I am your [Relationship]"
5. Click "Save Person" to add to known people list

**Manual Entry Alternative:**
1. Click "Introduce Yourself" button
2. Look at the camera to capture your face
3. Type your name and relationship in the input fields
4. Click "Save Person" to add to known people list

### Medicine Reminders

1. Click "⚙️ Settings" button
2. Set a reminder time using the time picker
3. Click "Add Reminder"
4. Reminders will popup automatically at the set time

### Face Recognition

- **Known Person**: Shows green overlay with "This is your [relation] [name]"
- **Unknown Person**: Shows orange overlay with "Sorry, I don't know this person"
- Recognition works in real-time as people enter/leave the camera view

## Technical Requirements

### Browser Support
- **Chrome** 80+ (recommended)
- **Edge** 80+
- **Safari** 14+ (iOS/macOS)
- **Firefox** 85+

### Device Requirements
- **Camera**: Front-facing camera (webcam/phone camera)
- **Internet**: Required for first-time model downloads (~50MB)
- **Storage**: ~5MB local storage for face data
- **RAM**: 4GB+ recommended for smooth performance

### Mobile Usage
- Works on iOS Safari and Android Chrome
- Responsive design adapts to all screen sizes
- Touch-friendly interface
- Camera permissions required

## File Structure

```
alzihmer glasses/
├── index.html          # Main HTML file
├── styles.css          # CSS styling
├── app.js             # JavaScript application logic
└── README.md          # This file
```

## Privacy & Security

🔒 **All data stays on your device**
- No data sent to external servers
- Face recognition runs entirely in browser
- Known people stored in browser local storage only
- Camera stream never leaves your device

## Troubleshooting

### Camera Won't Start
- Check browser camera permissions
- Ensure no other app is using camera
- Try refreshing the page
- Use HTTPS or localhost (required by browsers)

### Face Recognition Not Working
- Ensure good lighting
- Face should be clearly visible to camera
- Wait for models to finish loading
- Try different angles/distances

### Models Won't Load
- Check internet connection
- Try refreshing the page
- Clear browser cache if needed
- Models download automatically on first use

### Mobile Issues
- Use landscape orientation for better camera view
- Ensure camera permissions granted
- Close other browser tabs to free memory
- Use latest version of mobile browser

## Development Notes

### Face Recognition Technology
- Uses **face-api.js** library for browser-based face recognition
- **TinyFaceDetector** for fast face detection
- **FaceRecognitionNet** for generating face embeddings
- **Euclidean distance** matching with configurable threshold

### Performance Optimization
- Face detection runs every 100ms (configurable)
- Automatic model caching after first load
- Efficient canvas rendering for overlays
- Memory cleanup on camera stop

### Storage Format
```javascript
// Known faces stored as:
{
  "id": "unique-id",
  "name": "Person Name",
  "relation": "Son/Daughter/etc",
  "descriptor": [128-dimensional face embedding array],
  "dateAdded": "ISO timestamp"
}

// Medicine reminders stored as:
{
  "id": "unique-id", 
  "time": "HH:MM",
  "active": true
}
```

## Browser Compatibility Notes

### Chrome/Edge (Recommended)
- Full feature support
- Best performance
- Hardware acceleration available

### Safari
- Works on iOS 14.3+ and macOS Big Sur+
- May require HTTPS for camera access
- Some CSS backdrop-filter effects may vary

### Firefox
- Works on 85+
- Face-api.js fully supported
- Camera permissions dialog may look different

## Localhost Setup (for mobile testing)

1. **Python**: `python -m http.server 8000`
2. **Node.js**: `npx http-server`
3. **PHP**: `php -S localhost:8000`

Then access via: `http://localhost:8000`

## Known Limitations

- Requires internet connection for initial model download
- Face recognition accuracy depends on lighting and camera quality
- Storage limited to browser's localStorage capacity (~10MB typically)
- Performance varies by device capabilities
- No face recognition across different devices/browsers

## Future Enhancements

- [ ] Voice announcements for accessibility
- [ ] Multiple reminder types (medication, appointments, etc.)
- [ ] Export/import known people data
- [ ] Improved face recognition accuracy
- [ ] Offline model caching
- [ ] Family member notification system
- [ ] Daily routine reminders

---

**Note**: This is a demonstration/prototype for assistive technology. For production medical use, additional testing, validation, and compliance measures would be required.