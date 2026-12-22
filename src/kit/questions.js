// Profile questions shared by every Yojana Mesh site: the common vocabulary that
// scheme rules refer to. Ported from Yojane Mitra (Dec 2026, same author).

const YES_NO = [
  { value: true, label: { en: "Yes", kn: "ಹೌದು", hi: "हाँ", mr: "होय" }, words: ["yes", "yeah", "haan", "ha", "ಹೌದು", "ಹೂಂ", "ಹೂ", "ಇದೆ", "ಇದ್ದಾರೆ", "ಹೌದ", "हाँ", "हां", "जी हाँ", "है", "होय", "आहे", "हो ना"] },
  { value: false, label: { en: "No", kn: "ಇಲ್ಲ", hi: "नहीं", mr: "नाही" }, words: ["no", "nope", "nobody", "none", "never", "illa", "ಇಲ್ಲ", "ಇಲ್ಲಾ", "ಬೇಡ", "नहीं", "नही", "कोई नहीं", "नाही", "नको", "कोणी नाही"] },
];

/** Asked in this order, but only when the answer can still change a result. */
export const QUESTIONS = [
  {
    id: "farmer_type",
    type: "choice",
    text: { en: "Whose land do you farm?", kn: "ನೀವು ಯಾರ ಜಮೀನಿನಲ್ಲಿ ಕೃಷಿ ಮಾಡುತ್ತೀರಿ?", hi: "आप किसकी ज़मीन पर खेती करते हैं?", mr: "तुम्ही कोणाच्या जमिनीवर शेती करता?" },
    options: [
      { value: "owner", label: { en: "Our own land (in our family's name)", kn: "ನಮ್ಮ ಸ್ವಂತ ಜಮೀನು (ನಮ್ಮ ಕುಟುಂಬದ ಹೆಸರಿನಲ್ಲಿ)", hi: "हमारी अपनी ज़मीन (परिवार के नाम पर)", mr: "आमची स्वतःची जमीन (कुटुंबाच्या नावावर)" }, words: ["own", "my", "our", "owner", "ಸ್ವಂತ", "ನಮ್ಮ", "ನನ್ನ", "अपनी", "हमारी", "खुद की", "स्वतः", "आमची", "माझी"] },
      { value: "tenant", label: { en: "Someone else's land (lease or share)", kn: "ಬೇರೆಯವರ ಜಮೀನು (ಗುತ್ತಿಗೆ ಅಥವಾ ಪಾಲು)", hi: "किसी और की ज़मीन (पट्टा या बटाई)", mr: "दुसऱ्याची जमीन (खंड किंवा वाटा)" }, words: ["lease", "tenant", "rent", "share", "someone", "ಗುತ್ತಿಗೆ", "ಬೇರೆ", "ಪಾಲು", "ಬಾಡಿಗೆ", "पट्टे", "पट्टा", "किराए", "बटाई", "किसी और", "दूसरे की", "दुसऱ्याची", "खंड", "भाड्या"] },
      { value: "landless", label: { en: "No land (labour, animals or fish)", kn: "ಜಮೀನು ಇಲ್ಲ (ಕೂಲಿ, ಪಶು ಅಥವಾ ಮೀನು)", hi: "ज़मीन नहीं (मज़दूरी, पशु या मछली)", mr: "जमीन नाही (मजुरी, पशू किंवा मासे)" }, words: ["no land", "landless", "labour", "ಜಮೀನು ಇಲ್ಲ", "ಕೂಲಿ", "ಭೂರಹಿತ", "ज़मीन नहीं", "जमीन नहीं", "जमीन नाही", "भूमिहीन", "मज़दूर", "मजदूर", "मजुरी", "शेतमजूर"] },
    ],
  },
  {
    id: "land_acres",
    type: "number",
    text: { en: "How many acres do you farm?", kn: "ನೀವು ಎಷ್ಟು ಎಕರೆ ಜಮೀನಿನಲ್ಲಿ ಕೃಷಿ ಮಾಡುತ್ತೀರಿ?", hi: "आप कितने एकड़ में खेती करते हैं?", mr: "तुम्ही किती एकरांवर शेती करता?" },
    hint: { en: "1 acre = 40 guntas. You can say \"20 guntas\" or \"1 hectare\".", kn: "1 ಎಕರೆ = 40 ಗುಂಟೆ. \"20 ಗುಂಟೆ\" ಎಂದೂ ಹೇಳಬಹುದು.", hi: "1 एकड़ = 40 गुंठा। आप \"20 गुंठा\" या \"1 हेक्टेयर\" भी बोल सकते हैं।", mr: "1 एकर = 40 गुंठे. तुम्ही \"20 गुंठे\" किंवा \"1 हेक्टर\" असेही सांगू शकता." },
    min: 0,
    max: 500,
  },
  {
    id: "age",
    type: "number",
    text: { en: "How old are you?", kn: "ನಿಮ್ಮ ವಯಸ್ಸು ಎಷ್ಟು?", hi: "आपकी उम्र कितनी है?", mr: "तुमचे वय किती आहे?" },
    min: 10,
    max: 110,
  },
  {
    id: "official_or_professional",
    type: "yesno",
    text: {
      en: "Is anyone in your family a government officer, a pensioner getting ₹10,000 or more a month, an elected representative, or a registered doctor, engineer, lawyer or CA?",
      kn: "ನಿಮ್ಮ ಕುಟುಂಬದಲ್ಲಿ ಯಾರಾದರೂ ಸರ್ಕಾರಿ ಅಧಿಕಾರಿ, ತಿಂಗಳಿಗೆ ₹10,000 ಅಥವಾ ಹೆಚ್ಚು ಪಿಂಚಣಿ ಪಡೆಯುವವರು, ಚುನಾಯಿತ ಜನಪ್ರತಿನಿಧಿ, ಅಥವಾ ನೋಂದಾಯಿತ ವೈದ್ಯ, ಎಂಜಿನಿಯರ್, ವಕೀಲ, ಲೆಕ್ಕಪರಿಶೋಧಕರು ಇದ್ದಾರೆಯೇ?",
      hi: "क्या आपके परिवार में कोई सरकारी अधिकारी, महीने में ₹10,000 या ज़्यादा पेंशन पाने वाला, चुना हुआ जनप्रतिनिधि, या पंजीकृत डॉक्टर, इंजीनियर, वकील या CA है?",
      mr: "तुमच्या कुटुंबात कोणी सरकारी अधिकारी, महिन्याला ₹10,000 किंवा जास्त पेन्शन घेणारे, निवडून आलेले लोकप्रतिनिधी, किंवा नोंदणीकृत डॉक्टर, इंजिनिअर, वकील किंवा CA आहे का?",
    },
    hint: { en: "Group D / Class IV staff do not count.", kn: "ಡಿ ದರ್ಜೆ (ನಾಲ್ಕನೇ ದರ್ಜೆ) ನೌಕರರನ್ನು ಸೇರಿಸಬೇಡಿ.", hi: "ग्रुप D / चतुर्थ श्रेणी कर्मचारी नहीं गिने जाते।", mr: "गट ड / चतुर्थ श्रेणी कर्मचारी धरू नका." },
    options: YES_NO,
  },
  {
    id: "income_tax_payer",
    type: "yesno",
    text: { en: "Did anyone in your family pay income tax last year?", kn: "ಕಳೆದ ವರ್ಷ ನಿಮ್ಮ ಕುಟುಂಬದಲ್ಲಿ ಯಾರಾದರೂ ಆದಾಯ ತೆರಿಗೆ ಕಟ್ಟಿದ್ದಾರೆಯೇ?", hi: "क्या पिछले साल आपके परिवार में किसी ने आयकर भरा?", mr: "गेल्या वर्षी तुमच्या कुटुंबात कोणी आयकर भरला का?" },
    options: YES_NO,
  },
  {
    id: "land_before_2019",
    type: "yesno",
    text: {
      en: "Was this land in your family's name before 1 February 2019?",
      kn: "ಈ ಜಮೀನು 1 ಫೆಬ್ರವರಿ 2019ಕ್ಕಿಂತ ಮೊದಲೇ ನಿಮ್ಮ ಕುಟುಂಬದ ಹೆಸರಿನಲ್ಲಿತ್ತೇ?",
      hi: "क्या यह ज़मीन 1 फ़रवरी 2019 से पहले आपके परिवार के नाम पर थी?",
      mr: "ही जमीन 1 फेब्रुवारी 2019 पूर्वी तुमच्या कुटुंबाच्या नावावर होती का?",
    },
    hint: { en: "Say yes if you inherited it later.", kn: "ನಂತರ ಪಿತ್ರಾರ್ಜಿತವಾಗಿ ಬಂದಿದ್ದರೆ \"ಹೌದು\" ಎನ್ನಿ.", hi: "अगर बाद में विरासत में मिली हो, तो \"हाँ\" कहें।", mr: "नंतर वारसा हक्काने मिळाली असल्यास \"होय\" म्हणा." },
    options: YES_NO,
  },
  {
    id: "has_livestock",
    type: "yesno",
    text: { en: "Do you keep cows, buffaloes, goats, sheep, poultry or fish?", kn: "ನೀವು ಹಸು, ಎಮ್ಮೆ, ಮೇಕೆ, ಕುರಿ, ಕೋಳಿ ಅಥವಾ ಮೀನು ಸಾಕುತ್ತೀರಾ?", hi: "क्या आप गाय, भैंस, बकरी, भेड़, मुर्गी या मछली पालते हैं?", mr: "तुम्ही गाय, म्हैस, शेळी, मेंढी, कोंबडी किंवा मासे पाळता का?" },
    options: YES_NO,
  },
  {
    id: "category",
    type: "choice",
    text: { en: "Which category do you belong to?", kn: "ನೀವು ಯಾವ ವರ್ಗಕ್ಕೆ ಸೇರಿದವರು?", hi: "आप किस वर्ग से हैं?", mr: "तुम्ही कोणत्या प्रवर्गातील आहात?" },
    options: [
      { value: "general", label: { en: "General", kn: "ಸಾಮಾನ್ಯ", hi: "सामान्य", mr: "खुला (सामान्य)" }, words: ["general", "ಸಾಮಾನ್ಯ", "ಜನರಲ್", "सामान्य", "जनरल", "खुला"] },
      { value: "obc", label: { en: "Backward class (OBC)", kn: "ಹಿಂದುಳಿದ ವರ್ಗ (OBC)", hi: "पिछड़ा वर्ग (OBC)", mr: "इतर मागास वर्ग (OBC)" }, words: ["obc", "backward", "ಹಿಂದುಳಿದ", "ಒಬಿಸಿ", "पिछड़ा", "पिछडा", "ओबीसी", "मागास"] },
      { value: "sc", label: { en: "Scheduled Caste (SC)", kn: "ಪರಿಶಿಷ್ಟ ಜಾತಿ (SC)", hi: "अनुसूचित जाति (SC)", mr: "अनुसूचित जाती (SC)" }, words: ["sc", "scheduled caste", "ಪರಿಶಿಷ್ಟ ಜಾತಿ", "ಎಸ್ಸಿ", "ಎಸ್ ಸಿ", "अनुसूचित जाति", "अनुसूचित जाती", "एससी"] },
      { value: "st", label: { en: "Scheduled Tribe (ST)", kn: "ಪರಿಶಿಷ್ಟ ಪಂಗಡ (ST)", hi: "अनुसूचित जनजाति (ST)", mr: "अनुसूचित जमाती (ST)" }, words: ["st", "tribe", "ಪರಿಶಿಷ್ಟ ಪಂಗಡ", "ಎಸ್ಟಿ", "ಎಸ್ ಟಿ", "अनुसूचित जनजाति", "अनुसूचित जमाती", "आदिवासी", "एसटी"] },
    ],
  },
  {
    id: "gender",
    type: "choice",
    text: { en: "Are you a man or a woman?", kn: "ನೀವು ಪುರುಷರೇ ಅಥವಾ ಮಹಿಳೆಯೇ?", hi: "आप पुरुष हैं या महिला?", mr: "तुम्ही पुरुष आहात की महिला?" },
    options: [
      { value: "male", label: { en: "Man", kn: "ಪುರುಷ", hi: "पुरुष", mr: "पुरुष" }, words: ["man", "male", "ಪುರುಷ", "ಗಂಡು", "पुरुष", "आदमी", "मर्द"] },
      { value: "female", label: { en: "Woman", kn: "ಮಹಿಳೆ", hi: "महिला", mr: "महिला" }, words: ["woman", "female", "lady", "ಮಹಿಳೆ", "ಹೆಣ್ಣು", "ಹೆಂಗಸು", "महिला", "औरत", "स्त्री"] },
      { value: "other", label: { en: "Other", kn: "ಇತರೆ", hi: "अन्य", mr: "इतर" }, words: ["other", "ಇತರೆ", "अन्य", "इतर"] },
    ],
  },
  {
    id: "education_class",
    type: "choice",
    text: { en: "Up to which class did you study?", kn: "ನೀವು ಎಷ್ಟನೇ ತರಗತಿಯವರೆಗೆ ಓದಿದ್ದೀರಿ?", hi: "आपने किस कक्षा तक पढ़ाई की है?", mr: "तुम्ही कोणत्या इयत्तेपर्यंत शिकलात?" },
    options: [
      { value: 0, label: { en: "Did not go to school", kn: "ಶಾಲೆಗೆ ಹೋಗಿಲ್ಲ", hi: "स्कूल नहीं गए", mr: "शाळेत गेलो नाही" }, words: ["no school", "never", "ಶಾಲೆಗೆ ಹೋಗಿಲ್ಲ", "ಓದಿಲ್ಲ", "स्कूल नहीं", "अनपढ़", "शाळेत गेलो नाही", "शिकलो नाही"] },
      { value: 7, label: { en: "Class 1 to 7", kn: "1 ರಿಂದ 7ನೇ ತರಗತಿ", hi: "कक्षा 1 से 7", mr: "इयत्ता 1 ते 7" } },
      { value: 9, label: { en: "Class 8 or 9", kn: "8 ಅಥವಾ 9ನೇ ತರಗತಿ", hi: "कक्षा 8 या 9", mr: "इयत्ता 8 किंवा 9" } },
      { value: 10, label: { en: "SSLC (class 10)", kn: "ಎಸ್ಎಸ್ಎಲ್‌ಸಿ (10ನೇ ತರಗತಿ)", hi: "दसवीं (SSLC)", mr: "दहावी (SSC)" }, words: ["sslc", "ಎಸ್ಎಸ್ಎಲ್ಸಿ", "दसवीं", "मैट्रिक", "दहावी"] },
      { value: 12, label: { en: "PUC / ITI (class 12)", kn: "ಪಿಯುಸಿ / ಐಟಿಐ (12ನೇ ತರಗತಿ)", hi: "बारहवीं / ITI", mr: "बारावी / ITI" }, words: ["puc", "iti", "ಪಿಯುಸಿ", "ಐಟಿಐ", "बारहवीं", "बारावी", "आईटीआई"] },
      { value: 15, label: { en: "Degree or more", kn: "ಪದವಿ ಅಥವಾ ಹೆಚ್ಚು", hi: "डिग्री या ज़्यादा", mr: "पदवी किंवा जास्त" }, words: ["degree", "graduate", "ಪದವಿ", "ಡಿಗ್ರಿ", "डिग्री", "स्नातक", "पदवी", "ग्रेजुएट"] },
    ],
  },
  {
    id: "annual_income_rs",
    type: "choice",
    text: { en: "What is your family's total income in a year?", kn: "ನಿಮ್ಮ ಕುಟುಂಬದ ಒಟ್ಟು ವಾರ್ಷಿಕ ಆದಾಯ ಎಷ್ಟು?", hi: "आपके परिवार की सालाना कुल आय कितनी है?", mr: "तुमच्या कुटुंबाचे वर्षाचे एकूण उत्पन्न किती आहे?" },
    options: [
      { value: 100000, label: { en: "Up to ₹1 lakh", kn: "₹1 ಲಕ್ಷದವರೆಗೆ", hi: "₹1 लाख तक", mr: "₹1 लाखापर्यंत" } },
      { value: 200000, label: { en: "₹1 to 2 lakh", kn: "₹1 ರಿಂದ 2 ಲಕ್ಷ", hi: "₹1 से 2 लाख", mr: "₹1 ते 2 लाख" } },
      { value: 350000, label: { en: "₹2 to 3.5 lakh", kn: "₹2 ರಿಂದ 3.5 ಲಕ್ಷ", hi: "₹2 से 3.5 लाख", mr: "₹2 ते 3.5 लाख" } },
      { value: 1000000, label: { en: "More than ₹3.5 lakh", kn: "₹3.5 ಲಕ್ಷಕ್ಕಿಂತ ಹೆಚ್ಚು", hi: "₹3.5 लाख से ज़्यादा", mr: "₹3.5 लाखांपेक्षा जास्त" } },
    ],
  },
  {
    id: "child_in_higher_education",
    type: "yesno",
    text: {
      en: "Is your son or daughter studying after class 10 (PUC, ITI, diploma, degree)?",
      kn: "ನಿಮ್ಮ ಮಗ ಅಥವಾ ಮಗಳು 10ನೇ ತರಗತಿಯ ನಂತರ (ಪಿಯುಸಿ, ಐಟಿಐ, ಡಿಪ್ಲೊಮಾ, ಪದವಿ) ಓದುತ್ತಿದ್ದಾರೆಯೇ?",
      hi: "क्या आपका बेटा या बेटी दसवीं के बाद पढ़ रहे हैं (बारहवीं, ITI, डिप्लोमा, डिग्री)?",
      mr: "तुमचा मुलगा किंवा मुलगी दहावीनंतर शिकत आहे का (बारावी, ITI, डिप्लोमा, पदवी)?",
    },
    options: YES_NO,
  },
  {
    id: "interests",
    type: "multi",
    text: { en: "What do you want help with? Pick any, or skip.", kn: "ನಿಮಗೆ ಯಾವುದಕ್ಕೆ ಸಹಾಯ ಬೇಕು? ಯಾವುದನ್ನಾದರೂ ಆರಿಸಿ, ಅಥವಾ ಬಿಟ್ಟುಬಿಡಿ.", hi: "आपको किस चीज़ में मदद चाहिए? कोई भी चुनें, या छोड़ दें।", mr: "तुम्हाला कशासाठी मदत हवी? काहीही निवडा, किंवा वगळा." },
    options: [
      { value: "income", label: { en: "Money support", kn: "ಹಣಕಾಸಿನ ನೆರವು", hi: "पैसों की मदद", mr: "आर्थिक मदत" }, words: ["money", "income", "ಹಣ", "ಆದಾಯ", "पैसा", "पैसे", "आर्थिक"] },
      { value: "credit", label: { en: "Crop loan", kn: "ಬೆಳೆ ಸಾಲ", hi: "फ़सल ऋण", mr: "पीक कर्ज" }, words: ["loan", "credit", "ಸಾಲ", "ऋण", "लोन", "कर्ज"] },
      { value: "insurance", label: { en: "Crop insurance", kn: "ಬೆಳೆ ವಿಮೆ", hi: "फ़सल बीमा", mr: "पीक विमा" }, words: ["insurance", "ವಿಮೆ", "बीमा", "विमा"] },
      { value: "irrigation", label: { en: "Water and irrigation", kn: "ನೀರು ಮತ್ತು ನೀರಾವರಿ", hi: "पानी और सिंचाई", mr: "पाणी आणि सिंचन" }, words: ["water", "irrigation", "drip", "ನೀರು", "ನೀರಾವರಿ", "ಹನಿ", "पानी", "पाणी", "सिंचाई", "सिंचन", "ड्रिप", "ठिबक"] },
      { value: "solar_pump", label: { en: "Solar pump", kn: "ಸೌರ ಪಂಪ್", hi: "सोलर पंप", mr: "सौर पंप" }, words: ["solar", "pump", "ಸೌರ", "ಪಂಪ್", "ಸೋಲಾರ್", "सोलर", "सौर", "पंप"] },
      { value: "food_processing", label: { en: "Food processing business", kn: "ಆಹಾರ ಸಂಸ್ಕರಣಾ ಉದ್ಯಮ", hi: "खाद्य प्रसंस्करण का व्यवसाय", mr: "अन्न प्रक्रिया व्यवसाय" }, words: ["processing", "business", "jaggery", "ಸಂಸ್ಕರಣ", "ಉದ್ಯಮ", "ಬೆಲ್ಲ", "प्रसंस्करण", "प्रक्रिया", "व्यवसाय", "गुड़", "गूळ"] },
      { value: "livestock", label: { en: "Animals and fish", kn: "ಪಶು ಮತ್ತು ಮೀನು", hi: "पशु और मछली", mr: "पशू आणि मासे" }, words: ["animal", "cow", "goat", "fish", "ಪಶು", "ಹಸು", "ಮೇಕೆ", "ಮೀನು", "पशु", "पशू", "गाय", "बकरी", "शेळी", "मछली", "मासे"] },
      { value: "mechanisation", label: { en: "Farm machines", kn: "ಕೃಷಿ ಯಂತ್ರಗಳು", hi: "खेती की मशीनें", mr: "शेती यंत्रे" }, words: ["machine", "tractor", "ಯಂತ್ರ", "ಟ್ರ್ಯಾಕ್ಟರ್", "मशीन", "ट्रैक्टर", "ट्रॅक्टर", "यंत्र"] },
      { value: "storage", label: { en: "Storage or post-harvest unit", kn: "ಗೋದಾಮು ಅಥವಾ ಕೊಯ್ಲಿನ ನಂತರದ ಘಟಕ", hi: "भंडारण या कटाई के बाद की इकाई", mr: "साठवण किंवा काढणीपश्चात युनिट" }, words: ["storage", "godown", "warehouse", "cold", "ಗೋದಾಮು", "ಶೇಖರಣೆ", "गोदाम", "भंडारण", "कोल्ड", "साठवण"] },
      { value: "trees", label: { en: "Trees on my farm", kn: "ಜಮೀನಿನಲ್ಲಿ ಮರಗಳು", hi: "मेरे खेत में पेड़", mr: "माझ्या शेतात झाडे" }, words: ["tree", "trees", "sapling", "ಮರ", "ಸಸಿ", "पेड़", "झाड", "पौधे", "रोप"] },
      { value: "organic", label: { en: "Organic farming", kn: "ಸಾವಯವ ಕೃಷಿ", hi: "जैविक खेती", mr: "सेंद्रिय शेती" }, words: ["organic", "ಸಾವಯವ", "जैविक", "सेंद्रिय"] },
      { value: "pension", label: { en: "Pension", kn: "ಪಿಂಚಣಿ", hi: "पेंशन", mr: "पेन्शन" }, words: ["pension", "ಪಿಂಚಣಿ", "पेंशन", "पेन्शन"] },
      { value: "child_education", label: { en: "Children's education", kn: "ಮಕ್ಕಳ ಶಿಕ್ಷಣ", hi: "बच्चों की पढ़ाई", mr: "मुलांचे शिक्षण" }, words: ["education", "scholarship", "ಶಿಕ್ಷಣ", "ವಿದ್ಯಾರ್ಥಿ ವೇತನ", "छात्रवृत्ति", "शिष्यवृत्ती", "शिक्षण", "पढ़ाई"] },
      { value: "soil_test", label: { en: "Soil test", kn: "ಮಣ್ಣು ಪರೀಕ್ಷೆ", hi: "मिट्टी की जाँच", mr: "माती परीक्षण" }, words: ["soil", "ಮಣ್ಣು", "मिट्टी", "माती"] },
    ],
  },
];

export const questionById = (id) => QUESTIONS.find((q) => q.id === id);

/** Asked last; its options are the schemes the farmer can apply for, so it is built per farmer. */
export const ALREADY = {
  id: "already",
  type: "multi",
  text: {
    en: "Which of these do you already get?",
    kn: "ಇವುಗಳಲ್ಲಿ ಯಾವುದನ್ನು ನೀವು ಈಗಾಗಲೇ ಪಡೆಯುತ್ತಿದ್ದೀರಿ?",
    hi: "इनमें से कौन-सी योजना आपको पहले से मिल रही है?",
    mr: "यापैकी कोणती योजना तुम्हाला आधीच मिळते?",
  },
  hint: {
    en: "Tap the ones you already get, then tap Show my schemes. If none, just tap Show my schemes.",
    kn: "ಈಗಾಗಲೇ ಪಡೆಯುತ್ತಿರುವವನ್ನು ಒತ್ತಿ, ನಂತರ 'ನನ್ನ ಯೋಜನೆಗಳನ್ನು ತೋರಿಸಿ' ಒತ್ತಿ. ಯಾವುದೂ ಇಲ್ಲದಿದ್ದರೆ ನೇರವಾಗಿ ಅದನ್ನೇ ಒತ್ತಿ.",
    hi: "जो पहले से मिल रही हैं उन्हें दबाएँ, फिर 'मेरी योजनाएँ दिखाएँ' दबाएँ। कोई नहीं, तो सीधे वही दबाएँ।",
    mr: "आधीच मिळणाऱ्या योजना दाबा, मग 'माझ्या योजना दाखवा' दाबा. एकही नसेल तर थेट तेच दाबा.",
  },
};
