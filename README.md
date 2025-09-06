# 🏥 Dr. HeAlify - AI Medical Assistant

A comprehensive AI-powered health assistant built with Flask, featuring multi-language support, symptom analysis, BMI calculator, and medical report processing.

## ✨ Features

- 🤖 **AI Health Chat** - Multi-language support (English, Spanish, French, German, Hindi, Arabic, Chinese, Japanese, Kannada)
- 📊 **BMI Calculator** - Calculate and track your Body Mass Index
- 🔍 **Symptom Analysis** - AI-powered symptom checker with body part and severity analysis
- 📄 **Medical Report Upload** - Upload and analyze PDF medical reports
- 👤 **User Authentication** - Secure user registration and login
- 📈 **Health Metrics Tracking** - Track your health data over time
- 📱 **PWA Support** - Progressive Web App with offline capabilities
- 🎨 **Responsive Design** - Beautiful, modern UI that works on all devices

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Groq API Key (free at https://console.groq.com/)

### Local Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/dr-healify.git
   cd dr-healify
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Set up environment variables:**
   ```bash
   # Copy the template
   cp env.template .env
   
   # Edit .env with your actual values
   SECRET_KEY=your-secret-key-here
   GROQ_API_KEY=your-groq-api-key-here
   FLASK_ENV=development
   ```

4. **Run the application:**
   ```bash
   python app.py
   ```

5. **Open your browser:**
   Navigate to `http://localhost:5000`

## 🌐 Deployment

### Option 1: Render.com (Recommended - 100% FREE)

1. **Push to GitHub:**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Deploy on Render:**
   - Go to https://render.com/
   - Sign up with GitHub
   - Click "New +" → "Web Service"
   - Connect your repository
   - Set environment variables:
     - `SECRET_KEY`: Your secret key
     - `GROQ_API_KEY`: Your Groq API key
     - `FLASK_ENV`: production
   - Click "Create Web Service"

### Option 2: Railway.app (FREE)

```bash
npm install -g @railway/cli
railway login
railway init
railway up
railway variables set SECRET_KEY=your-secret-key
railway variables set GROQ_API_KEY=your-groq-key
```

### Option 3: Heroku (FREE with limitations)

```bash
heroku create your-app-name
git push heroku main
heroku config:set SECRET_KEY=your-secret-key
heroku config:set GROQ_API_KEY=your-groq-key
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `SECRET_KEY` | Flask secret key for sessions | Yes |
| `GROQ_API_KEY` | Groq API key for AI responses | Yes |
| `FLASK_ENV` | Environment (development/production) | Yes |
| `FIREBASE_PROJECT_ID` | Firebase project ID (optional) | No |
| `FIREBASE_PRIVATE_KEY` | Firebase private key (optional) | No |
| `FIREBASE_CLIENT_EMAIL` | Firebase client email (optional) | No |

### Firebase Setup (Optional)

If you want to use Firebase for data persistence:

1. **Get Firebase credentials:**
   - Go to Firebase Console
   - Project Settings → Service Accounts
   - Generate new private key
   - Download the JSON file

2. **Convert to environment variables:**
   ```bash
   FIREBASE_PROJECT_ID=your-project-id
   FIREBASE_PRIVATE_KEY_ID=your-private-key-id
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_KEY_HERE\n-----END PRIVATE KEY-----\n"
   FIREBASE_CLIENT_EMAIL=your-service-account@project.iam.gserviceaccount.com
   FIREBASE_CLIENT_ID=your-client-id
   ```

3. **Uncomment Firebase code in app.py**

## 📁 Project Structure

```
dr-healify/
├── app.py                          # Main Flask application
├── requirements.txt                # Python dependencies
├── render.yaml                     # Render.com configuration
├── Procfile                        # Heroku configuration
├── start.sh                        # Startup script
├── .gitignore                      # Git ignore rules
├── env.template                    # Environment variables template
├── firebase-service-account.json.template  # Firebase template
├── templates/                      # HTML templates
│   ├── landing.html
│   ├── login.html
│   ├── signup.html
│   └── dashboard.html
├── static/                         # Static files
│   ├── style.css
│   ├── dashboard.js
│   ├── manifest.json
│   └── images/
└── README.md                       # This file
```

## 🛡️ Security

- ✅ No sensitive data in repository
- ✅ All secrets in environment variables
- ✅ Secure Firebase configuration
- ✅ Input validation and sanitization
- ✅ CSRF protection

## 🔍 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Landing page |
| `/login` | GET | Login page |
| `/signup` | GET | Signup page |
| `/dashboard` | GET | User dashboard |
| `/api/register` | POST | User registration |
| `/api/login` | POST | User login |
| `/api/chat` | POST | AI chat endpoint |
| `/api/bmi` | POST | BMI calculation |
| `/api/symptoms` | POST | Symptom analysis |
| `/api/upload` | POST | Medical report upload |
| `/api/chat-history` | GET | Get chat history |
| `/api/health-metrics` | GET | Get health metrics |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## ⚠️ Disclaimer

This application is for informational purposes only and should not replace professional medical advice. Always consult with healthcare professionals for medical concerns.

## 🆘 Support

If you encounter any issues:

1. Check the [Deployment Guide](DEPLOYMENT_GUIDE.md)
2. Check the [Security Setup](SECURITY_SETUP.md)
3. Open an issue on GitHub
4. Check the logs in your hosting platform

## 🎯 Live Demo

Once deployed, your app will be available at:
- Render: `https://your-app-name.onrender.com`
- Railway: `https://your-app-name.railway.app`
- Heroku: `https://your-app-name.herokuapp.com`

---

**Made with ❤️ for better healthcare accessibility**
