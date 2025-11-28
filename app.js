// AR Dementia Aid - Face Recognition Helper
// Main application JavaScript file

class DementiaAidApp {
    constructor() {
        this.video = null;
        this.canvas = null;
        this.ctx = null;
        this.isModelsLoaded = false;
        this.isVideoStarted = false;
        this.basicMode = false;
        this.knownFaces = [];
        this.currentDetections = [];
        this.reminderIntervals = [];
        this.isCapturingFace = false;
        this.capturedFaceDescriptor = null;
        
        // Voice recognition
        this.speechRecognition = null;
        this.isListening = false;
        
        // Supabase integration
        this.useSupabase = true;
        this.supabase = window.supabaseClient;
        
        // Face recognition settings
        this.matchThreshold = 0.6; // Lower = more strict matching
        this.detectionIntervalMs = 100; // ms between detections
        
        this.initializeApp();
    }

    async initializeApp() {
        console.log('Initializing AR Dementia Aid...');
        this.setupDOMReferences();
        this.setupEventListeners();
        
        // Initialize Supabase
        await this.initializeSupabase();
        
        // Load data
        await this.loadKnownFacesFromStorage();
        await this.loadRemindersFromStorage();
        this.updateKnownPeopleList();
        this.initializeVoiceRecognition();
        await this.loadFaceApiModels();
    }

    setupDOMReferences() {
        // Video and canvas elements
        this.video = document.getElementById('video');
        this.canvas = document.getElementById('overlay');
        this.ctx = this.canvas.getContext('2d');
        
        // UI elements
        this.startCameraBtn = document.getElementById('start-camera');
        this.introduceBtn = document.getElementById('introduce-btn');
        this.settingsBtn = document.getElementById('settings-btn');
        
        // Modals
        this.introModal = document.getElementById('introduction-modal');
        this.settingsModal = document.getElementById('settings-modal');
        this.medicineReminder = document.getElementById('medicine-reminder');
        this.loadingIndicator = document.getElementById('loading');
        
        // Form elements
        this.personNameInput = document.getElementById('person-name');
        this.personRelationInput = document.getElementById('person-relation');
        this.reminderTimeInput = document.getElementById('reminder-time');
        
        // Voice recognition elements
        this.startVoiceBtn = document.getElementById('start-voice');
        this.stopVoiceBtn = document.getElementById('stop-voice');
        this.voiceStatus = document.getElementById('voice-status');
        this.voiceResult = document.getElementById('voice-result');
        
        // Lists and displays
        this.faceLabelsContainer = document.getElementById('face-labels');
        this.peopleList = document.getElementById('people-list');
        this.reminderList = document.getElementById('reminder-list');
        this.statusMessage = document.getElementById('status-message');
    }

    setupEventListeners() {
        // Camera control
        this.startCameraBtn.addEventListener('click', () => this.toggleCamera());
        
        // Introduction system
        this.introduceBtn.addEventListener('click', () => this.showIntroductionModal());
        document.getElementById('save-person').addEventListener('click', () => this.savePerson());
        document.getElementById('cancel-intro').addEventListener('click', () => this.hideIntroductionModal());
        
        // Voice recognition
        this.startVoiceBtn.addEventListener('click', () => this.startVoiceRecognition());
        this.stopVoiceBtn.addEventListener('click', () => this.stopVoiceRecognition());
        
        // Settings
        this.settingsBtn.addEventListener('click', () => this.showSettingsModal());
        document.getElementById('close-settings').addEventListener('click', () => this.hideSettingsModal());
        document.getElementById('add-reminder').addEventListener('click', () => this.addReminder());
        
        // Medicine reminder
        document.getElementById('dismiss-reminder').addEventListener('click', () => this.dismissReminder());
        
        // Known people management
        document.getElementById('toggle-people-list').addEventListener('click', () => this.toggleKnownPeopleList());
        document.getElementById('clear-all-people').addEventListener('click', () => this.clearAllPeople());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideIntroductionModal();
                this.hideSettingsModal();
            }
            if (e.key === ' ' && !e.target.matches('input')) {
                e.preventDefault();
                this.toggleCamera();
            }
        });
    }

    // Supabase Integration
    async initializeSupabase() {
        if (!this.useSupabase) {
            console.log('Using localStorage instead of Supabase');
            return;
        }

        try {
            await this.supabase.initialize();
            this.showStatus('Connected to cloud database successfully!', 'success');
            console.log('✅ Supabase integration ready');
        } catch (error) {
            console.warn('❌ Supabase initialization failed, falling back to localStorage:', error);
            this.useSupabase = false;
            this.showStatus('Using local storage (cloud database unavailable)', 'warning');
        }
    }

    async loadFaceApiModels() {
        this.showLoading('Loading face recognition models...');
        
        try {
            // Try multiple model sources for better reliability
            const modelPaths = [
                './models',
                'https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/weights',
                'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights'
            ];
            
            let modelsLoaded = false;
            
            for (const path of modelPaths) {
                try {
                    console.log(`Trying to load models from: ${path}`);
                    
                    await Promise.all([
                        faceapi.nets.tinyFaceDetector.loadFromUri(path),
                        faceapi.nets.faceLandmark68Net.loadFromUri(path),
                        faceapi.nets.faceRecognitionNet.loadFromUri(path)
                    ]);
                    
                    modelsLoaded = true;
                    console.log(`Successfully loaded models from: ${path}`);
                    break;
                } catch (err) {
                    console.log(`Failed to load from ${path}:`, err.message);
                    continue;
                }
            }
            
            if (modelsLoaded) {
                this.isModelsLoaded = true;
                this.hideLoading();
                this.showStatus('Face recognition models loaded successfully!', 'success');
                console.log('Face-api.js models loaded successfully');
            } else {
                throw new Error('All model loading attempts failed');
            }
            
        } catch (error) {
            console.error('Error loading face-api.js models:', error);
            this.hideLoading();
            
            // Offer fallback mode
            const fallbackMsg = 'Models failed to load. You can still use the camera and interface, but face recognition won\'t work. Check your internet connection and refresh to try again.';
            this.showStatus(fallbackMsg, 'warning');
            
            // Enable a basic mode without face recognition
            this.enableBasicMode();
        }
    }

    enableBasicMode() {
        this.basicMode = true;
        this.isModelsLoaded = false;
        console.log('Running in basic mode without face recognition');
        
        // Update UI to show basic mode
        const header = document.querySelector('header p');
        if (header) {
            header.textContent = 'Basic Camera Mode (Face Recognition Unavailable)';
        }
    }

    async toggleCamera() {
        if (!this.isModelsLoaded && !this.basicMode) {
            this.showStatus('Face recognition models are still loading. You can use basic camera mode, but face recognition won\'t work.', 'warning');
        }

        if (!this.isVideoStarted) {
            await this.startCamera();
        } else {
            this.stopCamera();
        }
    }

    async startCamera() {
        try {
            this.showStatus('Starting camera...', 'info');
            
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { 
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                    facingMode: 'user'
                }
            });

            this.video.srcObject = stream;
            
            this.video.onloadedmetadata = () => {
                this.canvas.width = this.video.videoWidth;
                this.canvas.height = this.video.videoHeight;
                this.isVideoStarted = true;
                this.startCameraBtn.textContent = 'Stop Camera';
                this.startCameraBtn.classList.remove('btn-primary');
                this.startCameraBtn.classList.add('btn-danger');
                this.showStatus('Camera started successfully!', 'success');
                this.startFaceDetection();
            };

        } catch (error) {
            console.error('Error accessing camera:', error);
            this.showStatus('Failed to access camera. Please check permissions.', 'error');
        }
    }

    stopCamera() {
        if (this.video.srcObject) {
            const tracks = this.video.srcObject.getTracks();
            tracks.forEach(track => track.stop());
            this.video.srcObject = null;
        }
        
        // Stop face detection
        if (this.detectionIntervalId) {
            clearInterval(this.detectionIntervalId);
            this.detectionIntervalId = null;
        }
        
        this.isVideoStarted = false;
        this.startCameraBtn.textContent = 'Start Camera';
        this.startCameraBtn.classList.remove('btn-danger');
        this.startCameraBtn.classList.add('btn-primary');
        this.clearFaceLabels();
        this.showStatus('Camera stopped', 'info');
    }

    startFaceDetection() {
        if (!this.isModelsLoaded) {
            console.log('Face detection disabled - models not loaded');
            return;
        }

        const detectFaces = async () => {
            if (!this.isVideoStarted || !this.video.videoWidth) {
                return;
            }

            try {
                const detections = await faceapi.detectAllFaces(
                    this.video,
                    new faceapi.TinyFaceDetectorOptions()
                ).withFaceLandmarks().withFaceDescriptors();

                this.currentDetections = detections;
                this.processFaceDetections(detections);
                
            } catch (error) {
                console.error('Face detection error:', error);
            }
        };

        // Run face detection continuously
        this.detectionIntervalId = setInterval(detectFaces, this.detectionIntervalMs);
    }

    processFaceDetections(detections) {
        this.clearFaceLabels();
        
        if (this.isCapturingFace && detections.length > 0) {
            // When capturing a face, store the first detected face descriptor
            this.capturedFaceDescriptor = detections[0].descriptor;
            document.getElementById('capture-status').textContent = 'Face captured! Please enter your details.';
            document.getElementById('capture-status').style.color = '#4CAF50';
        }

        detections.forEach((detection, index) => {
            const { x, y, width, height } = detection.detection.box;
            
            // Find matching known face
            const match = this.findBestFaceMatch(detection.descriptor);
            
            // Create label
            const label = document.createElement('div');
            label.className = `face-label ${match ? 'known' : 'unknown'}`;
            
            if (match) {
                label.textContent = `This is your ${match.relation} ${match.name}`;
            } else {
                label.textContent = "Sorry, I don't know this person";
            }
            
            // Position label above the face
            const videoRect = this.video.getBoundingClientRect();
            const scaleX = videoRect.width / this.video.videoWidth;
            const scaleY = videoRect.height / this.video.videoHeight;
            
            label.style.left = `${(x + width/2) * scaleX}px`;
            label.style.top = `${(y - 10) * scaleY}px`;
            
            this.faceLabelsContainer.appendChild(label);
        });
    }

    findBestFaceMatch(faceDescriptor) {
        let bestMatch = null;
        let bestDistance = Infinity;

        this.knownFaces.forEach(knownFace => {
            const distance = faceapi.euclideanDistance(faceDescriptor, knownFace.descriptor);
            
            if (distance < this.matchThreshold && distance < bestDistance) {
                bestDistance = distance;
                bestMatch = knownFace;
            }
        });

        return bestMatch;
    }

    clearFaceLabels() {
        this.faceLabelsContainer.innerHTML = '';
    }

    // Introduction System
    showIntroductionModal() {
        if (!this.isVideoStarted) {
            this.showStatus('Please start the camera first to introduce yourself.', 'warning');
            return;
        }

        this.isCapturingFace = true;
        this.capturedFaceDescriptor = null;
        
        // Reset form fields
        this.personNameInput.value = '';
        this.personRelationInput.value = '';
        
        // Reset voice interface
        this.voiceResult.classList.add('hidden');
        this.resetVoiceButtons();
        
        // Reset capture status
        document.getElementById('capture-status').textContent = 'Please look at the camera to capture your face...';
        document.getElementById('capture-status').style.color = '#FFF';
        
        this.introModal.classList.remove('hidden');
    }

    hideIntroductionModal() {
        this.isCapturingFace = false;
        this.capturedFaceDescriptor = null;
        this.stopVoiceRecognition(); // Stop voice recognition when modal closes
        this.introModal.classList.add('hidden');
    }

    // Voice Recognition System
    initializeVoiceRecognition() {
        // Check for Web Speech API support
        if ('webkitSpeechRecognition' in window) {
            this.speechRecognition = new webkitSpeechRecognition();
            console.log('Using webkitSpeechRecognition');
        } else if ('SpeechRecognition' in window) {
            this.speechRecognition = new SpeechRecognition();
            console.log('Using SpeechRecognition');
        } else {
            console.log('Speech recognition not supported in this browser');
            this.disableVoiceRecognition('Speech API not available in this browser');
            return;
        }
        
        // Test if speech recognition actually works (Brave often blocks it)
        this.testSpeechRecognitionAvailability();

        // Event handlers will be set up in setupSpeechRecognition() after testing
    }

    async startVoiceRecognition() {
        if (!this.speechRecognition) {
            this.showStatus('Speech recognition not available in this browser', 'warning');
            return;
        }

        if (!this.isVideoStarted) {
            this.showStatus('Please start the camera first to capture your face', 'warning');
            return;
        }

        try {
            // First, request microphone permission
            this.updateVoiceStatus('Requesting microphone access...', 'info');
            
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            stream.getTracks().forEach(track => track.stop()); // Stop immediately, we just needed permission
            
            this.updateVoiceStatus('Starting voice recognition...', 'info');
            this.speechRecognition.start();
            
        } catch (error) {
            console.error('Error starting speech recognition:', error);
            
            let errorMessage = 'Voice recognition failed: ';
            if (error.name === 'NotAllowedError') {
                errorMessage += 'Microphone permission denied. Please allow microphone access.';
            } else if (error.name === 'NotFoundError') {
                errorMessage += 'No microphone found.';
            } else {
                errorMessage += error.message || 'Unknown error occurred.';
            }
            
            this.updateVoiceStatus(errorMessage, 'error');
        }
    }

    stopVoiceRecognition() {
        if (this.speechRecognition && this.isListening) {
            this.speechRecognition.stop();
        }
        this.resetVoiceButtons();
    }

    processVoiceInput(transcript) {
        console.log('Processing voice input:', transcript);
        
        // Clean up the transcript
        const cleanText = transcript.toLowerCase().trim();
        
        // Try to extract name and relationship using patterns
        const patterns = [
            // "My name is John, I am your son"
            /my name is ([^,]+),?\s*(?:and )?i am your ([^,.]+)/i,
            // "I am John, your son"
            /i am ([^,]+),?\s*your ([^,.]+)/i,
            // "This is John, I am your son"
            /this is ([^,]+),?\s*(?:and )?i am your ([^,.]+)/i,
            // "I'm John, your son"
            /i'?m ([^,]+),?\s*your ([^,.]+)/i,
            // "My name is John and I'm your son"
            /my name is ([^,]+)\s*(?:and|,)\s*i'?m your ([^,.]+)/i
        ];

        let name = null;
        let relation = null;

        for (const pattern of patterns) {
            const match = cleanText.match(pattern);
            if (match) {
                name = this.cleanName(match[1]);
                relation = this.cleanRelation(match[2]);
                break;
            }
        }

        if (name && relation) {
            // Populate the form fields
            this.personNameInput.value = name;
            this.personRelationInput.value = relation;
            
            // Show success message
            const resultText = `Recognized: ${name} - ${relation}`;
            this.voiceResult.textContent = resultText;
            this.voiceResult.classList.remove('hidden');
            this.updateVoiceStatus('Voice recognition successful! You can now save or edit the details.', 'success');
            
            this.stopVoiceRecognition();
        } else {
            // Show what was heard and ask to try again
            this.updateVoiceStatus(`Heard: "${transcript}" - Please try saying: "My name is [Your Name], I am your [Relationship]"`, 'error');
        }
    }

    cleanName(name) {
        return name.trim()
            .replace(/^(is|am)\s+/i, '') // Remove leading "is" or "am"
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' ');
    }

    cleanRelation(relation) {
        const relationMap = {
            'son': 'Son',
            'daughter': 'Daughter',
            'father': 'Father',
            'dad': 'Father', 
            'daddy': 'Father',
            'mother': 'Mother',
            'mom': 'Mother',
            'mommy': 'Mother',
            'wife': 'Wife',
            'husband': 'Husband',
            'brother': 'Brother',
            'sister': 'Sister',
            'friend': 'Friend',
            'caregiver': 'Caregiver',
            'nurse': 'Nurse',
            'doctor': 'Doctor',
            'grandson': 'Grandson',
            'granddaughter': 'Granddaughter',
            'grandfather': 'Grandfather',
            'grandmother': 'Grandmother',
            'grandpa': 'Grandfather',
            'grandma': 'Grandmother'
        };

        const cleaned = relation.trim().toLowerCase();
        return relationMap[cleaned] || 
               relation.charAt(0).toUpperCase() + relation.slice(1).toLowerCase();
    }

    updateVoiceStatus(message, type = 'info') {
        this.voiceStatus.textContent = message;
        this.voiceStatus.className = `voice-status ${type}`;
        console.log('Voice status:', message);
    }

    resetVoiceButtons() {
        this.isListening = false;
        this.startVoiceBtn.classList.remove('hidden', 'recording');
        this.stopVoiceBtn.classList.add('hidden');
        
        if (!this.voiceResult.classList.contains('hidden')) {
            this.updateVoiceStatus('Voice recognition complete. You can record again or save the person.', 'success');
        } else {
            this.updateVoiceStatus('Click "Start Voice Recording" and say: "My name is [Your Name], I am your [Relationship]"', 'info');
        }
    }

    testSpeechRecognitionAvailability() {
        // Test if speech recognition is actually available (not blocked by browser)
        try {
            const testRecognition = new (window.webkitSpeechRecognition || window.SpeechRecognition)();
            testRecognition.continuous = false;
            testRecognition.interimResults = false;
            
            let testTimeout;
            
            testRecognition.onerror = (event) => {
                console.log('Speech recognition test failed:', event.error);
                clearTimeout(testTimeout);
                
                if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
                    this.disableVoiceRecognition('Speech recognition blocked by browser. Please enable in browser settings.');
                } else {
                    this.setupSpeechRecognition(); // Continue with setup if it's just a minor error
                }
            };
            
            testRecognition.onstart = () => {
                console.log('Speech recognition test started successfully');
                clearTimeout(testTimeout);
                testRecognition.stop();
                this.setupSpeechRecognition(); // Proceed with full setup
            };
            
            testRecognition.onend = () => {
                console.log('Speech recognition test completed');
            };
            
            // Set timeout in case the test hangs
            testTimeout = setTimeout(() => {
                console.log('Speech recognition test timeout');
                testRecognition.stop();
                this.setupSpeechRecognition(); // Proceed anyway
            }, 2000);
            
            // Quick test start (will be stopped immediately)
            testRecognition.start();
            
        } catch (error) {
            console.log('Speech recognition test error:', error);
            this.disableVoiceRecognition('Speech recognition failed to initialize');
        }
    }

    disableVoiceRecognition(reason) {
        console.log('Disabling voice recognition:', reason);
        this.startVoiceBtn.disabled = true;
        this.startVoiceBtn.textContent = '🚫 Voice Not Available';
        this.startVoiceBtn.title = reason;
        
        this.updateVoiceStatus(
            `Voice recognition disabled: ${reason}. Please use manual input below.`,
            'warning'
        );
        
        // Show a browser-specific help message
        setTimeout(() => {
            if (navigator.userAgent.includes('Brave')) {
                this.updateVoiceStatus(
                    'Brave Browser: Go to brave://settings/content/microphone and allow this site.',
                    'info'
                );
            } else if (navigator.userAgent.includes('Safari')) {
                this.updateVoiceStatus(
                    'Safari: Check Safari > Preferences > Websites > Microphone settings.',
                    'info'
                );
            } else {
                this.updateVoiceStatus(
                    'Try Chrome or Edge for better speech recognition support.',
                    'info'
                );
            }
        }, 3000);
    }

    setupSpeechRecognition() {
        console.log('Setting up speech recognition...');
        
        // Configure speech recognition
        this.speechRecognition.continuous = false; // Changed to false for better control
        this.speechRecognition.interimResults = true;
        this.speechRecognition.lang = 'en-US';
        this.speechRecognition.maxAlternatives = 1;
        
        // Event handlers
        this.speechRecognition.onstart = () => {
            console.log('Voice recognition started');
            this.isListening = true;
            this.updateVoiceStatus('🎤 Listening... Please speak now', 'listening');
            this.startVoiceBtn.classList.add('hidden');
            this.stopVoiceBtn.classList.remove('hidden');
        };

        this.speechRecognition.onresult = (event) => {
            let finalTranscript = '';
            let interimTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcript;
                } else {
                    interimTranscript += transcript;
                }
            }

            if (finalTranscript) {
                console.log('Final transcript:', finalTranscript);
                this.processVoiceInput(finalTranscript);
            } else if (interimTranscript) {
                this.updateVoiceStatus(`Hearing: "${interimTranscript}"`, 'listening');
            }
        };

        this.speechRecognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            let errorMessage = 'Voice recognition error: ';
            
            switch (event.error) {
                case 'no-speech':
                    errorMessage += 'No speech detected. Please speak louder and try again.';
                    break;
                case 'audio-capture':
                    errorMessage += 'Cannot access microphone. Please check permissions.';
                    break;
                case 'not-allowed':
                    errorMessage += 'Microphone permission denied. Please allow access.';
                    break;
                case 'network':
                    errorMessage += 'Network error. Check your internet connection.';
                    break;
                case 'service-not-allowed':
                    errorMessage += 'Speech service blocked. Try using HTTPS or a secure connection.';
                    break;
                case 'bad-grammar':
                    errorMessage += 'Speech grammar error occurred.';
                    break;
                case 'language-not-supported':
                    errorMessage += 'Language not supported.';
                    break;
                default:
                    errorMessage += `${event.error}. Please try again.`;
            }
            
            this.updateVoiceStatus(errorMessage, 'error');
            this.resetVoiceButtons();
        };

        this.speechRecognition.onend = () => {
            console.log('Voice recognition ended');
            this.isListening = false;
            this.resetVoiceButtons();
        };
        
        this.updateVoiceStatus('Voice recognition ready! Click "Start Voice Recording" to begin.', 'success');
    }

    async savePerson() {
        const name = this.personNameInput.value.trim();
        const relation = this.personRelationInput.value.trim();

        if (!name || !relation) {
            this.showStatus('Please enter both name and relation.', 'warning');
            return;
        }

        if (!this.capturedFaceDescriptor) {
            this.showStatus('No face captured. Please look at the camera first.', 'warning');
            return;
        }

        try {
            this.showStatus('Saving person to database...', 'info');

            if (this.useSupabase) {
                // Save to Supabase
                const savedPerson = await this.supabase.saveKnownFace(name, relation, this.capturedFaceDescriptor);
                
                // Add to local array for immediate use
                this.knownFaces.push({
                    ...savedPerson,
                    name: savedPerson.name,
                    relation: savedPerson.relation,
                    descriptor: this.capturedFaceDescriptor
                });
            } else {
                // Fallback to localStorage
                const newPerson = {
                    id: Date.now().toString(),
                    name: name,
                    relation: relation,
                    descriptor: Array.from(this.capturedFaceDescriptor),
                    dateAdded: new Date().toISOString()
                };

                this.knownFaces.push({
                    ...newPerson,
                    descriptor: this.capturedFaceDescriptor
                });
                
                this.saveKnownFacesToStorage();
            }

            this.updateKnownPeopleList();
            this.hideIntroductionModal();
            this.showStatus(`Successfully added ${name} (${relation}) to known people!`, 'success');
            
        } catch (error) {
            console.error('Failed to save person:', error);
            this.showStatus('Failed to save person. Please try again.', 'error');
        }
    }

    // Settings and Reminders
    showSettingsModal() {
        this.settingsModal.classList.remove('hidden');
        this.updateRemindersList();
    }

    hideSettingsModal() {
        this.settingsModal.classList.add('hidden');
    }

    async addReminder() {
        const time = this.reminderTimeInput.value;
        if (!time) {
            this.showStatus('Please select a reminder time.', 'warning');
            return;
        }

        try {
            if (this.useSupabase) {
                // Save to Supabase
                await this.supabase.saveReminder(time);
            } else {
                // Fallback to localStorage
                const reminders = this.getRemindersFromStorage();
                const newReminder = {
                    id: Date.now().toString(),
                    time: time,
                    active: true
                };

                reminders.push(newReminder);
                localStorage.setItem('medicineReminders', JSON.stringify(reminders));
            }
            
            await this.setupMedicineReminders();
            this.updateRemindersList();
            this.showStatus(`Reminder set for ${time}`, 'success');
            
        } catch (error) {
            console.error('Failed to add reminder:', error);
            this.showStatus('Failed to add reminder. Please try again.', 'error');
        }
    }

    async setupMedicineReminders() {
        // Clear existing intervals
        this.reminderIntervals.forEach(interval => clearInterval(interval));
        this.reminderIntervals = [];

        try {
            const reminders = this.useSupabase ? 
                await this.supabase.getReminders() : 
                this.getRemindersFromStorage();
            
            reminders.forEach(reminder => {
                if (!reminder.active) return;

                const [hours, minutes] = reminder.time.split(':').map(Number);
                
                const checkTime = () => {
                    const now = new Date();
                    if (now.getHours() === hours && now.getMinutes() === minutes) {
                        this.showMedicineReminder();
                    }
                };

                // Check every minute
                const interval = setInterval(checkTime, 60000);
                this.reminderIntervals.push(interval);
            });
        } catch (error) {
            console.error('Failed to setup reminders:', error);
            // Fallback to localStorage
            if (this.useSupabase) {
                this.useSupabase = false;
                await this.setupMedicineReminders();
            }
        }
    }

    showMedicineReminder() {
        this.medicineReminder.classList.remove('hidden');
        
        // Auto-dismiss after 30 seconds if not manually dismissed
        setTimeout(() => {
            if (!this.medicineReminder.classList.contains('hidden')) {
                this.dismissReminder();
            }
        }, 30000);
    }

    dismissReminder() {
        this.medicineReminder.classList.add('hidden');
    }

    updateRemindersList() {
        const reminders = this.getRemindersFromStorage();
        this.reminderList.innerHTML = '';

        reminders.forEach(reminder => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${reminder.time}</span>
                <button onclick="app.removeReminder('${reminder.id}')" class="btn btn-small btn-danger">Remove</button>
            `;
            this.reminderList.appendChild(li);
        });
    }

    removeReminder(reminderId) {
        let reminders = this.getRemindersFromStorage();
        reminders = reminders.filter(r => r.id !== reminderId);
        localStorage.setItem('medicineReminders', JSON.stringify(reminders));
        this.setupMedicineReminders();
        this.updateRemindersList();
        this.showStatus('Reminder removed', 'info');
    }

    // Storage Management
    saveKnownFacesToStorage() {
        const facesForStorage = this.knownFaces.map(face => ({
            id: face.id,
            name: face.name,
            relation: face.relation,
            descriptor: Array.from(face.descriptor),
            dateAdded: face.dateAdded
        }));
        
        localStorage.setItem('knownFaces', JSON.stringify(facesForStorage));
    }

    async loadKnownFacesFromStorage() {
        try {
            if (this.useSupabase) {
                // Load from Supabase
                this.knownFaces = await this.supabase.getKnownFaces();
                console.log(`Loaded ${this.knownFaces.length} faces from Supabase`);
            } else {
                // Fallback to localStorage
                const stored = localStorage.getItem('knownFaces');
                if (stored) {
                    const faces = JSON.parse(stored);
                    this.knownFaces = faces.map(face => ({
                        ...face,
                        descriptor: new Float32Array(face.descriptor)
                    }));
                } else {
                    // Initialize with pre-stored known people
                    this.initializePreStoredFaces();
                }
            }
        } catch (error) {
            console.error('Error loading known faces from storage:', error);
            // Fallback to localStorage on Supabase error
            if (this.useSupabase) {
                this.useSupabase = false;
                await this.loadKnownFacesFromStorage();
            } else {
                this.initializePreStoredFaces();
            }
        }
    }

    initializePreStoredFaces() {
        // Note: In a real application, you would need actual face descriptors
        // For demonstration, we'll create placeholder entries that users can replace
        this.knownFaces = [
            // These will be populated when users actually introduce themselves
        ];
        
        // Add demo entries to localStorage for reference
        const demoFaces = [
            {
                id: 'demo-pranav',
                name: 'Pranav',
                relation: 'Son',
                descriptor: [], // Empty - will be filled when user introduces themselves
                dateAdded: new Date().toISOString(),
                isDemoEntry: true
            },
            {
                id: 'demo-ananya',
                name: 'Ananya',
                relation: 'Daughter',
                descriptor: [], // Empty - will be filled when user introduces themselves
                dateAdded: new Date().toISOString(),
                isDemoEntry: true
            }
        ];
        
        localStorage.setItem('knownFaces', JSON.stringify(demoFaces));
        this.showStatus('Demo entries created. Use "Introduce Yourself" to add real face data.', 'info');
    }

    getRemindersFromStorage() {
        try {
            const stored = localStorage.getItem('medicineReminders');
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error loading reminders from storage:', error);
            return [];
        }
    }

    loadRemindersFromStorage() {
        this.setupMedicineReminders();
    }

    // UI Management
    updateKnownPeopleList() {
        this.peopleList.innerHTML = '';
        
        this.knownFaces.forEach((person, index) => {
            const li = document.createElement('li');
            const hasRealData = person.descriptor && person.descriptor.length > 0;
            const statusIcon = hasRealData ? '✓' : '⚠️';
            const statusText = hasRealData ? '' : ' (No face data)';
            
            li.innerHTML = `
                <span>${statusIcon} ${person.name} - ${person.relation}${statusText}</span>
                <button onclick="app.removePerson(${index})" class="btn btn-small btn-danger">×</button>
            `;
            this.peopleList.appendChild(li);
        });
    }

    removePerson(index) {
        this.knownFaces.splice(index, 1);
        this.saveKnownFacesToStorage();
        this.updateKnownPeopleList();
        this.showStatus('Person removed from known faces', 'info');
    }

    clearAllPeople() {
        if (confirm('Are you sure you want to remove all known people? This cannot be undone.')) {
            this.knownFaces = [];
            this.saveKnownFacesToStorage();
            this.updateKnownPeopleList();
            this.showStatus('All known people have been cleared', 'info');
        }
    }

    toggleKnownPeopleList() {
        const list = document.getElementById('known-people-list');
        list.classList.toggle('hidden');
    }

    // Status and Loading Management
    showStatus(message, type = 'info') {
        this.statusMessage.textContent = message;
        this.statusMessage.className = `status-message ${type}`;
        this.statusMessage.classList.remove('hidden');

        // Auto-hide after 5 seconds
        setTimeout(() => {
            this.statusMessage.classList.add('hidden');
        }, 5000);
    }

    showLoading(message = 'Loading...') {
        this.loadingIndicator.querySelector('p').textContent = message;
        this.loadingIndicator.classList.remove('hidden');
    }

    hideLoading() {
        this.loadingIndicator.classList.add('hidden');
    }
}

// Initialize the application when the page loads
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new DementiaAidApp();
});

// Handle page unload - stop camera
window.addEventListener('beforeunload', () => {
    if (app && app.isVideoStarted) {
        app.stopCamera();
    }
});