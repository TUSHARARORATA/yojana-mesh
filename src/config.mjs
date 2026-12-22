// Where each site lives, and what each desk publishes. The build reads this.
// Local sites use three host names, so the key cookie of one never reaches another
// (references/linking.md, "Two linked sites").

export const TARGETS = {
  local: {
    mitra: "http://localhost:8080/",
    central: "http://127.0.0.1:8081/",
    karnataka: "http://[::1]:8082/",
  },
  prod: {
    mitra: "https://yojana-mesh.netlify.app/",
    central: "https://yojana-mesh-central.netlify.app/",
    karnataka: "https://yojana-mesh-karnataka.netlify.app/",
  },
};

export const PORTS = { mitra: 8080, central: 8081, karnataka: 8082 };

export const DESKS = {
  central: {
    id: "central",
    level: "central",
    network: "central_scheme_desk",
    front: "central_desk_assistant",
    ref_prefix: "GOI",
    theme: { primary: "#0b5d3b", accent: "#8a4b00", soft: "#e8f3ec" },
    name: {
      en: "Central Farm Schemes Desk",
      kn: "ಕೇಂದ್ರ ಕೃಷಿ ಯೋಜನೆಗಳ ಡೆಸ್ಕ್",
      hi: "केंद्रीय कृषि योजना डेस्क",
      mr: "केंद्रीय कृषी योजना डेस्क",
    },
    about: {
      en: "Government of India farm schemes: income support, pension, crop loans, insurance, irrigation, solar pumps, food processing, livestock and soil tests.",
      kn: "ಭಾರತ ಸರ್ಕಾರದ ಕೃಷಿ ಯೋಜನೆಗಳು: ಆದಾಯ ನೆರವು, ಪಿಂಚಣಿ, ಬೆಳೆ ಸಾಲ, ವಿಮೆ, ನೀರಾವರಿ, ಸೌರ ಪಂಪ್, ಆಹಾರ ಸಂಸ್ಕರಣೆ, ಪಶುಸಂಗೋಪನೆ ಮತ್ತು ಮಣ್ಣು ಪರೀಕ್ಷೆ.",
      hi: "भारत सरकार की कृषि योजनाएँ: आय सहायता, पेंशन, फ़सल ऋण, बीमा, सिंचाई, सोलर पंप, खाद्य प्रसंस्करण, पशुपालन और मिट्टी की जाँच।",
      mr: "भारत सरकारच्या कृषी योजना: उत्पन्न सहाय्य, पेन्शन, पीक कर्ज, विमा, सिंचन, सौर पंप, अन्न प्रक्रिया, पशुपालन आणि माती परीक्षण.",
    },
  },
  karnataka: {
    id: "karnataka",
    level: "karnataka",
    network: "karnataka_scheme_desk",
    front: "karnataka_desk_assistant",
    ref_prefix: "KA",
    theme: { primary: "#7a1f12", accent: "#0b4f6c", soft: "#f8ece8" },
    name: {
      en: "Karnataka Raitha Schemes Desk",
      kn: "ಕರ್ನಾಟಕ ರೈತ ಯೋಜನೆಗಳ ಡೆಸ್ಕ್",
      hi: "कर्नाटक किसान योजना डेस्क",
      mr: "कर्नाटक शेतकरी योजना डेस्क",
    },
    about: {
      en: "Government of Karnataka farm schemes: farm ponds, borewells for SC farmers, farm machines, saplings and scholarships for farmers' children.",
      kn: "ಕರ್ನಾಟಕ ಸರ್ಕಾರದ ಕೃಷಿ ಯೋಜನೆಗಳು: ಕೃಷಿ ಹೊಂಡ, ಪರಿಶಿಷ್ಟ ಜಾತಿ ರೈತರಿಗೆ ಕೊಳವೆಬಾವಿ, ಕೃಷಿ ಯಂತ್ರಗಳು, ಸಸಿಗಳು ಮತ್ತು ರೈತರ ಮಕ್ಕಳಿಗೆ ವಿದ್ಯಾರ್ಥಿ ವೇತನ.",
      hi: "कर्नाटक सरकार की कृषि योजनाएँ: खेत तालाब, अनुसूचित जाति के किसानों के लिए बोरवेल, कृषि मशीनें, पौधे और किसानों के बच्चों के लिए छात्रवृत्ति।",
      mr: "कर्नाटक सरकारच्या कृषी योजना: शेततळे, अनुसूचित जातीच्या शेतकऱ्यांसाठी कूपनलिका, शेती यंत्रे, रोपे आणि शेतकऱ्यांच्या मुलांसाठी शिष्यवृत्ती.",
    },
  },
};

export const MITRA = {
  network: "yojana_mitra",
  front: "mitra_assistant",
  theme: { primary: "#1d3f8f", accent: "#9a3412" },
};

// The day the official pages behind every scheme rule were last read (in each scheme's
// source.checked). The rules file carries it as "updated".
export const RULES_UPDATED = "2026-12-14";
