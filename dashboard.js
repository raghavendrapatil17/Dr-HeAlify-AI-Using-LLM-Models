// Advanced Dashboard JavaScript
let healthChart;
let isRecording = false;
let recognition;
let selectedBodyPart = null;

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
    initializeHealthChart();
    initializeVoiceRecognition();
    initializePWAFeatures();
    initializeSymptomChecker();
    loadUserData();
});

// Initialize dashboard components
function initializeDashboard() {
    // Set user name from session
    const userName = sessionStorage.getItem('userName') || 'User';
    const userEmail = sessionStorage.getItem('userEmail') || 'user@example.com';
    document.getElementById('userName').textContent = userName;
    
    // Load profile data if available
    const profileData = localStorage.getItem('profileData');
    if (profileData) {
        const data = JSON.parse(profileData);
        document.getElementById('userName').textContent = data.name || userName;
    }
    
    // Initialize enhanced features
    initializeEnhancedFeatures();
    
    // Add smooth animations
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease-in';
        document.body.style.opacity = '1';
    }, 100);
}

// Initialize health trends chart
function initializeHealthChart() {
    const ctx = document.getElementById('healthChart').getContext('2d');
    
    // Sample health data (in real app, this would come from backend)
    const healthData = {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
            label: 'BMI Score',
            data: [22.5, 22.8, 23.1, 22.9, 22.6, 22.4],
            borderColor: '#667eea',
            backgroundColor: 'rgba(102, 126, 234, 0.1)',
            tension: 0.4,
            fill: true
        }, {
            label: 'Health Score',
            data: [82, 84, 86, 85, 87, 89],
            borderColor: '#28a745',
            backgroundColor: 'rgba(40, 167, 69, 0.1)',
            tension: 0.4,
            fill: true
        }]
    };
    
    healthChart = new Chart(ctx, {
        type: 'line',
        data: healthData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        padding: 10,
                        usePointStyle: true,
                        font: {
                            size: 12
                        }
                    }
                },
                title: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    },
                    ticks: {
                        font: {
                            size: 11
                        }
                    }
                },
                x: {
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    },
                    ticks: {
                        font: {
                            size: 11
                        }
                    }
                }
            },
            elements: {
                point: {
                    radius: 4,
                    hoverRadius: 6
                },
                line: {
                    borderWidth: 2
                }
            },
            layout: {
                padding: {
                    top: 10,
                    bottom: 10
                }
            }
        }
    });
}

// Initialize voice recognition
function initializeVoiceRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';
        
        recognition.onstart = function() {
            isRecording = true;
            document.getElementById('voiceBtn').classList.add('recording');
            document.getElementById('voiceBtn').innerHTML = '<i class="fas fa-stop"></i>';
        };
        
        recognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript;
            document.getElementById('chatInput').value = transcript;
            sendMessage();
        };
        
        recognition.onend = function() {
            isRecording = false;
            document.getElementById('voiceBtn').classList.remove('recording');
            document.getElementById('voiceBtn').innerHTML = '<i class="fas fa-microphone"></i>';
        };
        
        recognition.onerror = function(event) {
            console.error('Speech recognition error:', event.error);
            isRecording = false;
            document.getElementById('voiceBtn').classList.remove('recording');
            document.getElementById('voiceBtn').innerHTML = '<i class="fas fa-microphone"></i>';
        };
    } else {
        document.getElementById('voiceBtn').style.display = 'none';
    }
}

// Voice button click handler
document.getElementById('voiceBtn').addEventListener('click', function() {
    if (isRecording) {
        recognition.stop();
    } else {
        recognition.start();
    }
});

// Initialize PWA features
function initializePWAFeatures() {
    let deferredPrompt;
    
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        
        // Show install prompt after 3 seconds
        setTimeout(() => {
            if (deferredPrompt) {
                document.getElementById('pwaPrompt').classList.add('show');
            }
        }, 3000);
    });
    
    window.addEventListener('appinstalled', () => {
        document.getElementById('pwaPrompt').classList.remove('show');
        deferredPrompt = null;
    });
}

// PWA install function
function installPWA() {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then((choiceResult) => {
            if (choiceResult.outcome === 'accepted') {
                console.log('PWA installed successfully');
            }
            deferredPrompt = null;
        });
    }
    document.getElementById('pwaPrompt').classList.remove('show');
}

// Dismiss PWA prompt
function dismissPWA() {
    document.getElementById('pwaPrompt').classList.remove('show');
}

// Initialize symptom checker
function initializeSymptomChecker() {
    const bodyParts = document.querySelectorAll('.body-part');
    
    bodyParts.forEach(part => {
        part.addEventListener('click', function() {
            // Remove previous selection
            bodyParts.forEach(p => p.classList.remove('selected'));
            
            // Select current part
            this.classList.add('selected');
            selectedBodyPart = this.dataset.part;
            
            // Show symptom form
            document.getElementById('symptomForm').style.display = 'block';
            document.getElementById('selectedPart').textContent = 
                `Selected: ${this.textContent.charAt(0).toUpperCase() + this.textContent.slice(1)}`;
            
            // Add animation
            this.style.animation = 'pulse 0.5s ease-out';
            setTimeout(() => {
                this.style.animation = '';
            }, 500);
        });
    });
}

// Show symptom checker
function showSymptomChecker() {
    document.getElementById('symptomChecker').style.display = 'block';
    document.getElementById('symptomChecker').scrollIntoView({ behavior: 'smooth' });
}

// Hide symptom checker
function hideSymptomChecker() {
    document.getElementById('symptomChecker').style.display = 'none';
    document.getElementById('symptomForm').style.display = 'none';
    selectedBodyPart = null;
    
    // Clear selection
    document.querySelectorAll('.body-part').forEach(part => {
        part.classList.remove('selected');
    });
}

// Analyze symptoms
async function analyzeSymptoms() {
    const description = document.getElementById('symptomDescription').value;
    const severity = document.getElementById('symptomSeverity').value;
    
    if (!description.trim()) {
        alert('Please describe your symptoms');
        return;
    }
    
    const symptoms = {
        bodyPart: selectedBodyPart,
        description: description,
        severity: severity
    };
    
    try {
        const response = await fetch('/api/symptoms', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(symptoms)
        });
        
        const data = await response.json();
        
        // Add to chat
        window.addMessage('user', `Symptom Analysis for ${selectedBodyPart}: ${description}`);
        window.addMessage('bot', data.result);
        
        // Hide symptom checker
        hideSymptomChecker();
        
    } catch (error) {
        console.error('Error analyzing symptoms:', error);
        alert('Error analyzing symptoms. Please try again.');
    }
}

// Load user data
async function loadUserData() {
    try {
        // Load chat history
        const response = await fetch('/api/chat-history');
        const data = await response.json();
        
        if (data.chats && data.chats.length > 0) {
            // Update consultation count
            document.getElementById('consultations').textContent = data.chats.length;
        }
        
        // Load BMI data if available
        const bmiData = localStorage.getItem('bmiData');
        if (bmiData) {
            const bmi = JSON.parse(bmiData);
            document.getElementById('bmiValue').textContent = bmi.value;
        }
        
    } catch (error) {
        console.error('Error loading user data:', error);
    }
}

// Advanced chat functionality
function addMessage(message, sender) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;
    
    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    
    if (sender === 'bot') {
        bubble.innerHTML = `<i class="fas fa-robot me-2"></i>${message}`;
    } else {
        bubble.textContent = message;
    }
    
    const timeDiv = document.createElement('div');
    timeDiv.className = 'message-time';
    timeDiv.textContent = new Date().toLocaleTimeString();
    
    bubble.appendChild(timeDiv);
    messageDiv.appendChild(bubble);
    chatMessages.appendChild(messageDiv);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    // Add animation
    messageDiv.style.animation = 'messagePopIn 0.3s ease-out';
}

// Send message
async function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Add user message
    window.addMessage('user', message);
    input.value = '';
    
    // Show typing indicator
    showTypingIndicator();
    
    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ message: message })
        });
        
        const data = await response.json();
        hideTypingIndicator();
        
        // Add bot response with delay for realistic typing
        setTimeout(() => {
            window.addMessage('bot', data.response);
        }, 1000);
        
    } catch (error) {
        hideTypingIndicator();
        window.addMessage('bot', 'Sorry, I encountered an error. Please try again.');
    }
}

// Show typing indicator
function showTypingIndicator() {
    const chatMessages = document.getElementById('chatMessages');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot';
    typingDiv.id = 'typingIndicator';
    
    typingDiv.innerHTML = `
        <div class="message-bubble">
            <i class="fas fa-robot me-2"></i>
            <span class="typing-text">AI is typing</span>
            <div class="typing-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    `;
    
    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Hide typing indicator
function hideTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

// Handle chat key press
function handleChatKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

// Clear chat
function clearChat() {
    const chatMessages = document.getElementById('chatMessages');
    chatMessages.innerHTML = `
        <div class="message bot">
            <div class="message-bubble">
                <i class="fas fa-robot me-2"></i>
                Hello! I'm your AI health assistant. How can I help you today? You can ask me about symptoms, health advice, or use the voice feature for hands-free interaction.
                <div class="message-time">Just now</div>
            </div>
        </div>
    `;
}

// Calculate BMI
function calculateBMI() {
    const weight = prompt('Enter your weight (kg):');
    const height = prompt('Enter your height (cm):');
    
    if (weight && height) {
        const heightInMeters = height / 100;
        const bmi = (weight / (heightInMeters * heightInMeters)).toFixed(1);
        
        let category = '';
        if (bmi < 18.5) category = 'Underweight';
        else if (bmi < 25) category = 'Normal weight';
        else if (bmi < 30) category = 'Overweight';
        else category = 'Obese';
        
        // Update BMI value
        document.getElementById('bmiValue').textContent = bmi;
        
        // Store in localStorage
        localStorage.setItem('bmiData', JSON.stringify({ value: bmi, category: category }));
        
        // Add to chat
        window.addMessage('user', `BMI Calculation: Weight ${weight}kg, Height ${height}cm`);
        window.addMessage('bot', `Your BMI is ${bmi} (${category}). This is a general indicator and should not replace professional medical advice.`);
    }
}

// Upload report
function uploadReport() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.pdf';
    input.onchange = async function(e) {
        const file = e.target.files[0];
        if (file) {
            const formData = new FormData();
            formData.append('file', file);
            
            try {
                const response = await fetch('/api/upload', {
                    method: 'POST',
                    body: formData
                });
                const data = await response.json();
                window.addMessage('user', `Uploaded: ${file.name}`);
                if (!response.ok || data.error) {
                    const errMsg = data && data.error ? data.error : `Upload failed (status ${response.status})`;
                    window.addMessage('bot', `Error: ${errMsg}`);
                    return;
                }
                if (data.result) {
                    window.addMessage('bot', data.result);
                } else {
                    window.addMessage('bot', 'No analysis result returned. Please try another file.');
                }
            } catch (error) {
                window.addMessage('bot', 'Error uploading file. Please try again.');
            }
        }
    };
    input.click();
}

// Schedule appointment
function scheduleAppointment() {
    window.addMessage('user', 'Schedule appointment requested');
    window.addMessage('bot', 'Appointment scheduling feature is coming soon! For now, please contact your healthcare provider directly.');
}

// Update health metrics
function updateHealthMetrics() {
    // Simulate real-time updates
    setInterval(() => {
        const healthScore = document.getElementById('healthScore');
        const currentScore = parseInt(healthScore.textContent);
        const newScore = Math.max(70, Math.min(100, currentScore + (Math.random() - 0.5) * 2));
        healthScore.textContent = Math.round(newScore);
    }, 30000); // Update every 30 seconds
}

// Start health metrics updates
updateHealthMetrics();

// Profile and Settings Functions
function showProfile() {
    // Load user data from session/localStorage
    const userName = sessionStorage.getItem('userName') || 'User';
    const userEmail = sessionStorage.getItem('userEmail') || 'user@example.com';
    
    // Populate profile form
    document.getElementById('profileName').value = userName;
    document.getElementById('profileEmail').value = userEmail;
    
    // Load saved profile data
    const profileData = localStorage.getItem('profileData');
    if (profileData) {
        const data = JSON.parse(profileData);
        document.getElementById('profilePhone').value = data.phone || '';
        document.getElementById('profileDOB').value = data.dob || '';
        document.getElementById('profileGender').value = data.gender || '';
        document.getElementById('profileMedicalHistory').value = data.medicalHistory || '';
    }
    
    // Show modal
    const profileModal = new bootstrap.Modal(document.getElementById('profileModal'));
    profileModal.show();
}

function saveProfile() {
    const profileData = {
        name: document.getElementById('profileName').value,
        email: document.getElementById('profileEmail').value,
        phone: document.getElementById('profilePhone').value,
        dob: document.getElementById('profileDOB').value,
        gender: document.getElementById('profileGender').value,
        medicalHistory: document.getElementById('profileMedicalHistory').value
    };
    
    // Save to localStorage
    localStorage.setItem('profileData', JSON.stringify(profileData));
    
    // Update session storage
    sessionStorage.setItem('userName', profileData.name);
    sessionStorage.setItem('userEmail', profileData.email);
    
    // Update UI
    document.getElementById('userName').textContent = profileData.name;
    
    // Show success message
    showNotification('Profile updated successfully!', 'success');
    
    // Close modal
    const profileModal = bootstrap.Modal.getInstance(document.getElementById('profileModal'));
    profileModal.hide();
}

function showSettings() {
    // Load saved settings
    const settings = localStorage.getItem('userSettings');
    if (settings) {
        const data = JSON.parse(settings);
        
        // Notifications
        document.getElementById('notificationsEmail').checked = data.notifications?.email !== false;
        document.getElementById('notificationsSMS').checked = data.notifications?.sms !== false;
        document.getElementById('notificationsPush').checked = data.notifications?.push !== false;
        
        // Privacy
        document.getElementById('privacyDataSharing').checked = data.privacy?.dataSharing !== false;
        document.getElementById('privacyAnalytics').checked = data.privacy?.analytics !== false;
        
        // Language & Region
        document.getElementById('defaultLanguage').value = data.language || 'en';
        document.getElementById('timeZone').value = data.timeZone || 'UTC';
        
        // Appearance
        document.getElementById('theme').value = data.theme || 'light';
        document.getElementById('animations').checked = data.animations !== false;
    }
    
    // Show modal
    const settingsModal = new bootstrap.Modal(document.getElementById('settingsModal'));
    settingsModal.show();
}

function saveSettings() {
    const settings = {
        notifications: {
            email: document.getElementById('notificationsEmail').checked,
            sms: document.getElementById('notificationsSMS').checked,
            push: document.getElementById('notificationsPush').checked
        },
        privacy: {
            dataSharing: document.getElementById('privacyDataSharing').checked,
            analytics: document.getElementById('privacyAnalytics').checked
        },
        language: document.getElementById('defaultLanguage').value,
        timeZone: document.getElementById('timeZone').value,
        theme: document.getElementById('theme').value,
        animations: document.getElementById('animations').checked
    };
    
    // Save to localStorage
    localStorage.setItem('userSettings', JSON.stringify(settings));
    
    // Apply theme if changed
    if (settings.theme === 'dark') {
        document.body.classList.add('dark-theme');
    } else {
        document.body.classList.remove('dark-theme');
    }
    
    // Apply animations setting
    if (!settings.animations) {
        document.body.style.animation = 'none';
        document.body.style.transition = 'none';
    } else {
        document.body.style.animation = '';
        document.body.style.transition = '';
    }
    
    // Update language if changed
    const newLanguage = settings.language;
    if (newLanguage !== currentLanguage) {
        changeLanguage(newLanguage);
    }
    
    // Show success message
    showNotification('Settings saved successfully!', 'success');
    
    // Close modal
    const settingsModal = bootstrap.Modal.getInstance(document.getElementById('settingsModal'));
    settingsModal.hide();
}

// Notification function
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type === 'success' ? 'success' : 'info'} alert-dismissible fade show position-fixed`;
    notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 3000);
}

// Enhanced Health Tracking Functions
function showHealthLogModal() {
    const healthLogModal = new bootstrap.Modal(document.getElementById('healthLogModal'));
    healthLogModal.show();
}

function saveHealthLog() {
    const healthData = {
        heartRate: document.getElementById('heartRate').value,
        systolic: document.getElementById('systolic').value,
        diastolic: document.getElementById('diastolic').value,
        weight: document.getElementById('weight').value,
        temperature: document.getElementById('temperature').value,
        notes: document.getElementById('healthNotes').value,
        timestamp: new Date().toISOString()
    };
    
    // Save to localStorage
    const existingData = JSON.parse(localStorage.getItem('healthLogs') || '[]');
    existingData.push(healthData);
    localStorage.setItem('healthLogs', JSON.stringify(existingData));
    
    // Update UI
    updateHealthMetricsDisplay();
    
    // Show success message
    showNotification('Health entry saved successfully!', 'success');
    
    // Close modal
    const healthLogModal = bootstrap.Modal.getInstance(document.getElementById('healthLogModal'));
    healthLogModal.hide();
    
    // Clear form
    document.getElementById('healthLogForm').reset();
}

function updateHealthMetricsDisplay() {
    const healthLogs = JSON.parse(localStorage.getItem('healthLogs') || '[]');
    if (healthLogs.length === 0) return;
    
    const latestEntry = healthLogs[healthLogs.length - 1];
    
    // Update heart rate
    if (latestEntry.heartRate) {
        document.getElementById('heartRateValue').textContent = `${latestEntry.heartRate} bpm`;
        document.getElementById('heartRateTrend').textContent = '📈';
        document.getElementById('heartRateTrend').className = 'metric-trend trend-up';
    }
    
    // Update blood pressure
    if (latestEntry.systolic && latestEntry.diastolic) {
        document.getElementById('bloodPressureValue').textContent = `${latestEntry.systolic}/${latestEntry.diastolic} mmHg`;
        document.getElementById('bloodPressureTrend').textContent = '📊';
        document.getElementById('bloodPressureTrend').className = 'metric-trend trend-stable';
    }
    
    // Update weight
    if (latestEntry.weight) {
        document.getElementById('weightValue').textContent = `${latestEntry.weight} kg`;
        document.getElementById('weightTrend').textContent = '⚖️';
        document.getElementById('weightTrend').className = 'metric-trend trend-stable';
    }
    
    // Update temperature
    if (latestEntry.temperature) {
        document.getElementById('temperatureValue').textContent = `${latestEntry.temperature}°C`;
        document.getElementById('temperatureTrend').textContent = '🌡️';
        document.getElementById('temperatureTrend').className = 'metric-trend trend-stable';
    }
}

// Medication Functions
function showMedicationModal() {
    const medicationModal = new bootstrap.Modal(document.getElementById('medicationModal'));
    medicationModal.show();
}

function saveMedication() {
    const medicationData = {
        name: document.getElementById('medicationName').value,
        dosage: document.getElementById('medicationDosage').value,
        frequency: document.getElementById('medicationFrequency').value,
        time: document.getElementById('medicationTime').value,
        startDate: document.getElementById('medicationStartDate').value,
        endDate: document.getElementById('medicationEndDate').value,
        notes: document.getElementById('medicationNotes').value,
        id: Date.now()
    };
    
    // Save to localStorage
    const existingMedications = JSON.parse(localStorage.getItem('medications') || '[]');
    existingMedications.push(medicationData);
    localStorage.setItem('medications', JSON.stringify(existingMedications));
    
    // Update UI
    updateMedicationDisplay();
    
    // Show success message
    showNotification('Medication added successfully!', 'success');
    
    // Close modal
    const medicationModal = bootstrap.Modal.getInstance(document.getElementById('medicationModal'));
    medicationModal.hide();
    
    // Clear form
    document.getElementById('medicationForm').reset();
}

function updateMedicationDisplay() {
    const medications = JSON.parse(localStorage.getItem('medications') || '[]');
    const medicationList = document.getElementById('medicationList');
    
    if (medications.length === 0) {
        medicationList.innerHTML = `
            <div class="medication-item">
                <div class="medication-info">
                    <h6>No medications added</h6>
                    <p class="text-muted">Add your medications to get reminders</p>
                </div>
            </div>
        `;
        return;
    }
    
    medicationList.innerHTML = medications.map(med => `
        <div class="medication-item">
            <div class="medication-info">
                <h6>${med.name} - ${med.dosage}</h6>
                <p class="text-muted">${med.frequency} at ${med.time}</p>
                <small class="medication-time">Started: ${med.startDate}</small>
            </div>
            <div class="medication-status status-pending">Pending</div>
        </div>
    `).join('');
}

// Goals Functions
function showGoalsModal() {
    const goalsModal = new bootstrap.Modal(document.getElementById('goalsModal'));
    goalsModal.show();
}

function saveGoal() {
    const goalData = {
        type: document.getElementById('goalType').value,
        target: document.getElementById('goalTarget').value,
        unit: document.getElementById('goalUnit').value,
        description: document.getElementById('goalDescription').value,
        targetDate: document.getElementById('goalTargetDate').value,
        current: 0,
        id: Date.now()
    };
    
    // Save to localStorage
    const existingGoals = JSON.parse(localStorage.getItem('healthGoals') || '[]');
    existingGoals.push(goalData);
    localStorage.setItem('healthGoals', JSON.stringify(existingGoals));
    
    // Update UI
    updateGoalsDisplay();
    
    // Show success message
    showNotification('Health goal set successfully!', 'success');
    
    // Close modal
    const goalsModal = bootstrap.Modal.getInstance(document.getElementById('goalsModal'));
    goalsModal.hide();
    
    // Clear form
    document.getElementById('goalsForm').reset();
}

function updateGoalsDisplay() {
    const goals = JSON.parse(localStorage.getItem('healthGoals') || '[]');
    const goalsContainer = document.getElementById('goalsContainer');
    
    if (goals.length === 0) {
        goalsContainer.innerHTML = `
            <div class="col-12 text-center">
                <p class="text-muted">No goals set yet. Set your first health goal!</p>
            </div>
        `;
        return;
    }
    
    goalsContainer.innerHTML = goals.map(goal => {
        const progress = (goal.current / goal.target) * 100;
        const progressPercent = Math.min(progress, 100);
        
        return `
            <div class="col-md-4 mb-3">
                <div class="goal-card">
                    <div class="goal-icon">${getGoalIcon(goal.type)}</div>
                    <h6>${goal.description || goal.type}</h6>
                    <div class="progress mb-2">
                        <div class="progress-bar" style="width: ${progressPercent}%"></div>
                    </div>
                    <small>${goal.current} / ${goal.target} ${goal.unit}</small>
                </div>
            </div>
        `;
    }).join('');
}

function getGoalIcon(type) {
    const icons = {
        'steps': '🏃‍♂️',
        'water': '💧',
        'sleep': '😴',
        'exercise': '💪',
        'weight': '⚖️',
        'custom': '🎯'
    };
    return icons[type] || '🎯';
}

// Emergency Functions
function showEmergencyModal() {
    const emergencyModal = new bootstrap.Modal(document.getElementById('emergencyModal'));
    emergencyModal.show();
}

function callEmergency(number) {
    if (confirm(`Call ${number}?`)) {
        // Try to initiate actual phone call
        try {
            // For mobile devices, use tel: protocol
            if (/Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
                window.location.href = `tel:${number}`;
                showNotification(`Calling ${number}...`, 'info');
            } else {
                // For desktop, show instructions or use alternative methods
                showNotification(`Mobile device required to make calls. Number: ${number}`, 'info');
                
                // Copy number to clipboard
                if (navigator.clipboard) {
                    navigator.clipboard.writeText(number).then(() => {
                        showNotification(`Phone number ${number} copied to clipboard!`, 'success');
                    });
                }
            }
        } catch (error) {
            // Fallback: show the number and copy to clipboard
            showNotification(`Phone number: ${number}`, 'info');
            if (navigator.clipboard) {
                navigator.clipboard.writeText(number).then(() => {
                    showNotification(`Phone number copied to clipboard!`, 'success');
                });
            }
        }
    }
}

function editEmergencyContacts() {
    showNotification('Emergency contacts editing feature coming soon!', 'info');
}

function showMedicalInfoModal() {
    const medicalInfoModal = new bootstrap.Modal(document.getElementById('medicalInfoModal'));
    medicalInfoModal.show();
}

function editMedicalInfo() {
    showNotification('Medical information editing feature coming soon!', 'info');
}

// Initialize enhanced features
function initializeEnhancedFeatures() {
    updateHealthMetricsDisplay();
    updateMedicationDisplay();
    updateGoalsDisplay();
    
    // Set up medication reminders
    setupMedicationReminders();
    
    // Set up goal tracking
    setupGoalTracking();
    
    // Initialize advanced features
    initializeAdvancedFeatures();
    
    // Initialize dark mode
    initializeDarkMode();
}

// Dark Mode Functions
function initializeDarkMode() {
    // Check for saved theme preference or default to light mode
    const savedTheme = localStorage.getItem('theme') || 'light';
    setTheme(savedTheme);
}

function toggleDarkMode() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
}

function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    
    // Update dark mode icon
    const darkModeIcon = document.getElementById('darkModeIcon');
    if (darkModeIcon) {
        darkModeIcon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
    
    // Add transition effect
    document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
    
    // Show notification
    showNotification(`Switched to ${theme} mode`, 'success');
}

// Advanced Features
function initializeAdvancedFeatures() {
    // Start real-time clock
    startRealTimeClock();
    
    // Initialize health insights
    initializeHealthInsights();
    
    // Add interactive effects
    addInteractiveEffects();
    
    // Initialize particle effects
    initializeParticleEffects();
}

// Real-time Clock
function startRealTimeClock() {
    function updateClock() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-US', { 
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        const dateString = now.toLocaleDateString('en-US', { 
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        const timeElement = document.getElementById('currentTime');
        const dateElement = document.getElementById('currentDate');
        
        if (timeElement) timeElement.textContent = timeString;
        if (dateElement) dateElement.textContent = dateString;
    }
    
    updateClock();
    setInterval(updateClock, 1000);
}

// Health Insights
function initializeHealthInsights() {
    const insights = [
        {
            icon: '💡',
            title: 'Daily Tip',
            content: 'Stay hydrated! Aim for 8 glasses of water daily to maintain optimal health.'
        },
        {
            icon: '📊',
            title: 'Health Trend',
            content: 'Your health score has improved by 5% this week. Keep up the great work!'
        },
        {
            icon: '🎯',
            title: 'Recommendation',
            content: 'Consider adding 30 minutes of walking to your daily routine for better cardiovascular health.'
        },
        {
            icon: '💪',
            title: 'Exercise Tip',
            content: 'Regular exercise can reduce the risk of chronic diseases by up to 30%.'
        },
        {
            icon: '😴',
            title: 'Sleep Advice',
            content: 'Quality sleep of 7-9 hours helps with memory consolidation and immune function.'
        },
        {
            icon: '🥗',
            title: 'Nutrition',
            content: 'Include colorful fruits and vegetables in your diet for essential vitamins and antioxidants.'
        }
    ];
    
    // Store insights for random selection
    window.healthInsights = insights;
}

function generateHealthInsights() {
    const insightsContainer = document.getElementById('healthInsights');
    if (!insightsContainer) return;
    
    // Show loading state
    insightsContainer.innerHTML = `
        <div class="col-12 text-center">
            <div class="loading-spinner"></div>
            <p class="text-muted mt-2">Generating new insights...</p>
        </div>
    `;
    
    // Simulate API call delay
    setTimeout(() => {
        const insights = window.healthInsights || [];
        const selectedInsights = [];
        
        // Randomly select 3 insights
        while (selectedInsights.length < 3) {
            const randomInsight = insights[Math.floor(Math.random() * insights.length)];
            if (!selectedInsights.find(insight => insight.title === randomInsight.title)) {
                selectedInsights.push(randomInsight);
            }
        }
        
        // Update UI with new insights
        insightsContainer.innerHTML = selectedInsights.map(insight => `
            <div class="col-md-4 mb-3">
                <div class="insight-card">
                    <div class="insight-icon">${insight.icon}</div>
                    <h6>${insight.title}</h6>
                    <p class="text-muted">${insight.content}</p>
                </div>
            </div>
        `).join('');
        
        // Show success notification
        showNotification('Health insights refreshed successfully!', 'success');
    }, 1500);
}

// Interactive Effects
function addInteractiveEffects() {
    // Add click ripple effect to buttons
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('btn')) {
            createRippleEffect(e);
        }
    });
    
    // Add hover sound effects (visual feedback)
    document.addEventListener('mouseover', function(e) {
        if (e.target.classList.contains('metric-card') || 
            e.target.classList.contains('goal-card') || 
            e.target.classList.contains('emergency-card')) {
            e.target.style.transform = 'translateY(-5px) scale(1.02)';
        }
    });
    
    document.addEventListener('mouseout', function(e) {
        if (e.target.classList.contains('metric-card') || 
            e.target.classList.contains('goal-card') || 
            e.target.classList.contains('emergency-card')) {
            e.target.style.transform = 'translateY(0) scale(1)';
        }
    });
}

function createRippleEffect(e) {
    const button = e.target;
    const ripple = document.createElement('span');
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    
    ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        left: ${x}px;
        top: ${y}px;
        background: rgba(255, 255, 255, 0.6);
        border-radius: 50%;
        transform: scale(0);
        animation: ripple 0.6s linear;
        pointer-events: none;
    `;
    
    button.style.position = 'relative';
    button.style.overflow = 'hidden';
    button.appendChild(ripple);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// Particle Effects
function initializeParticleEffects() {
    // Add floating particles to the background
    createFloatingParticles();
}

function createFloatingParticles() {
    const particleContainer = document.createElement('div');
    particleContainer.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: -1;
        overflow: hidden;
    `;
    
    document.body.appendChild(particleContainer);
    
    // Create particles
    for (let i = 0; i < 20; i++) {
        createParticle(particleContainer);
    }
}

function createParticle(container) {
    const particle = document.createElement('div');
    particle.style.cssText = `
        position: absolute;
        width: 4px;
        height: 4px;
        background: rgba(102, 126, 234, 0.3);
        border-radius: 50%;
        animation: float ${Math.random() * 10 + 10}s linear infinite;
    `;
    
    particle.style.left = Math.random() * 100 + '%';
    particle.style.animationDelay = Math.random() * 10 + 's';
    
    container.appendChild(particle);
    
    // Remove and recreate particle after animation
    setTimeout(() => {
        particle.remove();
        createParticle(container);
    }, (Math.random() * 10 + 10) * 1000);
}

// Add CSS for ripple effect and particles
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    @keyframes float {
        0% {
            transform: translateY(100vh) rotate(0deg);
            opacity: 0;
        }
        10% {
            opacity: 1;
        }
        90% {
            opacity: 1;
        }
        100% {
            transform: translateY(-100px) rotate(360deg);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

function setupMedicationReminders() {
    const medications = JSON.parse(localStorage.getItem('medications') || '[]');
    
    medications.forEach(med => {
        const [hours, minutes] = med.time.split(':');
        const now = new Date();
        const reminderTime = new Date();
        reminderTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
        
        if (reminderTime > now) {
            const timeUntilReminder = reminderTime.getTime() - now.getTime();
            setTimeout(() => {
                showMedicationReminder(med);
            }, timeUntilReminder);
        }
    });
}

function showMedicationReminder(medication) {
    const reminder = document.createElement('div');
    reminder.className = 'alert alert-warning alert-dismissible fade show position-fixed';
    reminder.style.cssText = 'top: 20px; left: 20px; z-index: 9999; min-width: 350px;';
    reminder.innerHTML = `
        <div class="d-flex align-items-center">
            <i class="fas fa-pills me-3" style="font-size: 1.5rem;"></i>
            <div>
                <strong>Medication Reminder</strong><br>
                <small>Time to take ${medication.name} (${medication.dosage})</small>
            </div>
        </div>
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(reminder);
    
    // Auto-remove after 10 seconds
    setTimeout(() => {
        if (reminder.parentElement) {
            reminder.remove();
        }
    }, 10000);
}

function setupGoalTracking() {
    // Simulate goal progress updates
    setInterval(() => {
        const goals = JSON.parse(localStorage.getItem('healthGoals') || '[]');
        goals.forEach(goal => {
            // Simulate progress (in real app, this would come from actual tracking)
            if (goal.type === 'steps') {
                goal.current = Math.min(goal.current + Math.floor(Math.random() * 100), goal.target);
            } else if (goal.type === 'water') {
                goal.current = Math.min(goal.current + Math.floor(Math.random() * 2), goal.target);
            }
        });
        localStorage.setItem('healthGoals', JSON.stringify(goals));
        updateGoalsDisplay();
    }, 30000); // Update every 30 seconds
}

// Add keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + K to focus chat
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('chatInput').focus();
    }
    
    // Escape to hide symptom checker
    if (e.key === 'Escape') {
        hideSymptomChecker();
    }
});

// Add service worker for PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/static/sw.js')
            .then((registration) => {
                console.log('SW registered: ', registration);
            })
            .catch((registrationError) => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}
