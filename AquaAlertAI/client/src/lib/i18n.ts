import { useState, useEffect, createContext, useContext } from "react";

export interface TranslationKeys {
  // Common
  online: string;
  offline: string;
  loading: string;
  error: string;
  save: string;
  cancel: string;
  submit: string;
  search: string;
  
  // Navigation
  dashboard: string;
  reportCase: string;
  waterQuality: string;
  alerts: string;
  education: string;
  analytics: string;
  
  // Dashboard
  totalCases: string;
  riskAreas: string;
  waterTests: string;
  syncStatus: string;
  
  // Case Reporting
  patientAge: string;
  patientGender: string;
  disease: string;
  severity: string;
  location: string;
  symptoms: string;
  notes: string;
  
  // Water Quality
  testLocation: string;
  testType: string;
  safetyStatus: string;
  
  // Education
  searchContent: string;
  startLearning: string;
  
  // Common phrases
  noDataAvailable: string;
  syncOfflineData: string;
  lastSyncTime: string;
}

const translations: Record<string, TranslationKeys> = {
  en: {
    // Common
    online: "Online",
    offline: "Offline",
    loading: "Loading...",
    error: "Error",
    save: "Save",
    cancel: "Cancel",
    submit: "Submit",
    search: "Search",
    
    // Navigation
    dashboard: "Dashboard",
    reportCase: "Report Case",
    waterQuality: "Water Quality",
    alerts: "Alerts",
    education: "Education",
    analytics: "Analytics",
    
    // Dashboard
    totalCases: "Total Cases",
    riskAreas: "Risk Areas",
    waterTests: "Water Tests",
    syncStatus: "Sync Status",
    
    // Case Reporting
    patientAge: "Patient Age",
    patientGender: "Patient Gender",
    disease: "Disease",
    severity: "Severity",
    location: "Location",
    symptoms: "Symptoms",
    notes: "Additional Notes",
    
    // Water Quality
    testLocation: "Test Location",
    testType: "Test Type",
    safetyStatus: "Safety Status",
    
    // Education
    searchContent: "Search educational content...",
    startLearning: "Start Learning",
    
    // Common phrases
    noDataAvailable: "No data available",
    syncOfflineData: "Sync Offline Data",
    lastSyncTime: "Last sync",
  },
  
  as: {
    // Common (Assamese)
    online: "অনলাইন",
    offline: "অফলাইন",
    loading: "লোড হৈ আছে...",
    error: "ত্ৰুটি",
    save: "সংৰক্ষণ কৰক",
    cancel: "বাতিল কৰক",
    submit: "দাখিল কৰক",
    search: "বিচাৰক",
    
    // Navigation
    dashboard: "ডেছব'ৰ্ড",
    reportCase: "কেছ ৰিপ'ৰ্ট কৰক",
    waterQuality: "পানীৰ গুণগত মান",
    alerts: "সতৰ্কবাণী",
    education: "শিক্ষা",
    analytics: "বিশ্লেষণ",
    
    // Dashboard
    totalCases: "মুঠ কেছ",
    riskAreas: "বিপদৰ অঞ্চল",
    waterTests: "পানী পৰীক্ষা",
    syncStatus: "সিংক স্থিতি",
    
    // Case Reporting
    patientAge: "ৰোগীৰ বয়স",
    patientGender: "ৰোগীৰ লিংগ",
    disease: "ৰোগ",
    severity: "গুৰুত্ব",
    location: "স্থান",
    symptoms: "লক্ষণসমূহ",
    notes: "অতিৰিক্ত টোকা",
    
    // Water Quality
    testLocation: "পৰীক্ষাৰ স্থান",
    testType: "পৰীক্ষাৰ ধৰণ",
    safetyStatus: "সুৰক্ষা স্থিতি",
    
    // Education
    searchContent: "শিক্ষামূলক বিষয়বস্তু বিচাৰক...",
    startLearning: "শিক্ষা আৰম্ভ কৰক",
    
    // Common phrases
    noDataAvailable: "কোনো তথ্য উপলব্ধ নহয়",
    syncOfflineData: "অফলাইন তথ্য সিংক কৰক",
    lastSyncTime: "শেষ সিংক",
  },
  
  bn: {
    // Common (Bengali)
    online: "অনলাইন",
    offline: "অফলাইন",
    loading: "লোড হচ্ছে...",
    error: "ত্রুটি",
    save: "সংরক্ষণ করুন",
    cancel: "বাতিল করুন",
    submit: "জমা দিন",
    search: "খুঁজুন",
    
    // Navigation
    dashboard: "ড্যাশবোর্ড",
    reportCase: "কেস রিপোর্ট করুন",
    waterQuality: "পানির গুণগত মান",
    alerts: "সতর্কতা",
    education: "শিক্ষা",
    analytics: "বিশ্লেষণ",
    
    // Dashboard
    totalCases: "মোট কেস",
    riskAreas: "ঝুঁকির এলাকা",
    waterTests: "পানি পরীক্ষা",
    syncStatus: "সিংক অবস্থা",
    
    // Case Reporting
    patientAge: "রোগীর বয়স",
    patientGender: "রোগীর লিঙ্গ",
    disease: "রোগ",
    severity: "তীব্রতা",
    location: "অবস্থান",
    symptoms: "উপসর্গ",
    notes: "অতিরিক্ত নোট",
    
    // Water Quality
    testLocation: "পরীক্ষার স্থান",
    testType: "পরীক্ষার ধরন",
    safetyStatus: "নিরাপত্তা অবস্থা",
    
    // Education
    searchContent: "শিক্ষামূলক বিষয়বস্তু খুঁজুন...",
    startLearning: "শেখা শুরু করুন",
    
    // Common phrases
    noDataAvailable: "কোন তথ্য উপলব্ধ নেই",
    syncOfflineData: "অফলাইন তথ্য সিংক করুন",
    lastSyncTime: "শেষ সিংক",
  },
  
  mai: {
    // Common (Maithili)
    online: "ऑनलाइन",
    offline: "ऑफलाइन",
    loading: "लोड भ' रहल अछि...",
    error: "त्रुटि",
    save: "सुरक्षित करू",
    cancel: "रद्द करू",
    submit: "जमा करू",
    search: "खोजू",
    
    // Navigation
    dashboard: "डैशबोर्ड",
    reportCase: "केस रिपोर्ट करू",
    waterQuality: "पानिक गुणवत्ता",
    alerts: "चेतावनी",
    education: "शिक्षा",
    analytics: "विश्लेषण",
    
    // Dashboard
    totalCases: "कुल केस",
    riskAreas: "जोखिमक क्षेत्र",
    waterTests: "पानि परीक्षण",
    syncStatus: "सिंक स्थिति",
    
    // Case Reporting
    patientAge: "मरीजक उम्र",
    patientGender: "मरीजक लिंग",
    disease: "रोग",
    severity: "गंभीरता",
    location: "स्थान",
    symptoms: "लक्षण",
    notes: "अतिरिक्त टिप्पणी",
    
    // Water Quality
    testLocation: "परीक्षणक स्थान",
    testType: "परीक्षणक प्रकार",
    safetyStatus: "सुरक्षा स्थिति",
    
    // Education
    searchContent: "शैक्षिक सामग्री खोजू...",
    startLearning: "सीखब शुरू करू",
    
    // Common phrases
    noDataAvailable: "कोनो आंकड़ा उपलब्ध नहि",
    syncOfflineData: "ऑफलाइन डेटा सिंक करू",
    lastSyncTime: "अंतिम सिंक",
  },
};

export const useLanguage = () => {
  const [currentLanguage, setCurrentLanguage] = useState<string>("en");

  useEffect(() => {
    // Load saved language from localStorage
    const savedLanguage = localStorage.getItem("preferred-language");
    if (savedLanguage && translations[savedLanguage]) {
      setCurrentLanguage(savedLanguage);
    }
  }, []);

  const setLanguage = (language: string) => {
    if (translations[language]) {
      setCurrentLanguage(language);
      localStorage.setItem("preferred-language", language);
    }
  };

  const t = (key: keyof TranslationKeys): string => {
    return translations[currentLanguage]?.[key] || translations.en[key] || key;
  };

  return {
    currentLanguage,
    setLanguage,
    t,
    availableLanguages: Object.keys(translations),
  };
};

export default translations;
