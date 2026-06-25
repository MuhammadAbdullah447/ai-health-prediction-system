import re

class HealthChatbot:
    def __init__(self):
        self.rules = [
            (r'(hi|hello|hey|greetings)', "Hello! I am your AI Health Assistant. How can I help you today?"),
            (r'(fever|high temperature|burning body)', "Fever is often a sign that your body is fighting an infection. Rest, stay hydrated, and consider paracetamol if needed. If it lasts more than 3 days, see a doctor."),
            (r'(cough|cold|sore throat)', "For cough and cold, warm fluids, honey, and steam inhalation can help. If you have difficulty breathing, please seek immediate medical attention."),
            (r'(headache|migraine)', "Headaches can be caused by stress, dehydration, or eye strain. Try resting in a dark room and drinking water. If it's severe or sudden, consult a professional."),
            (r'(stomach pain|nausea|vomiting|diarrhea)', "Gastrointestinal issues often require hydration. Follow the BRAT diet (Bananas, Rice, Applesauce, Toast). If you see blood or have severe pain, see a doctor."),
            (r'(diabetes|blood sugar)', "Managing diabetes involves monitoring blood sugar, a healthy diet, and regular exercise. Always follow your doctor's prescribed medication plan."),
            (r'(hypertension|blood pressure)', "High blood pressure often has no symptoms. Reduce salt intake, exercise regularly, and manage stress. Consult a doctor for a proper management plan."),
            (r'(allergy|skin rash|itching)', "Allergies can be triggered by many things. Antihistamines may help. If you experience swelling of the face or throat, go to the emergency room immediately."),
            (r'(covid|coronavirus)', "COVID-19 symptoms include fever, cough, and loss of taste/smell. Follow local health guidelines, isolate if necessary, and monitor oxygen levels."),
            (r'(malaria|dengue|typhoid)', "These are serious infections. If you have high fever with chills, body ache, or weakness, please get a blood test and consult a doctor immediately."),
            (r'(mental health|anxiety|depression|stress)', "Mental health is just as important as physical health. If you're feeling overwhelmed, please talk to a professional or a trusted person. You're not alone."),
            (r'(asthma|breathing problem|shortness of breath)', "Shortness of breath can be serious. If you have an inhaler, use it. If symptoms persist, seek emergency care."),
            (r'(vaccination|vaccine)', "Vaccines are essential for preventing serious diseases. Ensure you and your family are up to date with the recommended schedule."),
            (r'(nutrition|diet|exercise|healthy)', "A balanced diet rich in fruits, vegetables, and lean proteins, combined with 30 minutes of daily exercise, significantly improves long-term health."),
            (r'(emergency|serious|severe)', "If you are experiencing a medical emergency, please call your local emergency number (e.g., 911 or 102) immediately."),
            (r'(thank you|thanks)', "You're welcome! Stay healthy and take care."),
            (r'(who are you|your name)', "I am the AI Health Prediction Chatbot, here to provide general health information and support.")
        ]
        self.fallback = "I'm sorry, I don't have specific information on that. It's always best to consult a medical professional for personalized advice."

    def get_response(self, user_input):
        user_input = user_input.lower()
        for pattern, response in self.rules:
            if re.search(pattern, user_input):
                return response
        return self.fallback

chatbot = HealthChatbot()
