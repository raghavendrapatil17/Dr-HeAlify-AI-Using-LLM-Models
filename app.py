import os
import json
from flask import Flask, render_template, request, jsonify, redirect, url_for, flash, session
from werkzeug.utils import secure_filename
import firebase_admin
from firebase_admin import credentials, firestore, auth
from datetime import datetime
import uuid
from dotenv import load_dotenv
from groq import Groq
from langchain_groq import ChatGroq
from langchain.schema import HumanMessage
import PyPDF2
from docx import Document
import io

# Load environment variables
load_dotenv()

# Get the directory where this script is located
basedir = os.path.abspath(os.path.dirname(__file__))

# Try multiple template folder locations
template_folders = [
    os.path.join(basedir, 'templates'),
    'templates',
    './templates',
    os.path.join(os.getcwd(), 'templates')
]

static_folders = [
    os.path.join(basedir, 'static'),
    'static',
    './static',
    os.path.join(os.getcwd(), 'static')
]

# Find the correct template folder
template_folder = None
for folder in template_folders:
    if os.path.exists(folder):
        template_folder = folder
        break

# Find the correct static folder
static_folder = None
for folder in static_folders:
    if os.path.exists(folder):
        static_folder = folder
        break

# Use found folders or defaults
if template_folder is None:
    template_folder = 'templates'
if static_folder is None:
    static_folder = 'static'

app = Flask(__name__, 
           template_folder=template_folder,
           static_folder=static_folder)
app.secret_key = os.getenv("SECRET_KEY", "your-secret-key-here")

# Debug information
print(f"🔍 Debug Info:")
print(f"📁 Base directory: {basedir}")
print(f"📁 Current working directory: {os.getcwd()}")
print(f"📁 Template folder: {template_folder}")
print(f"📁 Static folder: {static_folder}")
print(f"📁 Templates exist: {os.path.exists(template_folder)}")
print(f"📁 Static exist: {os.path.exists(static_folder)}")

if os.path.exists(template_folder):
    print(f"📄 Template files: {os.listdir(template_folder)}")
else:
    print("❌ Templates directory not found!")
    print(f"📁 All files in current directory: {os.listdir('.')}")
    print(f"📁 All files in base directory: {os.listdir(basedir)}")

# Initialize Firebase Admin SDK (using environment variables for security)
# Uncomment and configure if you want to use Firebase
# if not firebase_admin._apps and os.getenv("FIREBASE_PROJECT_ID"):
#     firebase_config = {
#         "type": "service_account",
#         "project_id": os.getenv("FIREBASE_PROJECT_ID"),
#         "private_key_id": os.getenv("FIREBASE_PRIVATE_KEY_ID"),
#         "private_key": os.getenv("FIREBASE_PRIVATE_KEY", "").replace("\\n", "\n"),
#         "client_email": os.getenv("FIREBASE_CLIENT_EMAIL"),
#         "client_id": os.getenv("FIREBASE_CLIENT_ID"),
#         "auth_uri": "https://accounts.google.com/o/oauth2/auth",
#         "token_uri": "https://oauth2.googleapis.com/token",
#         "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs"
#     }
#     cred = credentials.Certificate(firebase_config)
#     firebase_admin.initialize_app(cred)
#     db = firestore.client()

# Temporary in-memory storage for debugging
users_db = {}
chats_db = []
health_metrics_db = []

# Initialize Groq client
groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))
llm = ChatGroq(groq_api_key=os.getenv("GROQ_API_KEY"), model_name="llama-3.1-8b-instant")

# Health metrics storage (in production, use database)
health_metrics = {}

def save_chat_to_firestore(user_id, user_message, bot_response):
    """Save chat message to in-memory storage (for debugging)"""
    try:
        chat_data = {
            'user_id': user_id,
            'user_message': user_message,
            'bot_response': bot_response,
            'timestamp': datetime.now(),
            'chat_id': str(uuid.uuid4())
        }
        chats_db.append(chat_data)
        print(f"Chat saved: {chat_data}")
        return True
    except Exception as e:
        print(f"Error saving chat: {e}")
        return False

def save_user_to_firestore(user_data):
    """Save user registration data to in-memory storage (for debugging)"""
    try:
        user_data['created_at'] = datetime.now()
        user_data['last_login'] = datetime.now()
        users_db[user_data['email']] = user_data
        print(f"User saved: {user_data}")
        return True
    except Exception as e:
        print(f"Error saving user: {e}")
        return False

def save_health_metrics_to_firestore(user_id, metrics):
    """Save health metrics to in-memory storage (for debugging)"""
    try:
        metrics_data = {
            'user_id': user_id,
            'metrics': metrics,
            'timestamp': datetime.now(),
            'metric_id': str(uuid.uuid4())
        }
        health_metrics_db.append(metrics_data)
        print(f"Health metrics saved: {metrics_data}")
        return True
    except Exception as e:
        print(f"Error saving health metrics: {e}")
        return False

@app.route("/")
def landing():
    try:
        return render_template("landing.html")
    except Exception as e:
        print(f"❌ Template error: {e}")
        # Try to read the template file directly
        template_content = None
        for template_path in template_folders:
            landing_file = os.path.join(template_path, "landing.html")
            if os.path.exists(landing_file):
                try:
                    with open(landing_file, 'r', encoding='utf-8') as f:
                        template_content = f.read()
                    print(f"✅ Found template at: {landing_file}")
                    break
                except Exception as read_error:
                    print(f"❌ Error reading template: {read_error}")
        
        if template_content:
            return template_content
        else:
            return f"""
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Dr. HeAlify - AI Medical Assistant</title>
                <style>
                    body {{ font-family: Arial, sans-serif; margin: 0; padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; }}
                    .container {{ max-width: 800px; margin: 0 auto; text-align: center; }}
                    h1 {{ font-size: 3em; margin-bottom: 20px; }}
                    p {{ font-size: 1.2em; margin-bottom: 15px; }}
                    .debug {{ background: rgba(0,0,0,0.3); padding: 20px; border-radius: 10px; margin-top: 30px; text-align: left; }}
                    .btn {{ background: #4CAF50; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px; }}
                </style>
            </head>
            <body>
                <div class="container">
                    <h1>🏥 Dr. HeAlify</h1>
                    <p>AI Medical Assistant</p>
                    <p>Your health companion powered by artificial intelligence</p>
                    <a href="/login" class="btn">Login</a>
                    <a href="/signup" class="btn">Sign Up</a>
                    
                    <div class="debug">
                        <h3>Debug Information:</h3>
                        <p><strong>Template error:</strong> {e}</p>
                        <p><strong>Base directory:</strong> {basedir}</p>
                        <p><strong>Current working directory:</strong> {os.getcwd()}</p>
                        <p><strong>Template folder:</strong> {template_folder}</p>
                        <p><strong>Templates exist:</strong> {os.path.exists(template_folder)}</p>
                        <p><strong>Files in current directory:</strong> {os.listdir('.')}</p>
                        <p><strong>Files in base directory:</strong> {os.listdir(basedir)}</p>
                    </div>
                </div>
            </body>
            </html>
            """

@app.route("/login")
def login():
    return render_template("login.html")

@app.route("/signup")
def signup():
    return render_template("signup.html")

@app.route("/dashboard")
def dashboard():
    if 'user_id' not in session:
        return redirect(url_for('login'))
    return render_template("dashboard.html")

@app.route("/api/register", methods=["POST"])
def register():
    try:
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')
        name = data.get('name')
        
        # Check if user already exists
        if email in users_db:
            return jsonify({
                "success": False,
                "message": "User with this email already exists."
            }), 400
        
        # Create user in memory (for debugging)
        user_id = str(uuid.uuid4())
        user_data = {
            'email': email,
            'name': name,
            'uid': user_id,
            'password': password  # In production, hash this password
        }
        save_user_to_firestore(user_data)
        
        # Set session
        session['user_id'] = user_id
        session['user_name'] = name
        
        return jsonify({
            "success": True,
            "message": "Registration successful! Welcome to Dr. HeAlify."
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "message": f"Registration failed: {str(e)}"
        }), 400

@app.route("/api/login", methods=["POST"])
def login_api():
    try:
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')
        
        # Verify user credentials using in-memory storage
        if email and password:
            # Get user from in-memory storage
            if email in users_db:
                user_data = users_db[email]
                
                # Simple password check (in production, use proper hashing)
                if user_data.get('password') == password:
                    # Set session
                    session['user_id'] = user_data.get('uid')
                    session['user_name'] = user_data.get('name', 'User')
                    
                    return jsonify({
                        "success": True,
                        "message": "Login successful! Welcome back."
                    })
                else:
                    return jsonify({
                        "success": False,
                        "message": "Invalid email or password."
                    }), 400
            else:
                return jsonify({
                    "success": False,
                    "message": "Invalid email or password."
                }), 400
        else:
            return jsonify({
                "success": False,
                "message": "Please provide email and password."
            }), 400
            
    except Exception as e:
        return jsonify({
            "success": False,
            "message": f"Login failed: {str(e)}"
        }), 400

@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for('landing'))

@app.route("/api/chat", methods=["POST"])
def chat():
    if 'user_id' not in session:
        return jsonify({"error": "Authentication required"}), 401
    
    try:
        data = request.get_json()
        user_message = data.get('message', '')
        language = data.get('language', 'en')
        
        if not user_message:
            return jsonify({"error": "Message is required"}), 400
        
        # Language-specific health context
        language_contexts = {
            'en': {
                'role': "You are Dr. HeAlify, an advanced AI health assistant. Provide helpful, accurate, and empathetic health guidance.",
                'reminder': "Always remind users that you are an AI assistant and they should consult healthcare professionals for serious concerns.",
                'structure': "Provide a comprehensive, helpful response that includes:\n1. Direct answer to their question\n2. General health tips if relevant\n3. When to seek professional medical help\n4. Preventive measures if applicable"
            },
            'es': {
                'role': "Eres Dr. HeAlify, un asistente médico de IA avanzado. Proporciona orientación médica útil, precisa y empática.",
                'reminder': "Siempre recuerda a los usuarios que eres un asistente de IA y deben consultar a profesionales de la salud para problemas graves.",
                'structure': "Proporciona una respuesta completa y útil que incluya:\n1. Respuesta directa a su pregunta\n2. Consejos de salud general si son relevantes\n3. Cuándo buscar ayuda médica profesional\n4. Medidas preventivas si son aplicables"
            },
            'fr': {
                'role': "Vous êtes Dr. HeAlify, un assistant médical IA avancé. Fournissez des conseils de santé utiles, précis et empathiques.",
                'reminder': "Rappelez toujours aux utilisateurs que vous êtes un assistant IA et qu'ils doivent consulter des professionnels de santé pour des problèmes graves.",
                'structure': "Fournissez une réponse complète et utile qui inclut:\n1. Réponse directe à leur question\n2. Conseils de santé généraux si pertinents\n3. Quand consulter un professionnel de santé\n4. Mesures préventives si applicables"
            },
            'de': {
                'role': "Sie sind Dr. HeAlify, ein fortschrittlicher KI-Gesundheitsassistent. Bieten Sie hilfreiche, genaue und einfühlsame Gesundheitsberatung.",
                'reminder': "Erinnern Sie Benutzer immer daran, dass Sie ein KI-Assistent sind und sie für ernste Anliegen medizinisches Fachpersonal konsultieren sollten.",
                'structure': "Bieten Sie eine umfassende, hilfreiche Antwort, die Folgendes umfasst:\n1. Direkte Antwort auf ihre Frage\n2. Allgemeine Gesundheitstipps, falls relevant\n3. Wann Sie professionelle medizinische Hilfe suchen sollten\n4. Präventive Maßnahmen, falls anwendbar"
            },
            'hi': {
                'role': "आप Dr. HeAlify हैं, एक उन्नत AI स्वास्थ्य सहायक। सहायक, सटीक और सहानुभूतिपूर्ण स्वास्थ्य मार्गदर्शन प्रदान करें।",
                'reminder': "हमेशा उपयोगकर्ताओं को याद दिलाएं कि आप एक AI सहायक हैं और गंभीर चिंताओं के लिए उन्हें स्वास्थ्य पेशेवरों से परामर्श लेना चाहिए।",
                'structure': "एक व्यापक, सहायक प्रतिक्रिया प्रदान करें जिसमें शामिल हो:\n1. उनके प्रश्न का सीधा उत्तर\n2. यदि प्रासंगिक हो तो सामान्य स्वास्थ्य युक्तियां\n3. पेशेवर चिकित्सा सहायता कब लेनी चाहिए\n4. यदि लागू हो तो निवारक उपाय"
            },
            'ar': {
                'role': "أنت د. HeAlify، مساعد صحي ذكي متقدم. قدم إرشادات صحية مفيدة ودقيقة ومتعاطفة.",
                'reminder': "تذكر دائمًا للمستخدمين أنك مساعد ذكي وأن عليهم استشارة المتخصصين في الرعاية الصحية للمشاكل الخطيرة.",
                'structure': "قدم استجابة شاملة ومفيدة تتضمن:\n1. إجابة مباشرة لسؤالهم\n2. نصائح صحية عامة إذا كانت ذات صلة\n3. متى تطلب المساعدة الطبية المهنية\n4. التدابير الوقائية إذا كانت قابلة للتطبيق"
            },
            'zh': {
                'role': "您是 Dr. HeAlify，一位先进的AI健康助手。提供有用、准确和富有同理心的健康指导。",
                'reminder': "始终提醒用户您是AI助手，对于严重问题应咨询医疗专业人员。",
                'structure': "提供全面、有用的回答，包括：\n1. 直接回答他们的问题\n2. 如果相关，提供一般健康提示\n3. 何时寻求专业医疗帮助\n4. 如果适用，提供预防措施"
            },
            'ja': {
                'role': "あなたはDr. HeAlify、高度なAI健康アシスタントです。有用で正確で共感的な健康指導を提供してください。",
                'reminder': "常にユーザーに、あなたがAIアシスタントであり、深刻な問題については医療専門家に相談すべきであることを思い出させてください。",
                'structure': "以下を含む包括的で有用な回答を提供してください：\n1. 彼らの質問への直接的な回答\n2. 関連する場合の一般的な健康のヒント\n3. 専門的な医療の助けを求めるべき時\n4. 適用可能な場合の予防措置"
            },
            'kn': {
                'role': "ನೀವು Dr. HeAlify, ಒಂದು ಆಧುನಿಕ AI ಆರೋಗ್ಯ ಸಹಾಯಕರು. ಸಹಾಯಕ, ನಿಖರ ಮತ್ತು ಸಹಾನುಭೂತಿಯ ಆರೋಗ್ಯ ಮಾರ್ಗದರ್ಶನವನ್ನು ನೀಡಿ.",
                'reminder': "ನೀವು AI ಸಹಾಯಕರೆಂದು ಬಳಕೆದಾರರಿಗೆ ಸದಾ ನೆನಪಿಸಿ, ಗಂಭೀರ ಸಮಸ್ಯೆಗಳಿಗಾಗಿ ಅವರು ಆರೋಗ್ಯ ವೃತ್ತಿಪರರನ್ನು ಸಂಪರ್ಕಿಸಬೇಕು.",
                'structure': "ಸಮಗ್ರ ಮತ್ತು ಸಹಾಯಕ ಉತ್ತರವನ್ನು ನೀಡಿ, ಇದರಲ್ಲಿ ಒಳಗೊಂಡಿದೆ:\n1. ಅವರ ಪ್ರಶ್ನೆಗೆ ನೇರ ಉತ್ತರ\n2. ಸಂಬಂಧಿತ ಇದ್ದಲ್ಲಿ ಸಾಮಾನ್ಯ ಆರೋಗ್ಯ ಸಲಹೆಗಳು\n3. ವೃತ್ತಿಪರ ವೈದ್ಯಕೀಯ ಸಹಾಯವನ್ನು ಯಾವಾಗ ಹುಡುಕಬೇಕು\n4. ಅನ್ವಯಿಸಿದರೆ ತಡೆಗಟ್ಟಿ ಕ್ರಮಗಳು"
            }
        }
        
        context = language_contexts.get(language, language_contexts['en'])
        
        # Enhanced AI response with health context and language
        health_context = f"""
        {context['role']}
        {context['reminder']}
        
        User message: {user_message}
        
        {context['structure']}
        
        IMPORTANT: Reply strictly in the user's selected language (language code: {language}).
        Use clear headings and short paragraphs. Avoid using asterisks; prefer plain sentences.
        Keep tone empathetic and professional.
        """
        
        messages = [HumanMessage(content=health_context)]
        response = llm.invoke(messages)
        bot_response = response.content
        
        # Save chat to Firestore
        save_chat_to_firestore(session['user_id'], user_message, bot_response)
        
        return jsonify({
            "response": bot_response,
            "timestamp": datetime.now().isoformat(),
            "language": language
        })
        
    except Exception as e:
        return jsonify({
            "error": f"Chat error: {str(e)}"
        }), 500

@app.route("/api/bmi", methods=["POST"])
def bmi():
    if 'user_id' not in session:
        return jsonify({"error": "Authentication required"}), 401
    
    try:
        data = request.get_json()
        weight = float(data.get('weight', 0))
        height = float(data.get('height', 0))
        
        if weight <= 0 or height <= 0:
            return jsonify({"error": "Invalid weight or height"}), 400
        
        # Calculate BMI
        height_in_meters = height / 100
        bmi = weight / (height_in_meters * height_in_meters)
        
        # Determine category
        if bmi < 18.5:
            category = "Underweight"
            advice = "Consider consulting a nutritionist for healthy weight gain strategies."
        elif bmi < 25:
            category = "Normal weight"
            advice = "Great! Maintain a balanced diet and regular exercise routine."
        elif bmi < 30:
            category = "Overweight"
            advice = "Focus on a healthy diet and increased physical activity. Consider consulting a healthcare provider."
        else:
            category = "Obese"
            advice = "Please consult a healthcare provider for personalized weight management guidance."
        
        # Save BMI to health metrics
        metrics = {
            'bmi': round(bmi, 1),
            'category': category,
            'weight': weight,
            'height': height
        }
        save_health_metrics_to_firestore(session['user_id'], metrics)
        
        result = f"""
        <div class="alert alert-info">
            <h5><i class="fas fa-calculator me-2"></i>BMI Calculation Result</h5>
            <p><strong>Your BMI:</strong> {bmi:.1f}</p>
            <p><strong>Category:</strong> {category}</p>
            <p><strong>Advice:</strong> {advice}</p>
            <small class="text-muted">This is a general indicator and should not replace professional medical advice.</small>
        </div>
        """
        
        return jsonify({"result": result})
        
    except Exception as e:
        return jsonify({
            "error": f"BMI calculation error: {str(e)}"
        }), 500

@app.route("/api/symptoms", methods=["POST"])
def symptoms():
    if 'user_id' not in session:
        return jsonify({"error": "Authentication required"}), 401
    
    try:
        data = request.get_json()
        
        # Handle both old and new symptom formats
        if 'symptoms' in data:
            # Old format
            symptoms_text = data.get('symptoms', '')
            body_part = "general"
            severity = "moderate"
        else:
            # New format with body part and severity
            symptoms_text = data.get('description', '')
            body_part = data.get('bodyPart', 'general')
            severity = data.get('severity', 'moderate')
        
        if not symptoms_text:
            return jsonify({"error": "Symptoms description is required"}), 400
        
        # Enhanced symptom analysis with body part context
        symptom_context = f"""
        You are Dr. HeAlify, analyzing symptoms for a patient.
        
        Body Part: {body_part}
        Severity: {severity}
        Symptoms: {symptoms_text}
        
        Provide a comprehensive analysis including:
        1. Possible causes based on the symptoms and body part
        2. Recommended next steps
        3. When to seek immediate medical attention
        4. General advice for symptom management
        5. Preventive measures
        
        Always emphasize that this is AI analysis and professional medical consultation is recommended for accurate diagnosis.
        """
        
        messages = [HumanMessage(content=symptom_context)]
        response = llm.invoke(messages)
        analysis = response.content
        
        # Save symptom analysis to health metrics
        metrics = {
            'symptoms': symptoms_text,
            'body_part': body_part,
            'severity': severity,
            'analysis': analysis
        }
        save_health_metrics_to_firestore(session['user_id'], metrics)
        
        result = f"""
        <div class="alert alert-warning">
            <h5><i class="fas fa-stethoscope me-2"></i>Symptom Analysis</h5>
            <p><strong>Body Part:</strong> {body_part.title()}</p>
            <p><strong>Severity:</strong> {severity.title()}</p>
            <div class="mt-3">
            {analysis.replace(chr(10), '<br>')}
          </div>
        </div>
        """
        
        return jsonify({"result": result})
        
    except Exception as e:
        return jsonify({
            "error": f"Symptom analysis error: {str(e)}"
        }), 500

@app.route("/api/upload", methods=["POST"])
def upload():
    if 'user_id' not in session:
        return jsonify({"error": "Authentication required"}), 401
    
    try:
        if 'file' not in request.files:
            return jsonify({"error": "No file provided"}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({"error": "No file selected"}), 400
        
        if not file.filename.lower().endswith('.pdf'):
            return jsonify({"error": "Only PDF files are supported"}), 400
        
        # Read PDF content
        pdf_reader = PyPDF2.PdfReader(file)
        text_content = ""
        for page in pdf_reader.pages:
            try:
                text_content += page.extract_text() or ""
            except Exception:
                pass
        
        # Analyze the medical report
        analysis_context = f"""
        You are Dr. HeAlify, analyzing a medical report.
        
        Report Content:
        {text_content[:2000]}
        
        Provide a comprehensive analysis including:
        1. Key findings and observations
        2. Important values and their significance
        3. Recommendations based on the report
        4. Follow-up actions if needed
        5. General health advice
        
        Format the response in a clear, structured manner.
        """
        
        messages = [HumanMessage(content=analysis_context)]
        response = llm.invoke(messages)
        analysis = response.content
        
        # Save report analysis to health metrics
        metrics = {
            'report_type': 'medical_report',
            'filename': file.filename,
            'analysis': analysis
        }
        save_health_metrics_to_firestore(session['user_id'], metrics)
        
        # Generate downloadable DOCX report
        reports_dir = os.path.join(app.root_path, 'static', 'reports')
        os.makedirs(reports_dir, exist_ok=True)
        report_filename = f"medical_report_summary_{uuid.uuid4().hex}.docx"
        report_path = os.path.join(reports_dir, report_filename)
        
        try:
            doc = Document()
            doc.add_heading('Medical Report Analysis', level=1)
            doc.add_paragraph(f"File: {file.filename}")
            doc.add_paragraph(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M')}")
            doc.add_paragraph('')
            doc.add_heading('Summary', level=2)
            for line in analysis.split('\n'):
                if line.strip():
                    doc.add_paragraph(line.strip())
            doc.save(report_path)
            download_url = url_for('static', filename=f'reports/{report_filename}')
        except Exception as e:
            print(f"Error creating DOCX: {e}")
            download_url = ''
        
        result = f"""
        <div class=\"alert alert-success\">
            <h5><i class=\"fas fa-file-medical me-2\"></i>Medical Report Analysis</h5>
            <p><strong>File:</strong> {file.filename}</p>
            <div class=\"mt-3\">{analysis.replace(chr(10), '<br>')}</div>
            <div class=\"mt-3\">
                <a href=\"{download_url}\" class=\"btn btn-outline-primary btn-sm\" download>
                    <i class=\"fas fa-download me-2\"></i>Download Analysis (.docx)
                </a>
            </div>
            <small class=\"text-muted\">This analysis is for informational purposes only. Please consult your healthcare provider for professional interpretation.</small>
        </div>
        """
        
        return jsonify({"result": result, "download_url": download_url})
        
    except Exception as e:
        return jsonify({
            "error": f"File upload error: {str(e)}"
        }), 500

@app.route("/api/chat-history")
def chat_history():
    if 'user_id' not in session:
        return jsonify({"error": "Authentication required"}), 401
    
    try:
        # Get chat history from in-memory storage
        user_chats = [chat for chat in chats_db if chat.get('user_id') == session['user_id']]
        user_chats.sort(key=lambda x: x.get('timestamp', datetime.min), reverse=True)
        user_chats = user_chats[:20]  # Limit to 20 most recent
        
        chats = []
        for chat_data in user_chats:
            chats.append({
                'user_message': chat_data.get('user_message', ''),
                'bot_response': chat_data.get('bot_response', ''),
                'timestamp': chat_data.get('timestamp', '').isoformat() if chat_data.get('timestamp') else ''
            })
        
        return jsonify({"chats": chats})
        
    except Exception as e:
        return jsonify({
            "error": f"Error loading chat history: {str(e)}"
        }), 500

@app.route("/api/health-metrics")
def get_health_metrics():
    if 'user_id' not in session:
        return jsonify({"error": "Authentication required"}), 401
    
    try:
        # Get health metrics from in-memory storage
        user_metrics = [metric for metric in health_metrics_db if metric.get('user_id') == session['user_id']]
        user_metrics.sort(key=lambda x: x.get('timestamp', datetime.min), reverse=True)
        user_metrics = user_metrics[:10]  # Limit to 10 most recent
        
        metrics = []
        for metric_data in user_metrics:
            metrics.append({
                'metrics': metric_data.get('metrics', {}),
                'timestamp': metric_data.get('timestamp', '').isoformat() if metric_data.get('timestamp') else ''
            })
        
        return jsonify({"metrics": metrics})
        
    except Exception as e:
        return jsonify({
            "error": f"Error loading health metrics: {str(e)}"
        }), 500

@app.route("/api/sync", methods=["POST"])
def sync_data():
    """PWA background sync endpoint"""
    if 'user_id' not in session:
        return jsonify({"error": "Authentication required"}), 401
    
    try:
        data = request.get_json()
        timestamp = data.get('timestamp', datetime.now().isoformat())
        
        # Sync any pending data
        # This is where you would sync offline data, pending uploads, etc.
        
        return jsonify({
            "success": True,
            "message": "Data synced successfully",
            "timestamp": timestamp
        })
        
    except Exception as e:
        return jsonify({
            "error": f"Sync error: {str(e)}"
        }), 500

if __name__ == "__main__":
    app.run(debug=False, host='0.0.0.0', port=int(os.environ.get('PORT', 5000)))
