import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Translation resources
const resources = {
  en: {
    translation: {
      // Navigation
      home: 'Home',
      upload: 'Upload Certificate',
      history: 'Verification History',
      
      // Common
      submit: 'Submit',
      cancel: 'Cancel',
      back: 'Back',
      next: 'Next',
      loading: 'Loading...',
      error: 'Error',
      success: 'Success',
      
      // Home page
      appTitle: 'Authenticity Validator for Academia',
      appDescription: 'Verify academic certificates quickly and securely',
      startVerification: 'Start Verification',
      
      // Upload page
      uploadCertificate: 'Upload Certificate',
      uploadDescription: 'Upload a PDF or image of your certificate',
      orText: 'OR',
      manualEntry: 'Enter Details Manually',
      scanQR: 'Scan QR Code',
      certificateId: 'Certificate ID',
      studentName: 'Student Name',
      rollNumber: 'Roll Number',
      
      // Verification results
      authentic: 'Authentic',
      invalid: 'Invalid',
      unverifiable: 'Unverifiable',
      verificationResult: 'Verification Result',
      
      // History
      verificationHistory: 'Verification History',
      noHistory: 'No verification history found',
      date: 'Date',
      result: 'Result',
      
      // Offline
      offlineMode: 'Offline Mode',
      offlineMessage: 'You are currently offline. Verification will be queued and processed when connection is restored.',
      queuedVerifications: 'Queued Verifications',
    }
  },
  hi: {
    translation: {
      // Navigation
      home: 'होम',
      upload: 'प्रमाणपत्र अपलोड करें',
      history: 'सत्यापन इतिहास',
      
      // Common
      submit: 'जमा करें',
      cancel: 'रद्द करें',
      back: 'वापस',
      next: 'आगे',
      loading: 'लोड हो रहा है...',
      error: 'त्रुटि',
      success: 'सफलता',
      
      // Home page
      appTitle: 'शैक्षणिक प्रामाणिकता सत्यापनकर्ता',
      appDescription: 'शैक्षणिक प्रमाणपत्रों को शीघ्र और सुरक्षित रूप से सत्यापित करें',
      startVerification: 'सत्यापन प्रारंभ करें',
      
      // Upload page
      uploadCertificate: 'प्रमाणपत्र अपलोड करें',
      uploadDescription: 'अपने प्रमाणपत्र का PDF या चित्र अपलोड करें',
      orText: 'या',
      manualEntry: 'विवरण मैन्युअल रूप से दर्ज करें',
      scanQR: 'QR कोड स्कैन करें',
      certificateId: 'प्रमाणपत्र आईडी',
      studentName: 'छात्र का नाम',
      rollNumber: 'रोल नंबर',
      
      // Verification results
      authentic: 'प्रामाणिक',
      invalid: 'अमान्य',
      unverifiable: 'असत्यापित',
      verificationResult: 'सत्यापन परिणाम',
      
      // History
      verificationHistory: 'सत्यापन इतिहास',
      noHistory: 'कोई सत्यापन इतिहास नहीं मिला',
      date: 'दिनांक',
      result: 'परिणाम',
      
      // Offline
      offlineMode: 'ऑफ़लाइन मोड',
      offlineMessage: 'आप वर्तमान में ऑफ़लाइन हैं। सत्यापन को कतार में रखा जाएगा और कनेक्शन बहाल होने पर संसाधित किया जाएगा।',
      queuedVerifications: 'कतारबद्ध सत्यापन',
    }
  },
  ta: {
    translation: {
      // Navigation (Tamil - regional language)
      home: 'முகப்பு',
      upload: 'சான்றிதழ் பதிவேற்றம்',
      history: 'சரிபார்ப்பு வரலாறு',
      
      // Common
      submit: 'சமர்ப்பிக்கவும்',
      cancel: 'ரத்து செய்யவும்',
      back: 'பின்னால்',
      next: 'அடுத்து',
      loading: 'ஏற்றுகிறது...',
      error: 'பிழை',
      success: 'வெற்றி',
      
      // Home page
      appTitle: 'கல்வி நம்பகத்தன்மை சரிபார்ப்பான்',
      appDescription: 'கல்வி சான்றிதழ்களை விரைவாகவும் பாதுகாப்பாகவும் சரிபார்க்கவும்',
      startVerification: 'சரிபார்ப்பைத் தொடங்கவும்',
      
      // Upload page
      uploadCertificate: 'சான்றிதழை பதிவேற்றவும்',
      uploadDescription: 'உங்கள் சான்றிதழின் PDF அல்லது படத்தை பதிவேற்றவும்',
      orText: 'அல்லது',
      manualEntry: 'விவரங்களை கைமுறையாக உள்ளிடவும்',
      scanQR: 'QR குறியீட்டை ஸ்கேன் செய்யவும்',
      certificateId: 'சான்றிதழ் ID',
      studentName: 'மாணவரின் பெயர்',
      rollNumber: 'ரோல் எண்',
      
      // Verification results
      authentic: 'நம்பகமான',
      invalid: 'செல்லுபடியாகாத',
      unverifiable: 'சரிபார்க்க முடியாத',
      verificationResult: 'சரிபார்ப்பு முடிவு',
      
      // History
      verificationHistory: 'சரிபார்ப்பு வரலாறு',
      noHistory: 'சரிபார்ப்பு வரலாறு எதுவும் கிடைக்கவில்லை',
      date: 'தேதி',
      result: 'முடிவு',
      
      // Offline
      offlineMode: 'ஆஃப்லைன் பயன்முறை',
      offlineMessage: 'நீங்கள் தற்போது ஆஃப்லைனில் உள்ளீர்கள். சரிபார்ப்பு வரிசையில் வைக்கப்பட்டு இணைப்பு மீட்டெடுக்கப்படும்போது செயலாக்கப்படும்.',
      queuedVerifications: 'வரிசையில் உள்ள சரிபார்ப்புகள்',
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    debug: import.meta.env.DEV,
    
    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    },
    
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
    },
  });

export default i18n;