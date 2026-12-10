'use strict';

const T = {
  en: {
    skip: 'Skip to content', language: 'Language', rolePatient: 'Patient', roleCaregiver: 'Caregiver', roleDoctor: 'Doctor',
    verified: 'Zero-Diagnosis Verified', policy: 'ClearCare Bridge explains what printed lab numbers mean. It never diagnoses, prescribes or replaces your doctor.',
    deleteData: 'Delete My Data', confirmDelete: 'Delete all reports, values, notes and pinned questions from this browser tab?', deleted: 'All data cleared.',
    uploadTitle: 'Your lab report', dropHint: 'Drop a PDF, JPG or PNG here, or click to choose a file',
    privacy: 'Privacy: files are processed only in temporary memory (RAM) for analysis, never saved to disk, and immediately erased when you press Delete My Data.',
    fileNote: 'File received. Scanned files cannot be read automatically yet, so please check the values in the form.', fileRejected: 'Please choose a PDF, JPG or PNG under 10 MB.',
    analyzingFile: 'Analyzing lab report with Gemini…', analyzingManual: 'Generating plain-language explanation…',
    analysisDone: 'Analysis ready.', fallbackNote: 'Gemini API key is missing — showing sample report fallback.',
    analysisError: 'Could not analyze the report. Please check the file or entered values.',
    loadSample: 'Load Sample 2-Date CBC Report', sampleLoaded: 'Sample values loaded for demonstration only.',
    manualTitle: 'Enter values', colName: 'Test name', colResult: 'Result', colUnit: 'Unit', colLow: 'Ref low', colHigh: 'Ref high', colPrev: 'Previous (optional)',
    addRow: '+ Add Row', explain: 'Explain Report', removeRow: 'Remove', needRows: 'Add at least one test with a name, a numeric result, and a Ref high above Ref low.',
    tabReport: 'Report View', tabChat: 'Care Chat', tabHospitals: 'Hospital Finder', dashTitle: 'Results dashboard',
    summaryTitle: 'In plain words', summary: '{n} of {total} results sit outside the printed range: {names}. The cards below show where each value sits. Your doctor will explain what it means for you.',
    summaryNone: 'All {total} results sit inside the printed range. Still review them with your doctor.', noReports: 'Enter your values above and press Explain Report to see a plain-language summary.',
    listenSummary: 'Listen Summary', listen: 'Listen', ref: 'Reference', prevValue: 'Previous: {v}', noPrev: 'No earlier value',
    statusIn: 'In range', statusLow: 'Below range', statusHigh: 'Above range',
    an_hb: 'Think of hemoglobin as the delivery trucks that carry oxygen. Fewer trucks means less oxygen reaches the body.',
    an_wbc: 'White cells are the body’s security team. A count inside the range means the team is at normal strength.',
    an_vitd: 'Vitamin D works like a key that helps bones absorb calcium. A level below the range means the key is in short supply.',
    anGeneric: 'Compare the result with the printed reference range to see where it sits.',
    checklistTitle: 'Before the OPD visit',
    checks: ['Bring every earlier lab report', 'List all medicines and supplements being taken', 'Write down symptoms and when they started', 'Note your questions in your own words', 'Bring a family member who can take notes'],
    questionsTitle: 'Questions to ask (suggested)', patientQuestionsTitle: 'Questions to Ask Your Doctor', systemsTitle: 'Body Systems Overview', qFlag: '{name} is outside the printed range. What does it mean for me, and should it be repeated?',
    qTrend: '{name} changed from {p} to {r}. Is this change expected with my current plan?',
    pin: 'Pin to Visit Brief', pinnedBtn: 'Pinned ✓', exportBrief: 'Export 1-Page Visit Brief', noFlags: 'No results are outside the printed range.',
    triageTitle: '10-second triage', colTest: 'Test', colRef: 'Reference', colStatus: 'Status', colChange: 'Change vs previous',
    deltasTitle: 'Clinical deltas (prior vs. current)', noDeltas: 'No prior comparison values in this report.',
    doctorEmptyTitle: 'Zero-Upload Doctor View', doctorEmptyMsg: 'Doctors do not upload reports—open a shared Doctor Triage Link or 1-Page Visit Brief prepared by the patient or caregiver.',
    pinnedTitle: 'Pinned questions', noPins: 'No questions pinned yet.',
    chatTitle: 'Shared care chat', emergency: 'Not for emergencies. For chest pain, severe breathlessness, heavy bleeding or fainting, call 112 or go to the nearest emergency department now.',
    speakAs: 'Speaking as', messagePlaceholder: 'Type a question for the care team', send: 'Send', empty: 'No messages yet.',
    roleAi: 'AI Helper · Non-Diagnostic', askAi: 'Ask AI Helper', aiThinking: 'AI Helper is writing a plain-language note…',
    aiFallback: 'Add a Gemini API key in .env for live AI replies. Meanwhile, you can pin this question for your doctor.',
    city: 'City', specialty: 'Specialty', cityAll: 'All cities', specialtyAll: 'All specialties',
    specGeneral: 'General Medicine', specHematology: 'Hematology', specPathology: 'Pathology',
    hospitalNote: 'Demo directory with fictional sample listings. Before visiting, check accreditation (for example NABH or NABL) and contact details directly with the facility.',
    accreditation: 'Accreditation: verify before visiting', noMatch: 'No listings match these filters.',
    useLocation: 'Use My Location', locating: 'Finding your location…', locationReady: 'Sorted nearest to your current location.',
    locationDenied: 'Location permission declined — showing city map instead.', nearbyMaps: 'Search Real Hospitals on Maps',
    showOnMap: 'Show on Map', directions: 'Directions', kmAway: '{d} km away', showingOnMap: 'Map pin: {name}',
    briefTitle: 'Visit Brief', briefFor: 'Prepared {d}', flagged: 'Results outside the printed range', pinnedQs: 'Questions to ask',
    print: 'Print or save as PDF', close: 'Close',
    shareTitle: 'Share Role-Isolated Links', shareHint: 'Share a view without passwords. Each link opens only that person’s view.',
    copyPatientLink: 'Copy Patient Audio Link', copyDoctorLink: 'Copy Doctor Triage Link', copied: 'Copied ✓',
    badgePatient: 'Patient View (Shared Link)', badgeCaregiver: 'Caregiver View (Shared Link)', badgeDoctor: 'Doctor Read-Only View',
    linkExpired: 'This share link is invalid or its data has been deleted.',
    disclaimer: 'Non-diagnostic summary based on the values entered. It does not diagnose, prescribe or replace medical advice. Discuss every result with your doctor.',
  },
  hi: {
    skip: 'सीधे काम की बात पर जाएँ', language: 'भाषा', rolePatient: 'मरीज़', roleCaregiver: 'घर के सदस्य', roleDoctor: 'डॉक्टर',
    verified: 'केवल जानकारी के लिए', policy: 'ClearCare Bridge आपकी लैब रिपोर्ट को आसान शब्दों में समझाता है। यह बीमारी नहीं बताता, दवा नहीं लिखता और आपके डॉक्टर की जगह नहीं लेता।',
    deleteData: 'मेरा डेटा मिटाएँ', confirmDelete: 'क्या इस टैब की सारी रिपोर्ट, नंबर, नोट और सेव किए सवाल मिटाने हैं?', deleted: 'सारा डेटा साफ़ हो गया।',
    uploadTitle: 'आपकी लैब रिपोर्ट', dropHint: 'PDF, JPG या PNG यहाँ डालें, या फ़ाइल चुनने के लिए क्लिक करें',
    privacy: 'गोपनीयता: आपकी फ़ाइल सिर्फ़ अस्थायी मेमोरी (RAM) में पढ़ी जाती है, डिस्क पर सेव नहीं होती, और "मेरा डेटा मिटाएँ" दबाने पर तुरंत मिट जाती है।',
    fileNote: 'फ़ाइल मिल गई। कृपया नीचे दिए गए नंबर देख लें।', fileRejected: 'कृपया 10 MB से छोटी PDF, JPG या PNG फ़ाइल चुनें।',
    analyzingFile: 'आपकी रिपोर्ट आसान भाषा में तैयार हो रही है…', analyzingManual: 'आसान सारांश तैयार हो रहा है…',
    analysisDone: 'रिपोर्ट तैयार है।', fallbackNote: 'Gemini API कुंजी सेट नहीं है — नमूना रिपोर्ट दिख रही है।',
    analysisError: 'रिपोर्ट पढ़ी नहीं जा सकी। कृपया फ़ाइल या लिखे हुए नंबर जाँचें।',
    loadSample: 'नमूना 2-तारीख CBC रिपोर्ट देखें', sampleLoaded: 'उदाहरण के लिए नमूना नंबर दिखाए गए हैं।',
    manualTitle: 'नंबर लिखें', colName: 'टेस्ट का नाम', colResult: 'रिपोर्ट नंबर', colUnit: 'यूनिट', colLow: 'कम से कम', colHigh: 'ज़्यादा से ज़्यादा', colPrev: 'पिछली बार (अगर हो)',
    addRow: '+ और टेस्ट जोड़ें', explain: 'रिपोर्ट समझाएँ', removeRow: 'हटाएँ', needRows: 'कम से कम एक टेस्ट लिखें जिसमें नाम, नंबर और सही दायरा हो।',
    tabReport: 'रिपोर्ट देखें', tabChat: 'केयर चैट', tabHospitals: 'अस्पताल खोजें', dashTitle: 'रिपोर्ट जानकारी',
    summaryTitle: 'आसान शब्दों में', summary: '{total} में से {n} टेस्ट सामान्य दायरे से बाहर हैं: {names}। नीचे कार्ड में देखें कि हर नंबर कहाँ है। इसका सही मतलब आपके डॉक्टर बताएँगे।',
    summaryNone: 'सभी {total} टेस्ट सामान्य दायरे में हैं। फिर भी डॉक्टर को ज़रूर दिखाएँ।', noReports: 'ऊपर नंबर लिखें और "रिपोर्ट समझाएँ" दबाएँ, ताकि आसान सारांश दिख सके।',
    listenSummary: 'सारांश सुनें', listen: 'सुनें', ref: 'सामान्य दायरा', prevValue: 'पिछली बार: {v}', noPrev: 'पिछला नंबर नहीं है',
    statusIn: 'नॉर्मल दायरे में', statusLow: 'कम है', statusHigh: 'ज़्यादा है',
    an_hb: 'हीमोग्लोबिन को शरीर में ऑक्सीजन ले जाने वाली गाड़ी समझें। ये कम हो तो शरीर तक ऑक्सीजन थोड़ी कम पहुँचती है।',
    an_wbc: 'सफ़ेद खून के कण शरीर के चौकीदार हैं। नंबर नॉर्मल दायरे में है, यानी चौकीदार ठीक से काम कर रहे हैं।',
    an_vitd: 'विटामिन D एक चाबी जैसा है जो हड्डियों को कैल्शियम सोखने में मदद करता है। नंबर कम होने का मतलब है कि यह चाबी थोड़ी कम है।',
    anGeneric: 'अपना नंबर रिपोर्ट में दिए गए दायरे से मिलाकर देखें।',
    checklistTitle: 'डॉक्टर के पास जाने से पहले',
    checks: ['अपनी पुरानी सभी लैब रिपोर्ट साथ ले जाएँ', 'जो भी दवा या विटामिन ले रहे हैं, उनकी लिस्ट लिख लें', 'क्या तकलीफ़ है और कब से है, यह लिख लें', 'अपने मन के सवाल आसान शब्दों में लिख लें', 'परिवार के किसी व्यक्ति को साथ ले जाएँ जो बात लिख सके'],
    questionsTitle: 'डॉक्टर से पूछने लायक सवाल', patientQuestionsTitle: 'अपने डॉक्टर से पूछने वाले सवाल', systemsTitle: 'शरीर के हिस्सों की आसान समझ', qFlag: '{name} सामान्य दायरे से बाहर है। मेरे लिए इसका क्या मतलब है, और क्या यह टेस्ट फिर से कराना चाहिए?',
    qTrend: '{name} पिछली बार {p} था और अब {r} है। क्या अभी के हिसाब से यह बदलाव ठीक है?',
    pin: 'विज़िट लिस्ट में जोड़ें', pinnedBtn: 'जुड़ गया ✓', exportBrief: '1-पेज विज़िट लिस्ट निकालें', noFlags: 'कोई भी टेस्ट सामान्य दायरे से बाहर नहीं है।',
    triageTitle: '10-सेकंड डॉक्टर सारांश', colTest: 'टेस्ट', colRef: 'सामान्य दायरा', colStatus: 'स्थिति', colChange: 'पिछली बार से बदलाव',
    deltasTitle: 'क्लिनिकल बदलाव (पिछली बनाम नई रिपोर्ट)', noDeltas: 'इस रिपोर्ट में पिछली तुलना के नंबर नहीं हैं।',
    doctorEmptyTitle: 'बिना-अपलोड डॉक्टर पेज', doctorEmptyMsg: 'डॉक्टर को रिपोर्ट अपलोड करने की ज़रूरत नहीं है—मरीज़ या परिवार द्वारा भेजा गया डॉक्टर लिंक या 1-पेज विज़िट लिस्ट खोलें।',
    pinnedTitle: 'चुने हुए सवाल', noPins: 'अभी कोई सवाल नहीं जोड़ा गया है।',
    chatTitle: 'परिवार और डॉक्टर चैट', emergency: 'यह इमरजेंसी के लिए नहीं है। सीने में दर्द, बहुत ज़्यादा सांस फूलना, तेज़ खून बहना या चक्कर आकर गिरना हो, तो तुरंत 112 पर कॉल करें या नज़दीकी इमरजेंसी अस्पताल जाएँ।',
    speakAs: 'आप किस रूप में लिख रहे हैं', messagePlaceholder: 'डॉक्टर या परिवार के लिए सवाल लिखें', send: 'भेजें', empty: 'अभी कोई मैसेज नहीं है।',
    roleAi: 'AI सहायक · बिना निदान', askAi: 'AI से पूछें', aiThinking: 'AI सहायक आसान जवाब लिख रहा है…',
    aiFallback: 'लाइव AI जवाब के लिए .env में Gemini API कुंजी जोड़ें। तब तक आप यह सवाल डॉक्टर के लिए जोड़ सकते हैं।',
    city: 'शहर', specialty: 'विभाग', cityAll: 'सभी शहर', specialtyAll: 'सभी विभाग',
    specGeneral: 'जनरल मेडिसिन', specHematology: 'खून और ब्लड टेस्ट', specPathology: 'लैब और पैथोलॉजी',
    hospitalNote: 'यह सिर्फ़ उदाहरण की लिस्ट है। जाने से पहले अस्पताल की सही जानकारी और नंबर सीधे पता कर लें।',
    accreditation: 'जाने से पहले जानकारी पक्की कर लें', noMatch: 'इस फ़िल्टर से कोई अस्पताल नहीं मिला।',
    useLocation: 'मेरी लोकेशन इस्तेमाल करें', locating: 'आपकी लोकेशन देखी जा रही है…', locationReady: 'आपके नज़दीकी अस्पताल सबसे ऊपर दिखाए गए हैं।',
    locationDenied: 'लोकेशन की अनुमति नहीं मिली — शहर के हिसाब से नक्शा दिख रहा है।', nearbyMaps: 'मैप्स पर असली अस्पताल खोजें',
    showOnMap: 'नक्शे पर देखें', directions: 'रास्ता देखें', kmAway: '{d} किमी दूर', showingOnMap: 'नक्शे पर पिन: {name}',
    briefTitle: 'डॉक्टर विज़िट लिस्ट', briefFor: 'तैयार तारीख: {d}', flagged: 'सामान्य दायरे से बाहर टेस्ट', pinnedQs: 'डॉक्टर से पूछने वाले सवाल',
    print: 'प्रिंट करें या PDF सेव करें', close: 'बंद करें',
    shareTitle: 'अलग-अलग लिंक शेयर करें', shareHint: 'बिना पासवर्ड के लिंक शेयर करें। हर लिंक से सिर्फ़ उसी व्यक्ति का हिस्सा खुलेगा।',
    copyPatientLink: 'मरीज़ ऑडियो लिंक कॉपी करें', copyDoctorLink: 'डॉक्टर सारांश लिंक कॉपी करें', copied: 'कॉपी हो गया ✓',
    badgePatient: 'मरीज़ वाला पेज (शेयर लिंक)', badgeCaregiver: 'परिवार वाला पेज (शेयर लिंक)', badgeDoctor: 'डॉक्टर वाला पेज (केवल पढ़ने के लिए)',
    linkExpired: 'यह शेयर लिंक काम नहीं कर रहा है या इसका डेटा मिटा दिया गया है।',
    disclaimer: 'यह सिर्फ़ आपके दिए गए नंबरों का आसान सारांश है। यह न तो बीमारी की पहचान है, न दवा की सलाह। हर रिपोर्ट डॉक्टर को ज़रूर दिखाएँ।',
  },
  gu: {
    skip: 'સીધા મુખ્ય ભાગ પર જાઓ', language: 'ભાષા', rolePatient: 'દર્દી', roleCaregiver: 'ઘરના સભ્ય', roleDoctor: 'ડૉક્ટર',
    verified: 'ફક્ત સરળ સમજણ માટે', policy: 'ClearCare Bridge તમારા લેબ રિપોર્ટના આંકડા સરળ શબ્દોમાં સમજાવે છે. તે બીમારી નક્કી કરતું નથી, દવા લખતું નથી અને તમારા ડૉક્ટરની જગ્યા લેતું નથી.',
    deleteData: 'મારો ડેટા ડિલીટ કરો', confirmDelete: 'શું આ ટૅબના બધા રિપોર્ટ, આંકડા, નોંધ અને સેવ કરેલા સવાલો હટાવવા છે?', deleted: 'બધો ડેટા સાફ થઈ ગયો.',
    uploadTitle: 'તમારો લેબ રિપોર્ટ', dropHint: 'PDF, JPG કે PNG અહીં મૂકો, અથવા ફાઇલ પસંદ કરવા ક્લિક કરો',
    privacy: 'ગોપનીયતા: તમારી ફાઇલ ફક્ત કામચલાઉ મેમરી (RAM) માં વંચાય છે, ડિસ્ક પર સેવ થતી નથી, અને "મારો ડેટા ડિલીટ કરો" દબાવતા તરત મટી જાય છે.',
    fileNote: 'ફાઇલ મળી ગઈ છે. કૃપા કરીને નીચેના ખાનામાં આંકડા જોઈ લો.', fileRejected: 'કૃપા કરીને 10 MB થી નાની PDF, JPG અથવા PNG પસંદ કરો.',
    analyzingFile: 'તમારો રિપોર્ટ સરળ ભાષામાં તૈયાર થઈ રહ્યો છે…', analyzingManual: 'સરળ સારાંશ તૈયાર થઈ રહ્યો છે…',
    analysisDone: 'રિપોર્ટ તૈયાર છે.', fallbackNote: 'Gemini API કી સેટ નથી — નમૂના રિપોર્ટ બતાવી રહ્યા છીએ.',
    analysisError: 'રિપોર્ટ વંચાયો નહીં. કૃપા કરીને ફાઇલ અથવા લખેલા આંકડા તપાસો.',
    loadSample: 'નમૂના 2-તારીખ CBC રિપોર્ટ જુઓ', sampleLoaded: 'ઉદાહરણ માટે નમૂનાના આંકડા બતાવ્યા છે.',
    manualTitle: 'આંકડા લખો', colName: 'ટેસ્ટનું નામ', colResult: 'રિપોર્ટ આંકડો', colUnit: 'યુનિટ', colLow: 'ઓછામાં ઓછું', colHigh: 'વધુમાં વધુ', colPrev: 'અગાઉનું (જો હોય તો)',
    addRow: '+ નવો ટેસ્ટ ઉમેરો', explain: 'રિપોર્ટ સમજાવો', removeRow: 'કાઢો', needRows: 'ઓછામાં ઓછો એક ટેસ્ટ લખો જેમાં નામ, આંકડો અને સાચી હદ હોય.',
    tabReport: 'રિપોર્ટ જુઓ', tabChat: 'કેર ચેટ', tabHospitals: 'હોસ્પિટલ શોધો', dashTitle: 'રિપોર્ટ માહિતી',
    summaryTitle: 'સરળ શબ્દોમાં', summary: '{total} માંથી {n} ટેસ્ટ સામાન્ય હદની બહાર છે: {names}. નીચેના કાર્ડમાં જુઓ કે દરેક આંકડો ક્યાં છે. તેનો સાચો અર્થ તમારા ડૉક્ટર સમજાવશે.',
    summaryNone: 'બધા {total} ટેસ્ટ સામાન્ય હદમાં છે. છતાં ડૉક્ટરને જરૂર બતાવો.', noReports: 'ઉપર તમારા આંકડા લખો અને "રિપોર્ટ સમજાવો" દબાવો, જેથી સરળ સમજણ દેખાય.',
    listenSummary: 'સારાંશ સાંભળો', listen: 'સાંભળો', ref: 'સામાન્ય હદ', prevValue: 'અગાઉ: {v}', noPrev: 'અગાઉનો આંકડો નથી',
    statusIn: 'સામાન્ય હદમાં', statusLow: 'ઓછું છે', statusHigh: 'વધારે છે',
    an_hb: 'હિમોગ્લોબિનને શરીરમાં ઓક્સિજન પહોંચાડતી ગાડી જેવું સમજો. ગાડી ઓછી હોય તો શરીરમાં ઓક્સિજન થોડો ઓછો પહોંચે છે.',
    an_wbc: 'સફેદ કણો શરીરના ચોકીદાર છે. આંકડો સામાન્ય હદમાં છે, એટલે ચોકીદાર બરાબર કામ કરી રહ્યા છે.',
    an_vitd: 'વિટામિન D એક ચાવી જેવું છે જે હાડકાંને કેલ્શિયમ લેવામાં મદદ કરે છે. આંકડો ઓછો છે એટલે આ ચાવી થોડી ઓછી છે.',
    anGeneric: 'તમારો આંકડો રિપોર્ટમાં આપેલી હદ સાથે સરખાવીને જુઓ.',
    checklistTitle: 'ડૉક્ટર પાસે જતાં પહેલાં',
    checks: ['અગાઉના બધા લેબ રિપોર્ટ સાથે લઈ જાઓ', 'જે દવા કે વિટામિન લઈ રહ્યા હો તેની યાદી લખી લો', 'શું તકલીફ છે અને ક્યારથી છે તે લખી લો', 'તમારા સવાલો સરળ શબ્દોમાં લખી લો', 'ઘરના કોઈ વ્યક્તિને સાથે લઈ જાઓ જે નોંધ લખી શકે'],
    questionsTitle: 'ડૉક્ટરને પૂછવા જેવા સવાલો', patientQuestionsTitle: 'તમારા ડૉક્ટરને પૂછવાના સવાલો', systemsTitle: 'શરીરના ભાગોની સરળ સમજણ', qFlag: '{name} સામાન્ય હદની બહાર છે. મારા માટે આનો શું અર્થ છે, અને શું આ ટેસ્ટ ફરી કરાવવો જોઈએ?',
    qTrend: '{name} અગાઉ {p} હતું અને હવે {r} છે. શું મારી હાલની સારવાર મુજબ આ ફેરફાર બરાબર છે?',
    pin: 'વિઝિટ લિસ્ટમાં ઉમેરો', pinnedBtn: 'ઉમેરાયું ✓', exportBrief: '1-પેજ વિઝિટ લિસ્ટ બનાવો', noFlags: 'કોઈ ટેસ્ટ સામાન્ય હદની બહાર નથી.',
    triageTitle: '10-સેકન્ડ ડૉક્ટર સારાંશ', colTest: 'ટેસ્ટ', colRef: 'સામાન્ય હદ', colStatus: 'સ્થિતિ', colChange: 'અગાઉથી ફેરફાર',
    deltasTitle: 'ક્લિનિકલ ફેરફાર (અગાઉ અને હાલનો રિપોર્ટ)', noDeltas: 'આ રિપોર્ટમાં અગાઉની સરખામણીના આંકડા નથી.',
    doctorEmptyTitle: 'અપલોડ વગરનું ડૉક્ટર પેજ', doctorEmptyMsg: 'ડૉક્ટરે રિપોર્ટ અપલોડ કરવાની જરૂર નથી—દર્દી કે પરિવારે મોકલેલી ડૉક્ટર લિંક અથવા 1-પેજ વિઝિટ લિસ્ટ ખોલો.',
    pinnedTitle: 'પસંદ કરેલા સવાલો', noPins: 'હજી કોઈ સવાલ ઉમેર્યો નથી.',
    chatTitle: 'પરિવાર અને ડૉક્ટર ચેટ', emergency: 'આ ઈમરજન્સી માટે નથી. છાતીમાં દુખાવો, ખૂબ શ્વાસ ચઢવો, વધારે લોહી નીકળવું કે ચક્કર આવવા જેવું હોય તો તરત 112 પર કૉલ કરો અથવા નજીકની ઈમરજન્સી હોસ્પિટલમાં જાઓ.',
    speakAs: 'તમે કોના તરીકે લખો છો', messagePlaceholder: 'ડૉક્ટર કે પરિવાર માટે સવાલ લખો', send: 'મોકલો', empty: 'હજી કોઈ મેસેજ નથી.',
    roleAi: 'AI મદદનીશ · નિદાન વગર', askAi: 'AI ને પૂછો', aiThinking: 'AI મદદનીશ સરળ જવાબ લખી રહ્યો છે…',
    aiFallback: 'લાઇવ AI જવાબ માટે .env માં Gemini API કી ઉમેરો. ત્યાં સુધી તમે આ સવાલ ડૉક્ટર માટે સેવ કરી શકો છો.',
    city: 'શહેર', specialty: 'વિભાગ', cityAll: 'બધા શહેર', specialtyAll: 'બધા વિભાગ',
    specGeneral: 'જનરલ મેડિસિન', specHematology: 'લોહીના ટેસ્ટ', specPathology: 'લેબ અને પેથોલોજી',
    hospitalNote: 'આ ફક્ત ઉદાહરણની યાદી છે. જતાં પહેલાં હોસ્પિટલની સાચી વિગતો અને ફોન નંબર જાતે તપાસી લો.',
    accreditation: 'જતાં પહેલાં વિગતો પાક્કી કરી લો', noMatch: 'આ ફિલ્ટર સાથે કોઈ હોસ્પિટલ મળી નથી.',
    useLocation: 'મારું લોકેશન વાપરો', locating: 'તમારું લોકેશન શોધી રહ્યા છીએ…', locationReady: 'તમારી સૌથી નજીકની હોસ્પિટલ ઉપર બતાવી છે.',
    locationDenied: 'લોકેશનની મંજૂરી મળી નથી — શહેર મુજબ નકશો બતાવી રહ્યા છીએ.', nearbyMaps: 'મૅપ્સ પર અસલી હોસ્પિટલ શોધો',
    showOnMap: 'નકશા પર જુઓ', directions: 'રસ્તો જુઓ', kmAway: '{d} કિમી દૂર', showingOnMap: 'નકશા પર પિન: {name}',
    briefTitle: 'ડૉક્ટર વિઝિટ લિસ્ટ', briefFor: 'તૈયાર તારીખ: {d}', flagged: 'સામાન્ય હદની બહારના ટેસ્ટ', pinnedQs: 'ડૉક્ટરને પૂછવાના સવાલો',
    print: 'પ્રિન્ટ કરો અથવા PDF સેવ કરો', close: 'બંધ કરો',
    shareTitle: 'અલગ-અલગ લિંક શેર કરો', shareHint: 'પાસવર્ડ વગર લિંક શેર કરો. દરેક લિંકથી ફક્ત તે વ્યક્તિનો ભાગ જ ખૂલશે.',
    copyPatientLink: 'દર્દી ઓડિયો લિંક કૉપિ કરો', copyDoctorLink: 'ડૉક્ટર સારાંશ લિંક કૉપિ કરો', copied: 'કૉપિ થયું ✓',
    badgePatient: 'દર્દીનું પેજ (શેર લિંક)', badgeCaregiver: 'પરિવારનું પેજ (શેર લિંક)', badgeDoctor: 'ડૉક્ટરનું પેજ (ફક્ત વાંચવા માટે)',
    linkExpired: 'આ શેર લિંક કામ કરતી નથી અથવા તેનો ડેટા ડિલીટ થઈ ગયો છે.',
    disclaimer: 'આ ફક્ત તમારા આપેલા આંકડાઓની સરળ સમજણ છે. તે કોઈ નિદાન કે દવાની સલાહ નથી. દરેક રિપોર્ટ તમારા ડૉક્ટરને જરૂર બતાવો.',
  },
};

const LANG_TAGS = { en: 'en-IN', hi: 'hi-IN', gu: 'gu-IN' };
const ROLE_KEYS = { patient: 'rolePatient', caregiver: 'roleCaregiver', doctor: 'roleDoctor', ai: 'roleAi' };
const STATUS = {
  in: { key: 'statusIn', cls: 'in' },
  low: { key: 'statusLow', cls: 'out' },
  high: { key: 'statusHigh', cls: 'out' },
};
const SPECIALTY_KEYS = { general: 'specGeneral', hematology: 'specHematology', pathology: 'specPathology' };
const FIELDS = [
  ['name', 'colName', 'text'],
  ['result', 'colResult', 'decimal'],
  ['unit', 'colUnit', 'text'],
  ['low', 'colLow', 'decimal'],
  ['high', 'colHigh', 'decimal'],
  ['prev', 'colPrev', 'decimal'],
];

// Fictional sample listings with city coordinates: a placeholder for a verified accredited directory.
const HOSPITALS = [
  { id: 'riv-ahm', name: 'Riverside Multispecialty Clinic', city: 'Ahmedabad', area: 'Navrangpura', lat: 23.0365, lng: 72.5611, specialties: ['general', 'pathology'] },
  { id: 'grn-ahm', name: 'Green Valley General Hospital', city: 'Ahmedabad', area: 'Satellite', lat: 23.0258, lng: 72.5072, specialties: ['general', 'hematology', 'pathology'] },
  { id: 'lak-mum', name: 'Lakeview Diagnostic Labs', city: 'Mumbai', area: 'Powai', lat: 19.1176, lng: 72.9060, specialties: ['pathology', 'hematology'] },
  { id: 'har-mum', name: 'Harbour Pathology Lab', city: 'Mumbai', area: 'Dadar', lat: 19.0178, lng: 72.8478, specialties: ['pathology'] },
  { id: 'sun-del', name: 'Sunrise Community Hospital', city: 'Delhi', area: 'Saket', lat: 28.5245, lng: 77.2066, specialties: ['general', 'hematology'] },
  { id: 'cen-sur', name: 'Central Blood Care Centre', city: 'Surat', area: 'Athwa', lat: 21.1860, lng: 72.8080, specialties: ['hematology'] },
  { id: 'gar-blr', name: 'Garden City Care Labs', city: 'Bengaluru', area: 'Indiranagar', lat: 12.9784, lng: 77.6408, specialties: ['general', 'pathology'] },
  { id: 'dec-pun', name: 'Deccan Diagnostics & Clinic', city: 'Pune', area: 'Shivajinagar', lat: 18.5308, lng: 73.8475, specialties: ['general', 'hematology', 'pathology'] },
];

const SAMPLE_ROWS = [
  { key: 'hb', name: 'Hemoglobin', result: '10.4', unit: 'g/dL', low: '12.0', high: '15.5', prev: '9.8' },
  { key: 'wbc', name: 'WBC count', result: '7200', unit: '/µL', low: '4000', high: '11000', prev: '6800' },
  { key: 'vitd', name: 'Vitamin D', result: '21', unit: 'ng/mL', low: '30', high: '100', prev: '' },
];

const SAMPLE_REPORT = {
  lang: 'en',
  biomarkers: [
    {
      key: 'hb', name: 'Hemoglobin', result: 10.4, unit: 'g/dL', low: 12.0, high: 15.5, prev: 9.8,
      status: 'low', gauge: 18.1, prev_gauge: 12.38, zone_start: 33.33, zone_width: 33.34,
      patient: {
        en: 'Think of hemoglobin as the delivery trucks that carry oxygen. Fewer trucks means less oxygen reaches the body.',
        hi: 'हीमोग्लोबिन को शरीर में ऑक्सीजन ले जाने वाली गाड़ी समझें। ये कम हो तो शरीर तक ऑक्सीजन थोड़ी कम पहुँचती है।',
        gu: 'હિમોગ્લોબિનને શરીરમાં ઓક્સિજન પહોંચાડતી ગાડી જેવું સમજો. ગાડી ઓછી હોય તો શરીરમાં ઓક્સિજન થોડો ઓછો પહોંચે છે.',
      },
      doctor: { delta: 0.6, change_text: '9.8 -> 10.4 (+0.6 g/dL)', flag: 'out' },
    },
    {
      key: 'wbc', name: 'WBC count', result: 7200, unit: '/µL', low: 4000, high: 11000, prev: 6800,
      status: 'in', gauge: 40.0, prev_gauge: 37.78, zone_start: 22.22, zone_width: 38.89,
      patient: {
        en: 'White cells are the body’s security team. A count inside the range means the team is at normal strength.',
        hi: 'सफ़ेद खून के कण शरीर के चौकीदार हैं। नंबर नॉर्मल दायरे में है, यानी चौकीदार ठीक से काम कर रहे हैं।',
        gu: 'સફેદ કણો શરીરના ચોકીદાર છે. આંકડો સામાન્ય હદમાં છે, એટલે ચોકીદાર બરાબર કામ કરી રહ્યા છે.',
      },
      doctor: { delta: 400, change_text: '6800 -> 7200 (+400 /µL)', flag: 'in' },
    },
    {
      key: 'vitd', name: 'Vitamin D', result: 21, unit: 'ng/mL', low: 30, high: 100, prev: null,
      status: 'low', gauge: 12.35, prev_gauge: null, zone_start: 17.65, zone_width: 41.17,
      patient: {
        en: 'Vitamin D works like a key that helps bones absorb calcium. A level below the range means the key is in short supply.',
        hi: 'विटामिन D एक चाबी जैसा है जो हड्डियों को कैल्शियम सोखने में मदद करता है। नंबर कम होने का मतलब है कि यह चाबी थोड़ी कम है।',
        gu: 'વિટામિન D એક ચાવી જેવું છે જે હાડકાંને કેલ્શિયમ લેવામાં મદદ કરે છે. આંકડો ઓછો છે એટલે આ ચાવી થોડી ઓછી છે.',
      },
      doctor: { delta: null, change_text: 'No earlier value', flag: 'out' },
    },
  ],
  patient: {
    summary: {
      en: '2 of 3 results sit outside the printed range: Hemoglobin, Vitamin D. The cards below show where each value sits. Your doctor will explain what it means for you.',
      hi: '3 में से 2 टेस्ट सामान्य दायरे से बाहर हैं: हीमोग्लोबिन, विटामिन डी। नीचे कार्ड में देखें कि हर नंबर कहाँ है। इसका सही मतलब आपके डॉक्टर बताएँगे।',
      gu: '3 માંથી 2 ટેસ્ટ સામાન્ય હદની બહાર છે: હિમોગ્લોબિન, વિટામિન ડી. નીચેના કાર્ડમાં જુઓ કે દરેક આંકડો ક્યાં છે. તેનો સાચો અર્થ તમારા ડૉક્ટર સમજાવશે.',
    },
    analogies: {},
  },
  caregiver: {
    checklist: {
      en: T.en.checks,
      hi: T.hi.checks,
      gu: T.gu.checks,
    },
    questions: [
      {
        key: 'hb-flag',
        en: 'Hemoglobin is outside the printed range. What does it mean for me, and should it be repeated?',
        hi: 'हीमोग्लोबिन सामान्य दायरे से बाहर है। मेरे लिए इसका क्या मतलब है, और क्या यह टेस्ट फिर से कराना चाहिए?',
        gu: 'હિમોગ્લોબિન સામાન્ય હદની બહાર છે. મારા માટે આનો શું અર્થ છે, અને શું આ ટેસ્ટ ફરી કરાવવો જોઈએ?',
      },
      {
        key: 'hb-trend',
        en: 'Hemoglobin changed from 9.8 to 10.4. Is this change expected with my current plan?',
        hi: 'हीमोग्लोबिन पिछली बार 9.8 था और अब 10.4 है। क्या अभी के हिसाब से यह बदलाव ठीक है?',
        gu: 'હિમોગ્લોબિન અગાઉ 9.8 હતું અને હવે 10.4 છે. શું મારી હાલની સારવાર મુજબ આ ફેરફાર બરાબર છે?',
      },
      {
        key: 'vitd-flag',
        en: 'Vitamin D is outside the printed range. What does it mean for me, and should it be repeated?',
        hi: 'विटामिन डी सामान्य दायरे से बाहर है। मेरे लिए इसका क्या मतलब है, और क्या यह टेस्ट फिर से कराना चाहिए?',
        gu: 'વિટામિન ડી સામાન્ય હદની બહાર છે. મારા માટે આનો શું અર્થ છે, અને શું આ ટેસ્ટ ફરી કરાવવો જોઈએ?',
      },
    ],
  },
  doctor: {
    triage: [],
    deltas: [],
  },
  disclaimer: 'Educational summary only. Not a medical diagnosis or prescription. Please review all results with a qualified healthcare professional.',
};

const blankRow = () => ({ name: '', result: '', unit: '', low: '', high: '', prev: '' });

const APP_STATE = {
  lang: 'en',
  role: 'patient',
  tab: 'report',
  sessionId: null,
  tokens: null,
  shareToken: null,
  sharedRole: null,
  loading: false,
  rows: structuredClone(SAMPLE_ROWS),
  report: null,
  reports: [],
  checklist: {},
  pinnedQuestions: [],
  chat: [],
  filters: { city: 'all', specialty: 'all' },
  userLocation: null,
  selectedHospitalId: null,
  speaking: null,
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const t = (key, vars = {}) => {
  const text = T[APP_STATE.lang][key] ?? T.en[key] ?? key;
  return Object.entries(vars).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, String(v)), text);
};

// Safe DOM builder: uses textContent/createTextNode exclusively (zero innerHTML XSS).
function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'className') node.className = v;
    else if (k === 'textContent') node.textContent = v;
    else if (k === 'dataset') Object.assign(node.dataset, v);
    else if (k === 'style') Object.assign(node.style, v);
    else if (k in node && typeof v === 'boolean') node[k] = v;
    else node.setAttribute(k, String(v));
  }
  const items = Array.isArray(children) ? children : [children];
  items.forEach((c) => {
    if (c == null || c === false) return;
    node.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  });
  return node;
}

// Batch DOM updates through a DocumentFragment to minimize reflows.
function renderBatch(container, nodes) {
  if (!container) return;
  const frag = document.createDocumentFragment();
  nodes.forEach((node) => { if (node) frag.appendChild(node); });
  container.replaceChildren(frag);
}

function debounce(fn, delayMs = 200) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delayMs);
  };
}

function announce(message) {
  const region = $('#sr-announcer');
  if (region) region.textContent = message;
}

// Parsing and status
const toNumber = (value) => (String(value ?? '').trim() === '' ? NaN : Number(value));

function parseRows(rows) {
  return rows.flatMap((row) => {
    const result = toNumber(row.result);
    const low = toNumber(row.low);
    const high = toNumber(row.high);
    if (!row.name.trim() || ![result, low, high].every(Number.isFinite) || high <= low) return [];
    const prev = toNumber(row.prev);
    return [{
      key: row.key,
      name: row.name.trim(),
      unit: row.unit.trim(),
      result,
      low,
      high,
      prev: Number.isFinite(prev) ? prev : null,
    }];
  });
}

const statusOf = (r) => (r.result < r.low ? 'low' : r.result > r.high ? 'high' : 'in');

// Calm gauge: the scale runs one reference-width beyond the printed range, never below zero.
function scaleOf({ low, high }) {
  const pad = high - low;
  return { min: Math.max(0, low - pad), max: high + pad };
}
function pctOf(r, value) {
  const { min, max } = scaleOf(r);
  return Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
}

const analogyOf = (r) =>
  r.patient?.[APP_STATE.lang]
  ?? APP_STATE.report?.patient?.analogies?.[r.key]?.[APP_STATE.lang]
  ?? T[APP_STATE.lang][`an_${r.key}`]
  ?? t('anGeneric');
const changeText = (r) => {
  const precomputed = r.change_text ?? r.doctor?.change_text;
  if (precomputed && r.prev != null) return String(precomputed);
  if (r.prev == null) return t('noPrev');
  const delta = Number((r.result - r.prev).toFixed(2));
  return `${r.prev} → ${r.result} (${delta > 0 ? '+' : ''}${delta})`;
};
const isPinned = (key) => APP_STATE.pinnedQuestions.some((p) => p.key === key);
function renderPinsList(container) {
  const items = APP_STATE.pinnedQuestions.length
    ? APP_STATE.pinnedQuestions.map((p) => el('li', { textContent: p.text }))
    : [el('li', { textContent: t('noPins') })];
  container.replaceChildren(...items);
}

function summaryText() {
  const apiSummary = APP_STATE.report?.patient?.summary?.[APP_STATE.lang];
  if (apiSummary) return apiSummary;
  const { reports } = APP_STATE;
  if (!reports.length) return t('noReports');
  const flagged = reports.filter((r) => statusOf(r) !== 'in');
  return flagged.length
    ? t('summary', { n: flagged.length, total: reports.length, names: flagged.map((r) => r.name).join(', ') })
    : t('summaryNone', { total: reports.length });
}

function suggestedQuestions() {
  const apiQuestions = APP_STATE.report?.caregiver?.questions;
  if (Array.isArray(apiQuestions) && apiQuestions.length) {
    return apiQuestions.map((q, idx) => ({
      key: q.key ?? `q-${idx}`,
      text: q[APP_STATE.lang] ?? q.en ?? '',
    })).filter((q) => q.text);
  }
  return APP_STATE.reports.flatMap((r) => {
    const id = r.key ?? r.name;
    const questions = [];
    if (statusOf(r) !== 'in') questions.push({ key: `${id}-flag`, text: t('qFlag', { name: r.name }) });
    if (r.prev != null) questions.push({ key: `${id}-trend`, text: t('qTrend', { name: r.name, p: r.prev, r: r.result }) });
    return questions;
  });
}

const ROLE_CONTAINERS = new Map();
const CHAT_NODE = { tab: null, panel: null, parent: null };

function initRoleContainers() {
  $$('[data-role-view]').forEach((el) => {
    ROLE_CONTAINERS.set(el.dataset.roleView, el);
  });
  CHAT_NODE.tab = $('#tab-chat');
  CHAT_NODE.panel = $('#care-chat');
  CHAT_NODE.parent = $('#role-dashboard');
}

const roleEl = (role, selector) => ROLE_CONTAINERS.get(role)?.querySelector(selector) ?? $(selector);

// Rendering
function applyStaticText() {
  const roots = [document, ...ROLE_CONTAINERS.values(), CHAT_NODE.panel].filter(Boolean);
  roots.forEach((root) => {
    root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  });
  const chatInput = CHAT_NODE.panel?.querySelector('#chat-input') ?? $('#chat-input');
  if (chatInput) chatInput.placeholder = t('messagePlaceholder');
  $('#lang-select').value = APP_STATE.lang;
  document.documentElement.lang = APP_STATE.lang;
  if (APP_STATE.sharedRole) {
    const badgeKey = { patient: 'badgePatient', caregiver: 'badgeCaregiver', doctor: 'badgeDoctor' }[APP_STATE.sharedRole];
    $('#role-badge').textContent = t(badgeKey);
  }
}

function renderRows() {
  const rows = APP_STATE.rows.map((row, i) => el('tr', {}, [
    ...FIELDS.map(([field, label, mode]) => el('td', {}, el('input', {
      type: 'text',
      inputmode: mode,
      maxlength: 40,
      value: row[field] ?? '',
      'aria-label': t(label),
      dataset: { idx: String(i), field },
    }))),
    el('td', {}, el('button', {
      type: 'button',
      className: 'ghost',
      textContent: t('removeRow'),
      'aria-label': `${t('removeRow')} ${row.name || `row ${i + 1}`}`,
      dataset: { remove: String(i) },
    })),
  ]));
  $('#rows');
  renderBatch($('#rows'), rows);
}

function renderFilterOptions() {
  const { city, specialty } = APP_STATE.filters;
  const makeOpt = ([value, label], selected) => el('option', { value, textContent: label, selected: value === selected });
  const cities = [...new Set(HOSPITALS.map((h) => h.city))];
  renderBatch($('#city-filter'), [['all', t('cityAll')], ...cities.map((c) => [c, c])].map((pair) => makeOpt(pair, city)));
  renderBatch(
    $('#specialty-filter'),
    [['all', t('specialtyAll')], ...Object.entries(SPECIALTY_KEYS).map(([v, k]) => [v, t(k)])].map((pair) => makeOpt(pair, specialty)),
  );
}

function renderDashboard() {
  if (APP_STATE.role === 'patient') renderPatient();
  else if (APP_STATE.role === 'caregiver') renderCaregiver();
  else if (APP_STATE.role === 'doctor') renderDoctor();
}

function renderQuestionsInto(container) {
  const qs = suggestedQuestions();
  const nodes = qs.length
    ? qs.map(({ key, text }) => el('li', { className: 'q' }, [el('span', { textContent: text }), pinButtonNode(key, text)]))
    : [el('li', { textContent: t('noFlags') })];
  container.replaceChildren(...nodes);
}

const SYSTEM_MAPPER_DISCLAIMER = {
  en: 'Educational physiological overview only—not a medical diagnosis or treatment plan. Review all out-of-range values with a qualified doctor.',
  hi: 'यह केवल शरीर के कामकाज की आसान जानकारी है—बीमारी की पहचान या इलाज नहीं। सामान्य से बाहर हर नंबर अपने डॉक्टर को ज़रूर दिखाएँ।',
  gu: 'આ ફક્ત શરીરની કામગીરીની સરળ સમજણ છે—નિદાન કે સારવાર નથી. સામાન્ય હદથી બહારના દરેક આંકડા ડૉક્ટરને જરૂર બતાવો.',
};

// Lightweight, deterministic physiological-system rules (pure JS, zero external ML libraries).
const PHYSIOLOGICAL_SYSTEMS = [
  {
    id: 'oxygen_blood',
    match: /hemoglobin|\bhb\b|hematocrit|hct|rbc|mcv|mch|wbc|platelet|ferritin|iron|b12|folate/i,
    title: { en: 'Oxygen & Blood Health', hi: 'ऑक्सीजन और खून की सेहत', gu: 'ઓક્સિજન અને લોહીની તંદુરસ્તી' },
    explanation: {
      en: 'Blood cells carry oxygen across the body, help form clots after a cut, and support everyday immune defense.',
      hi: 'खून की कोशिकाएँ पूरे शरीर में ऑक्सीजन पहुँचाती हैं, चोट लगने पर खून रोकने और शरीर की सुरक्षा में मदद करती हैं।',
      gu: 'લોહીના કણો આખા શરીરમાં ઓક્સિજન પહોંચાડે છે, વાગ્યું હોય ત્યારે લોહી રોકવામાં અને શરીરની સુરક્ષામાં મદદ કરે છે.',
    },
    questions: {
      en: [
        'My {markers} values sit outside the printed range—should any of these blood tests be repeated or checked with follow-up labs?',
        'Could hydration, recent diet, or current medicines affect {markers}, and what next step do you advise?',
      ],
      hi: [
        '{markers} सामान्य दायरे से बाहर हैं—क्या इनमें से कोई खून का टेस्ट फिर से कराना चाहिए?',
        'क्या खान-पान, पानी की कमी या अभी की दवाओं का असर {markers} पर पड़ सकता है?',
      ],
      gu: [
        '{markers} સામાન્ય હદની બહાર છે—શું આમાંથી કોઈ લોહીનો ટેસ્ટ ફરી કરાવવો જોઈએ?',
        'શું ખોરાક, પાણીની કમી કે હાલની દવાઓની અસર {markers} પર થઈ શકે?',
      ],
    },
  },
  {
    id: 'metabolic',
    match: /glucose|sugar|hba1c|a1c|insulin|cholesterol|ldl|hdl|triglyceride|lipid|vitamin\s*d|vitd|calcium|tsh|thyroid/i,
    title: { en: 'Metabolic Balance', hi: 'ऊर्जा और मेटाबॉलिक संतुलन', gu: 'શક્તિ અને મેટાબોલિક સંતુલન' },
    explanation: {
      en: 'Your metabolic system turns food into steady daily energy and balances blood sugar, fats, and bone-supporting nutrients.',
      hi: 'मेटाबॉलिक सिस्टम खाने को रोज़ की ऊर्जा में बदलता है और शरीर में शुगर, चर्बी व पोषक तत्वों का संतुलन रखता है।',
      gu: 'મેટાબોલિક સિસ્ટમ ખોરાકમાંથી રોજની શક્તિ બનાવે છે અને શરીરમાં શુગર, ચરબી તથા જરૂરી તત્ત્વોનું સંતુલન જાળવે છે.',
    },
    questions: {
      en: [
        'Since {markers} sat outside the printed range, were fasting or timing conditions ideal for this test?',
        'What simple daily food, activity, or repeat-testing schedule should we follow for {markers}?',
      ],
      hi: [
        '{markers} सामान्य दायरे से बाहर आए हैं—क्या टेस्ट से पहले खाली पेट या समय का ध्यान सही था?',
        '{markers} के लिए खाने-पीने, दिनचर्या या अगली जाँच के बारे में आपकी क्या सलाह है?',
      ],
      gu: [
        '{markers} સામાન્ય હદની બહાર છે—શું ટેસ્ટ પહેલાં ભૂખ્યા પેટે કે સમયની સ્થિતિ યોગ્ય હતી?',
        '{markers} માટે ખોરાક, દિનચર્યા કે ફરી ટેસ્ટ કરાવવા અંગે તમારી શું સલાહ છે?',
      ],
    },
  },
  {
    id: 'liver_kidney',
    match: /creatinine|bun|urea|egfr|uric|sodium|potassium|electrolyte|alt|ast|sgpt|sgot|bilirubin|alp|albumin|protein|liver|kidney|renal/i,
    title: { en: 'Liver/Kidney Function', hi: 'लिवर और किडनी का कामकाज', gu: 'લિવર અને કિડનીનું કામકાજ' },
    explanation: {
      en: 'Your liver and kidneys filter waste from the blood, balance body fluids and salts, and process medicines and nutrients.',
      hi: 'लिवर और किडनी खून से फालतू चीज़ें साफ़ करते हैं, पानी-नमक का संतुलन रखते हैं और दवाओं व पोषण को संभालते हैं।',
      gu: 'લિવર અને કિડની લોહીમાંથી કચરો સાફ કરે છે, શરીરનું પાણી-મીઠું સંતુલિત રાખે છે અને દવાઓ તથા પોષણને સંભાળે છે.',
    },
    questions: {
      en: [
        'With {markers} outside the printed range, should we review my current medicines, supplements, or daily water intake?',
        'Do you recommend repeating {markers} after adjusting hydration or timing before making any changes?',
      ],
      hi: [
        '{markers} सामान्य दायरे से बाहर हैं—क्या मेरी अभी की दवाओं, सप्लीमेंट या पानी पीने की आदत की समीक्षा करनी चाहिए?',
        'क्या कोई बदलाव करने से पहले {markers} को दोबारा जाँचना ठीक रहेगा?',
      ],
      gu: [
        '{markers} સામાન્ય હદની બહાર છે—શું મારી હાલની દવાઓ, સપ્લિમેન્ટ કે પાણી પીવાની રીત તપાસવી જોઈએ?',
        'શું કોઈ ફેરફાર કરતાં પહેલાં {markers} ફરી તપાવવું યોગ્ય રહેશે?',
      ],
    },
  },
  {
    id: 'general',
    match: /.*/,
    title: { en: 'General Body Health', hi: 'सामान्य शारीरिक कामकाज', gu: 'સામાન્ય શારીરિક કામગીરી' },
    explanation: {
      en: 'Each lab marker offers one helpful snapshot of how your body functions on the day of testing.',
      hi: 'हर लैब टेस्ट उस दिन शरीर के कामकाज की एक उपयोगी झलक दिखाता है।',
      gu: 'દરેક લેબ ટેસ્ટ તે દિવસે શરીર કેવી રીતે કામ કરે છે તેની એક ઉપયોગી ઝલક બતાવે છે.',
    },
    questions: {
      en: [
        'How does my {markers} result fit with how I have been feeling lately?',
        'Does {markers} need a repeat check on my next visit, or just routine follow-up?',
      ],
      hi: [
        '{markers} का यह नंबर मेरे अभी के लक्षणों और सेहत से कैसे जुड़ता है?',
        'क्या अगली विज़िट में {markers} की दोबारा जाँच की ज़रूरत है?',
      ],
      gu: [
        '{markers} નો આ આંકડો મારી હાલની તબિયત સાથે કેવી રીતે જોડાય છે?',
        'શું આગામી મુલાકાતમાં {markers} ફરી તપાસવાની જરૂર છે?',
      ],
    },
  },
];

function mapPhysiologicalSystems(reports, lang = APP_STATE.lang) {
  const code = SYSTEM_MAPPER_DISCLAIMER[lang] ? lang : 'en';
  const flagged = (reports || []).filter((r) => (r.status ?? statusOf(r)) !== 'in');
  const buckets = new Map();

  flagged.forEach((marker) => {
    const keyText = `${marker.key || ''} ${marker.name || ''}`;
    const sys = PHYSIOLOGICAL_SYSTEMS.find((rule) => rule.match.test(keyText)) || PHYSIOLOGICAL_SYSTEMS.at(-1);
    if (!buckets.has(sys.id)) buckets.set(sys.id, { sys, markers: [] });
    buckets.get(sys.id).markers.push(marker.name);
  });

  const systems = [...buckets.values()].map(({ sys, markers }) => {
    const joined = markers.join(', ');
    return {
      id: sys.id,
      title: sys.title[code] ?? sys.title.en,
      markers,
      explanation: sys.explanation[code] ?? sys.explanation.en,
      questions: (sys.questions[code] ?? sys.questions.en).map((q) => q.replaceAll('{markers}', joined)),
    };
  });

  return {
    systems,
    disclaimer: SYSTEM_MAPPER_DISCLAIMER[code],
  };
}

function renderPatient() {
  const summary = summaryText();
  roleEl('patient', '#patient-summary').textContent = summary;
  roleEl('patient', '#listen-summary').dataset.say = summary;
  renderBatch(roleEl('patient', '#biomarker-grid'), APP_STATE.reports.map(biomarkerCardNode));

  const sysCard = roleEl('patient', '#patient-systems-card');
  const sysGrid = roleEl('patient', '#patient-systems');
  const sysDisclaimer = roleEl('patient', '#systems-disclaimer');
  if (sysCard && sysGrid && sysDisclaimer) {
    const mapped = mapPhysiologicalSystems(APP_STATE.reports, APP_STATE.lang);
    sysCard.hidden = mapped.systems.length === 0;
    renderBatch(sysGrid, mapped.systems.map((sys) => el('article', { className: 'card system-card' }, [
      el('h3', { textContent: sys.title }),
      el('div', { className: 'pill-group' }, sys.markers.map((m) => el('span', { className: 'pill out', textContent: m }))),
      el('p', { textContent: sys.explanation }),
      el('ul', { className: 'questions' }, sys.questions.map((q, idx) => el('li', { className: 'q' }, [
        el('span', { textContent: q }),
        pinButtonNode(`sys-${sys.id}-${idx}`, q),
      ]))),
    ])));
    sysDisclaimer.textContent = mapped.disclaimer;
  }

  renderQuestionsInto(roleEl('patient', '#patient-questions'));
  animateGauges();
}

const SPOKEN_TEST_NAMES = {
  hi: [
    [/hemoglobin|hb/i, 'हीमोग्लोबिन'],
    [/wbc/i, 'सफ़ेद खून के कण'],
    [/vitamin\s*d/i, 'विटामिन डी'],
    [/platelet/i, 'प्लेटलेट्स'],
    [/glucose|sugar/i, 'ब्लड शुगर'],
    [/hba1c/i, 'एच बी ए वन सी'],
    [/creatinine/i, 'क्रिएटिनिन'],
  ],
  gu: [
    [/hemoglobin|hb/i, 'હિમોગ્લોબિન'],
    [/wbc/i, 'સફેદ કણો'],
    [/vitamin\s*d/i, 'વિટામિન ડી'],
    [/platelet/i, 'પ્લેટલેટ્સ'],
    [/glucose|sugar/i, 'બ્લડ શુગર'],
    [/hba1c/i, 'એચ બી એ વન સી'],
    [/creatinine/i, 'ક્રિએટિનિન'],
  ],
};

function buildSpokenCardText(r, label, analogy) {
  const lang = APP_STATE.lang;
  if (lang === 'en') return `${r.name}: ${r.result} ${r.unit}. ${label}. ${analogy}`;
  const mapped = SPOKEN_TEST_NAMES[lang]?.find(([re]) => re.test(r.name))?.[1] ?? r.name;
  if (lang === 'hi') return `${mapped} ${r.result} है। यह ${label}। ${analogy}`;
  return `${mapped} ${r.result} છે. આ ${label}. ${analogy}`;
}

function biomarkerCardNode(r) {
  const statusKey = r.status ?? statusOf(r);
  const status = STATUS[statusKey] ?? STATUS.in;
  const label = t(status.key);
  const analogy = analogyOf(r);
  const say = buildSpokenCardText(r, label, analogy);
  const zoneStart = Number.isFinite(r.zone_start) ? r.zone_start : pctOf(r, r.low);
  const zoneWidth = Number.isFinite(r.zone_width) ? r.zone_width : (pctOf(r, r.high) - zoneStart);
  const markerPos = Number.isFinite(r.gauge) ? r.gauge : pctOf(r, r.result);
  const prevPos = Number.isFinite(r.prev_gauge) ? r.prev_gauge : (r.prev == null ? null : pctOf(r, r.prev));

  const track = el('div', {
    className: 'track',
    role: 'progressbar',
    'aria-valuemin': '0',
    'aria-valuemax': '100',
    'aria-valuenow': String(Math.round(markerPos)),
    'aria-valuetext': `${r.result} ${r.unit} (${label}, ${t('ref')} ${r.low}-${r.high})`,
    'aria-label': `${r.name} reference range gauge`,
  }, [
    el('span', { className: 'range-zone', style: { left: `${zoneStart}%`, width: `${zoneWidth}%` } }),
    prevPos == null ? null : el('span', { className: 'marker prev', dataset: { pos: String(prevPos) }, style: { left: '0%' } }),
    el('span', { className: 'marker', dataset: { pos: String(markerPos) }, style: { left: '0%' } }),
  ]);

  return el('article', { className: 'card biomarker' }, [
    el('header', {}, [
      el('h3', { textContent: r.name }),
      el('span', { className: `pill ${status.cls}`, textContent: label }),
    ]),
    el('p', { className: 'value' }, [
      el('strong', { textContent: String(r.result) }),
      ` ${r.unit} · ${t('ref')} ${r.low}–${r.high}`,
    ]),
    track,
    el('p', { className: 'change', textContent: r.prev == null ? t('noPrev') : t('prevValue', { v: r.prev }) }),
    el('p', { className: 'analogy', textContent: analogy }),
    el('button', {
      type: 'button',
      className: 'listen',
      textContent: t('listen'),
      'aria-label': `${t('listen')} ${r.name}`,
      dataset: { say },
    }),
  ]);
}

// Start at 0% first, then move to the real position so the CSS transition plays.
function animateGauges() {
  const markers = $$('[data-pos]');
  markers.forEach((m) => { m.style.left = '0%'; });
  requestAnimationFrame(() => requestAnimationFrame(() => {
    markers.forEach((m) => { m.style.left = `${m.dataset.pos}%`; });
  }));
}

function renderCaregiver() {
  const apiChecks = APP_STATE.report?.caregiver?.checklist?.[APP_STATE.lang];
  const checks = Array.isArray(apiChecks) && apiChecks.length ? apiChecks : T[APP_STATE.lang].checks;
  renderBatch(roleEl('caregiver', '#checklist'), checks.map((text, i) => el('li', {}, el('label', {}, [
    el('input', { type: 'checkbox', checked: Boolean(APP_STATE.checklist[i]), dataset: { check: String(i) } }),
    el('span', { textContent: text }),
  ]))));
  renderQuestionsInto(roleEl('caregiver', '#suggested-questions'));
}

function renderDoctor() {
  const apiTriage = APP_STATE.report?.doctor?.triage;
  const triage = Array.isArray(apiTriage) && apiTriage.length
    ? apiTriage
    : [...APP_STATE.reports].sort((a, b) => (statusOf(a) === 'in') - (statusOf(b) === 'in'));
  const hasData = triage.length > 0;
  roleEl('doctor', '#doctor-empty-card').hidden = hasData;
  roleEl('doctor', '#doctor-triage-card').hidden = !hasData;
  roleEl('doctor', '#doctor-deltas-card').hidden = !hasData;

  const rows = hasData
    ? triage.map((r) => {
      const status = STATUS[r.status ?? statusOf(r)] ?? STATUS.in;
      return el('tr', { dataset: { flag: status.cls } }, [
        el('td', { textContent: r.name }),
        el('td', { textContent: `${r.result} ${r.unit}`.trim() }),
        el('td', { textContent: `${r.low}–${r.high}` }),
        el('td', {}, el('span', { className: `pill ${status.cls}`, textContent: t(status.key) })),
        el('td', { textContent: changeText(r) }),
      ]);
    })
    : [el('tr', {}, el('td', { colSpan: 5, textContent: t('noReports') }))];
  renderBatch(roleEl('doctor', '#triage-body'), rows);

  const apiDeltas = APP_STATE.report?.doctor?.deltas;
  const deltas = Array.isArray(apiDeltas) && apiDeltas.length
    ? apiDeltas
    : triage.filter((r) => r.prev != null).map((r) => ({ name: r.name, change_text: changeText(r) }));
  const deltaNodes = deltas.length
    ? deltas.map((d) => el('li', { className: 'delta-item' }, [el('strong', { textContent: d.name }), el('span', { textContent: d.change_text })]))
    : [el('li', { className: 'note', textContent: t('noDeltas') })];
  renderBatch(roleEl('doctor', '#doctor-deltas'), deltaNodes);
}

function renderChat() {
  const log = CHAT_NODE.panel?.querySelector('#chat-log') ?? $('#chat-log');
  if (!log) return;
  const nodes = APP_STATE.chat.length
    ? APP_STATE.chat.map((m, i) => {
      const isAi = m.role === 'ai';
      return el('li', { className: `msg${isAi ? ' ai' : ''}` }, [
        el('span', { className: `tag${isAi ? ' ai' : ''}`, textContent: t(ROLE_KEYS[m.role] || 'rolePatient') }),
        el('p', { textContent: m.text }),
        el('div', { className: 'share-actions' }, [
          pinButtonNode(`chat-${i}`, m.text),
          isAi ? el('button', { type: 'button', className: 'listen', textContent: t('listen'), 'aria-label': t('listen'), dataset: { say: m.text } }) : null,
        ]),
      ]);
    })
    : [el('li', { className: 'msg' }, el('p', { textContent: t('empty') }))];
  renderBatch(log, nodes);
}

function distanceKm(lat1, lng1, lat2, lng2) {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLng = (lng2 - lng1) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function updateHospitalMap(target) {
  const mapEl = $('#hospital-map');
  const captionEl = $('#map-caption');
  const nearbyEl = $('#maps-nearby');
  const lat = Number(target?.lat ?? 23.0258);
  const lng = Number(target?.lng ?? 72.5714);
  const label = target?.label ?? 'India';
  const delta = 0.045;

  if (mapEl) {
    const bbox = `${(lng - delta).toFixed(4)},${(lat - delta).toFixed(4)},${(lng + delta).toFixed(4)},${(lat + delta).toFixed(4)}`;
    mapEl.src = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${encodeURIComponent(`${lat},${lng}`)}`;
  }
  if (captionEl) captionEl.textContent = t('showingOnMap', { name: label });
  if (nearbyEl) {
    const query = APP_STATE.userLocation
      ? `hospitals near ${APP_STATE.userLocation.lat.toFixed(4)},${APP_STATE.userLocation.lng.toFixed(4)}`
      : `hospitals in ${APP_STATE.filters.city === 'all' ? label : APP_STATE.filters.city}`;
    nearbyEl.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }
}

function locateUser() {
  const statusEl = $('#location-status');
  if (!navigator.geolocation) {
    if (statusEl) statusEl.textContent = t('locationDenied');
    return;
  }
  if (statusEl) statusEl.textContent = t('locating');
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      APP_STATE.userLocation = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      APP_STATE.filters.city = 'all';
      renderFilterOptions();
      if (statusEl) statusEl.textContent = t('locationReady');
      filterHospitals();
    },
    () => {
      if (statusEl) statusEl.textContent = t('locationDenied');
    },
    { enableHighAccuracy: false, timeout: 8000 },
  );
}

function filterHospitals() {
  const { city, specialty } = APP_STATE.filters;
  let list = HOSPITALS.filter((h) => (city === 'all' || h.city === city) && (specialty === 'all' || h.specialties.includes(specialty)));

  if (APP_STATE.userLocation) {
    const { lat, lng } = APP_STATE.userLocation;
    list = list
      .map((h) => ({ ...h, distance: distanceKm(lat, lng, h.lat, h.lng) }))
      .sort((a, b) => a.distance - b.distance);
  }

  const active = list.find((h) => h.id === APP_STATE.selectedHospitalId) ?? list[0] ?? null;
  if (active) APP_STATE.selectedHospitalId = active.id;

  const cards = list.map((h) => {
    const isSelected = active && h.id === active.id;
    const distBadge = Number.isFinite(h.distance)
      ? el('span', { className: 'pill in', textContent: t('kmAway', { d: h.distance.toFixed(1) }) })
      : null;
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${h.name} ${h.area} ${h.city}`)}`;
    return el('li', { className: `card hospital${isSelected ? ' selected' : ''}` }, [
      el('header', {}, [el('h3', { textContent: h.name }), distBadge]),
      el('p', { textContent: `${h.area}, ${h.city} · ${h.specialties.map((s) => t(SPECIALTY_KEYS[s])).join(', ')}` }),
      el('p', { className: 'note', textContent: t('accreditation') }),
      el('div', { className: 'hospital-actions' }, [
        el('button', {
          type: 'button',
          className: 'pin',
          textContent: t('showOnMap'),
          'aria-pressed': String(Boolean(isSelected)),
          'aria-label': `${t('showOnMap')}: ${h.name}`,
          dataset: { hospitalId: h.id },
        }),
        el('a', {
          className: 'btn-link secondary',
          href: mapsUrl,
          target: '_blank',
          rel: 'noopener noreferrer',
          textContent: t('directions'),
          'aria-label': `${t('directions')}: ${h.name}`,
        }),
      ]),
    ]);
  });

  renderBatch($('#hospital-grid'), cards);
  $('#hospital-empty').hidden = list.length > 0;
  if (active) {
    updateHospitalMap({ lat: active.lat, lng: active.lng, label: `${active.name}, ${active.city}` });
  } else if (APP_STATE.userLocation) {
    updateHospitalMap({ ...APP_STATE.userLocation, label: 'Your Location' });
  }
  console.debug('[hospitals] filter', { city, specialty, matches: list.length });
}

function renderAll() {
  renderRows();
  renderFilterOptions();
  renderDashboard();
  renderChat();
  filterHospitals();
}

function pinButtonNode(key, text) {
  const pressed = isPinned(key);
  return el('button', {
    type: 'button',
    className: 'pin',
    textContent: pressed ? t('pinnedBtn') : t('pin'),
    'aria-pressed': String(pressed),
    'aria-label': `${pressed ? t('pinnedBtn') : t('pin')}: ${text}`,
    dataset: { pinKey: key, pinText: text },
  });
}

// State transitions
function setLanguage(lang) {
  APP_STATE.lang = lang;
  console.debug('[lang] set', lang);
  applyStaticText();
  renderAll();
  announce(`${t('language')}: ${lang.toUpperCase()}`);
}

function setRole(role) {
  APP_STATE.role = role;
  console.debug('[role] set', role);
  $$('[data-role]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.role === role)));
  announce(t(ROLE_KEYS[role] || 'rolePatient'));

  // Completely remove inactive role containers from the live DOM/layout.
  const panelReport = $('#panel-report');
  ROLE_CONTAINERS.forEach((container, key) => {
    if (key === role) {
      container.hidden = false;
      if (container.parentElement !== panelReport) panelReport.appendChild(container);
    } else {
      container.hidden = true;
      if (container.parentElement) container.remove();
    }
  });

  // Strict Doctor isolation: Doctor view never shows Patient/Caregiver Care Chat or Upload UI.
  const isDoctor = role === 'doctor';
  if (CHAT_NODE.tab) CHAT_NODE.tab.hidden = isDoctor;
  if (CHAT_NODE.panel && CHAT_NODE.parent) {
    if (isDoctor) {
      CHAT_NODE.panel.hidden = true;
      if (CHAT_NODE.panel.parentElement) CHAT_NODE.panel.remove();
      if (APP_STATE.tab === 'chat') setTab('report');
    } else if (CHAT_NODE.panel.parentElement !== CHAT_NODE.parent) {
      CHAT_NODE.parent.insertBefore(CHAT_NODE.panel, $('#hospital-finder'));
    }
  }
  $('#upload-zone').hidden = Boolean(APP_STATE.shareToken) || isDoctor;
  renderDashboard();
}

function setTab(tab) {
  APP_STATE.tab = tab;
  console.debug('[tab] set', tab);
  $$('[role="tab"]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
  $$('[data-panel]').forEach((panel) => { panel.hidden = panel.dataset.panel !== tab; });
  if (tab === 'report') animateGauges();
}

function setLoading(isLoading, message = '') {
  APP_STATE.loading = isLoading;
  ['#explain', '#load-sample', '#add-row', '#file-input'].forEach((sel) => {
    const el = $(sel);
    if (el) el.disabled = isLoading;
  });
  const status = $('#file-status');
  if (isLoading) {
    status.replaceChildren(
      el('span', { className: 'spinner', 'aria-hidden': 'true' }),
      el('span', { textContent: message }),
    );
  }
}

function applyAnalyzedReport(report, sessionId = null, syncRows = false, tokens = null) {
  APP_STATE.sessionId = sessionId;
  APP_STATE.tokens = tokens;
  APP_STATE.report = report;
  APP_STATE.reports = report?.biomarkers ?? [];
  if (syncRows && APP_STATE.reports.length) {
    APP_STATE.rows = APP_STATE.reports.map((b) => ({
      key: b.key ?? '',
      name: b.name ?? '',
      result: String(b.result ?? ''),
      unit: b.unit ?? '',
      low: String(b.low ?? ''),
      high: String(b.high ?? ''),
      prev: b.prev == null ? '' : String(b.prev),
    }));
  }
  setTab('report');
  renderAll();
  $('#role-dashboard').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function buildLocalFallbackReport(biomarkers) {
  if (!biomarkers?.length) return structuredClone(SAMPLE_REPORT);
  const items = biomarkers.map((b, idx) => {
    const status = statusOf(b);
    const delta = b.prev == null ? null : Number((b.result - b.prev).toFixed(2));
    const change = delta == null ? 'No earlier value' : `${b.prev} -> ${b.result} (${delta > 0 ? '+' : ''}${delta}${b.unit ? ` ${b.unit}` : ''})`;
    const key = b.key || `row_${idx + 1}`;
    const sampleMatch = SAMPLE_REPORT.biomarkers.find((s) => s.key === key);
    return {
      key,
      name: b.name,
      result: b.result,
      unit: b.unit,
      low: b.low,
      high: b.high,
      prev: b.prev,
      status,
      gauge: Number(pctOf(b, b.result).toFixed(2)),
      prev_gauge: b.prev == null ? null : Number(pctOf(b, b.prev).toFixed(2)),
      zone_start: Number(pctOf(b, b.low).toFixed(2)),
      zone_width: Number((pctOf(b, b.high) - pctOf(b, b.low)).toFixed(2)),
      patient: sampleMatch?.patient ?? {
        en: T.en[`an_${key}`] ?? T.en.anGeneric,
        hi: T.hi[`an_${key}`] ?? T.hi.anGeneric,
        gu: T.gu[`an_${key}`] ?? T.gu.anGeneric,
      },
      doctor: { delta, change_text: change, flag: status === 'in' ? 'in' : 'out' },
    };
  });
  return {
    ...structuredClone(SAMPLE_REPORT),
    lang: APP_STATE.lang,
    biomarkers: items,
    patient: { summary: null, analogies: {} },
    caregiver: { checklist: { en: T.en.checks, hi: T.hi.checks, gu: T.gu.checks }, questions: [] },
  };
}

async function processManualEntry() {
  if (APP_STATE.loading) return;
  const biomarkers = parseRows(APP_STATE.rows);
  $('#form-error').textContent = biomarkers.length ? '' : t('needRows');
  if (!biomarkers.length) {
    console.debug('[explain] rejected: no valid rows');
    return;
  }

  setLoading(true, t('analyzingManual'));
  try {
    const res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ biomarkers, lang: APP_STATE.lang }),
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      if (res.status === 503 || data.error === 'MISSING_API_KEY') {
        applyAnalyzedReport(buildLocalFallbackReport(biomarkers), null, false);
        $('#file-status').textContent = t('fallbackNote');
        return;
      }
      $('#form-error').textContent = data.message || t('analysisError');
      $('#file-status').textContent = '';
      return;
    }

    applyAnalyzedReport(data.report, data.session_id, false, data.tokens ?? null);
    $('#file-status').textContent = t('analysisDone');
    console.debug('[explain] analyzed via API', { sessionId: data.session_id, biomarkers: data.report?.biomarkers?.length });
  } catch (err) {
    console.debug('[explain] API unavailable, falling back to SAMPLE_REPORT', err);
    applyAnalyzedReport(buildLocalFallbackReport(biomarkers), null, false);
    $('#file-status').textContent = t('fallbackNote');
  } finally {
    setLoading(false);
  }
}

function explainReport() {
  return processManualEntry();
}

function loadSample() {
  APP_STATE.rows = structuredClone(SAMPLE_ROWS);
  applyAnalyzedReport(structuredClone(SAMPLE_REPORT), null, false);
  $('#file-status').textContent = t('sampleLoaded');
}

function addRow() {
  APP_STATE.rows.push(blankRow());
  renderRows();
  $('#rows tr:last-child input')?.focus();
}

function removeRow(index) {
  APP_STATE.rows.splice(index, 1);
  renderRows();
}

async function handleFileUpload(file) {
  if (!file || APP_STATE.loading) return;
  const status = $('#file-status');
  const accepted = ['application/pdf', 'image/jpeg', 'image/png'];
  const validExt = /\.(pdf|jpe?g|png)$/i.test(file.name || '');
  if ((!accepted.includes(file.type) && !validExt) || file.size > 10 * 1024 * 1024) {
    status.textContent = t('fileRejected');
    console.debug('[upload] rejected', file.type, file.size);
    return;
  }

  $('#form-error').textContent = '';
  setLoading(true, t('analyzingFile'));
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('lang', APP_STATE.lang);

    const res = await fetch('/api/analyze', { method: 'POST', body: formData });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      if (res.status === 503 || data.error === 'MISSING_API_KEY') {
        APP_STATE.rows = structuredClone(SAMPLE_ROWS);
        applyAnalyzedReport(structuredClone(SAMPLE_REPORT), null, false);
        status.textContent = `${file.name} — ${t('fallbackNote')}`;
        return;
      }
      status.textContent = data.message || t('analysisError');
      return;
    }

    applyAnalyzedReport(data.report, data.session_id, true, data.tokens ?? null);
    status.textContent = `${file.name} — ${t('analysisDone')}`;
    console.debug('[upload] analyzed via API', { sessionId: data.session_id, file: file.name });
  } catch (err) {
    console.debug('[upload] API unavailable, falling back to SAMPLE_REPORT', err);
    APP_STATE.rows = structuredClone(SAMPLE_ROWS);
    applyAnalyzedReport(structuredClone(SAMPLE_REPORT), null, false);
    status.textContent = `${file.name} — ${t('fallbackNote')}`;
  } finally {
    setLoading(false);
  }
}

function handleFile(file) {
  return handleFileUpload(file);
}

function togglePinQuestion(button) {
  const { pinKey: key, pinText: text } = button.dataset;
  const index = APP_STATE.pinnedQuestions.findIndex((p) => p.key === key);
  const nowPinned = index < 0;
  if (nowPinned) APP_STATE.pinnedQuestions.push({ key, text });
  else APP_STATE.pinnedQuestions.splice(index, 1);

  const roots = [document, ...ROLE_CONTAINERS.values(), CHAT_NODE.panel].filter(Boolean);
  roots.forEach((root) => {
    root.querySelectorAll('[data-pin-key]').forEach((btn) => {
      if (btn.dataset.pinKey === key) {
        btn.setAttribute('aria-pressed', String(nowPinned));
        btn.textContent = nowPinned ? t('pinnedBtn') : t('pin');
      }
    });
  });
  console.debug('[pin] toggled', key, 'pinned:', APP_STATE.pinnedQuestions.length);
}

async function askAiHelper() {
  const input = CHAT_NODE.panel?.querySelector('#chat-input') ?? $('#chat-input');
  const askBtn = CHAT_NODE.panel?.querySelector('#ask-ai') ?? $('#ask-ai');
  const statusEl = CHAT_NODE.panel?.querySelector('#chat-ai-status') ?? $('#chat-ai-status');
  const text = input?.value.trim().slice(0, 500) || '';
  if (!text) {
    input?.focus();
    return;
  }
  const role = APP_STATE.sharedRole ?? (CHAT_NODE.panel?.querySelector('#chat-role') ?? $('#chat-role')).value;
  APP_STATE.chat.push({ role, text });
  input.value = '';
  renderChat();

  if (askBtn) askBtn.disabled = true;
  if (statusEl) statusEl.textContent = t('aiThinking');

  try {
    if (APP_STATE.shareToken || APP_STATE.sessionId) {
      const syncBody = APP_STATE.shareToken
        ? { token: APP_STATE.shareToken, role, text }
        : { session_id: APP_STATE.sessionId, role, text };
      await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(syncBody),
      }).catch(() => {});
    }

    const res = await fetch('/api/chat/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        session_id: APP_STATE.sessionId,
        token: APP_STATE.shareToken,
        text,
        lang: APP_STATE.lang,
        biomarkers: APP_STATE.reports,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.message?.text) {
      APP_STATE.chat.push({ role: 'ai', text: data.message.text });
    } else {
      APP_STATE.chat.push({ role: 'ai', text: t('aiFallback') });
    }
  } catch (err) {
    console.debug('[chat-ai] unavailable, using calm fallback', err);
    APP_STATE.chat.push({ role: 'ai', text: t('aiFallback') });
  } finally {
    if (askBtn) askBtn.disabled = false;
    if (statusEl) statusEl.textContent = '';
    renderChat();
  }
}

async function postChat(event) {
  event.preventDefault();
  const input = $('#chat-input');
  const text = input.value.trim().slice(0, 500);
  if (!text) return;
  const role = APP_STATE.sharedRole ?? $('#chat-role').value;
  APP_STATE.chat.push({ role, text });
  console.debug('[chat] messages', APP_STATE.chat.length);
  input.value = '';
  renderChat();
  input.focus();

  if (APP_STATE.shareToken || APP_STATE.sessionId) {
    try {
      const body = APP_STATE.shareToken
        ? { token: APP_STATE.shareToken, role, text }
        : { session_id: APP_STATE.sessionId, role, text };
      await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    } catch (err) {
      console.debug('[chat] sync skipped', err);
    }
  }
}

let cachedVoices = [];
function refreshVoices() {
  if ('speechSynthesis' in window) {
    cachedVoices = window.speechSynthesis.getVoices() || [];
  }
}
if ('speechSynthesis' in window) {
  refreshVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
}

const SOFT_VOICE_RE = /natural|neural|online|dhwani|swara|kalpana|shruti|heera|neerja|google|female|aria|jenny/i;

function pickSoftVoice(langPrefix) {
  refreshVoices();
  const matches = cachedVoices.filter((v) => v.lang?.toLowerCase().startsWith(langPrefix));
  if (!matches.length) return null;
  return matches.find((v) => SOFT_VOICE_RE.test(v.name)) || matches[0];
}

// Phonetic Gujarati -> Devanagari fallback when a browser lacks a native Gujarati TTS voice.
function gujaratiToDevanagari(text) {
  return Array.from(text).map((ch) => {
    const code = ch.charCodeAt(0);
    if (code >= 0x0AE6 && code <= 0x0AEF) return String(code - 0x0AE6);
    if (code === 0x0AF0) return '.';
    if (code >= 0x0A81 && code <= 0x0AE3) return String.fromCharCode(code - 0x0180);
    return ch;
  }).join('');
}

function stopActiveAudio() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  if (APP_STATE.speakTimer) {
    clearTimeout(APP_STATE.speakTimer);
    APP_STATE.speakTimer = null;
  }
  if (APP_STATE.activeAudio) {
    APP_STATE.activeAudio.pause();
    APP_STATE.activeAudio = null;
  }
  if (APP_STATE.activeAudioUrl) {
    URL.revokeObjectURL(APP_STATE.activeAudioUrl);
    APP_STATE.activeAudioUrl = null;
  }
  if (APP_STATE.speaking) setSpeaking(APP_STATE.speaking, false);
}

async function speakText(text, button) {
  const wasSpeaking = APP_STATE.speaking === button;
  stopActiveAudio();
  if (wasSpeaking) return;

  const langCode = APP_STATE.lang;
  APP_STATE.speaking = button;
  setSpeaking(button, true);

  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang: langCode }),
    });
    if (res.ok) {
      const blob = await res.blob();
      if (APP_STATE.speaking !== button) return;
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      APP_STATE.activeAudio = audio;
      APP_STATE.activeAudioUrl = url;
      audio.onended = () => {
        if (APP_STATE.activeAudio === audio) stopActiveAudio();
      };
      audio.onerror = () => {
        if (APP_STATE.activeAudio === audio) stopActiveAudio();
      };
      await audio.play();
      console.debug('[tts] native server audio playing', { langCode, bytes: blob.size });
      return;
    }
  } catch (err) {
    console.debug('[tts] server audio unavailable, using browser fallback', err);
  }

  if (!('speechSynthesis' in window)) {
    setSpeaking(button, false);
    return;
  }
  const synth = window.speechSynthesis;
  let spokenText = text;
  let targetLang = LANG_TAGS[langCode] || 'en-IN';
  let voice = pickSoftVoice(langCode);

  if (langCode === 'gu' && !voice) {
    const hiVoice = pickSoftVoice('hi');
    if (hiVoice) {
      voice = hiVoice;
      targetLang = hiVoice.lang || 'hi-IN';
      spokenText = gujaratiToDevanagari(text);
    }
  }

  const utterance = new SpeechSynthesisUtterance(spokenText);
  utterance.lang = targetLang;
  if (voice) utterance.voice = voice;
  utterance.rate = 0.88;
  utterance.pitch = 1.02;
  utterance.volume = 0.82;
  utterance.onstart = () => setSpeaking(button, true);
  utterance.onend = () => { APP_STATE.activeUtterance = null; setSpeaking(button, false); };
  utterance.onerror = () => { APP_STATE.activeUtterance = null; setSpeaking(button, false); };
  APP_STATE.activeUtterance = utterance;

  APP_STATE.speakTimer = setTimeout(() => {
    APP_STATE.speakTimer = null;
    synth.speak(utterance);
  }, 45);
}

function setSpeaking(button, on) {
  button.classList.toggle('speaking', on);
  if (!on && APP_STATE.speaking === button) APP_STATE.speaking = null;
}

let lastFocusedBeforeModal = null;

function closeVisitBrief() {
  const modal = $('#visit-brief-modal');
  if (modal?.open) modal.close();
  lastFocusedBeforeModal?.focus?.();
  lastFocusedBeforeModal = null;
}

function exportVisitBrief() {
  lastFocusedBeforeModal = document.activeElement;
  const flagged = APP_STATE.reports.filter((r) => statusOf(r) !== 'in');
  $('#brief-date').textContent = t('briefFor', { d: new Date().toLocaleDateString(LANG_TAGS[APP_STATE.lang]) });
  const rows = flagged.length
    ? flagged.map((r) => el('tr', {}, [
      el('td', { textContent: r.name }),
      el('td', { textContent: `${r.result} ${r.unit}`.trim() }),
      el('td', { textContent: `${r.low}–${r.high}` }),
      el('td', { textContent: t(STATUS[statusOf(r)].key) }),
    ]))
    : [el('tr', {}, el('td', { colSpan: 4, textContent: t('noFlags') }))];
  renderBatch($('#brief-flagged'), rows);
  renderPinsList($('#brief-questions'));
  const modal = $('#visit-brief-modal');
  modal.showModal();
  $('#close-brief')?.focus?.();
  console.debug('[brief] opened', { flagged: flagged.length, pinned: APP_STATE.pinnedQuestions.length });
}

async function copyShareLink(role, button) {
  const token = APP_STATE.tokens?.[role];
  const url = token
    ? `${window.location.origin}/?token=${encodeURIComponent(token)}`
    : `${window.location.origin}/?demo_role=${encodeURIComponent(role)}`;
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url);
  } catch (err) {
    console.debug('[share] clipboard fallback', err);
  }
  const origKey = role === 'patient' ? 'copyPatientLink' : 'copyDoctorLink';
  button.textContent = t('copied');
  setTimeout(() => { button.textContent = t(origKey); }, 2000);
  console.debug('[share] link ready', { role, tokenized: Boolean(token) });
}

async function purgeSessionData() {
  if (!confirm(t('confirmDelete'))) return;
  stopActiveAudio();
  if (APP_STATE.shareToken) {
    try {
      await fetch(`/api/shared/${encodeURIComponent(APP_STATE.shareToken)}`, { method: 'DELETE' });
    } catch (err) {
      console.debug('[purge] shared delete failed', err);
    }
  } else if (APP_STATE.sessionId) {
    try {
      await fetch(`/api/session/${encodeURIComponent(APP_STATE.sessionId)}`, { method: 'DELETE' });
    } catch (err) {
      console.debug('[purge] server delete failed', err);
    }
  }
  Object.assign(APP_STATE, {
    sessionId: null,
    tokens: null,
    shareToken: null,
    sharedRole: null,
    rows: [blankRow()],
    report: null,
    reports: [],
    checklist: {},
    pinnedQuestions: [],
    chat: [],
    filters: { city: 'all', specialty: 'all' },
    userLocation: null,
    selectedHospitalId: null,
    speaking: null,
  });
  try {
    window.localStorage?.clear();
    window.sessionStorage?.clear();
  } catch (err) {
    console.debug('[purge] browser storage clear skipped', err);
  }
  $('#role-switch').hidden = false;
  $('#role-badge').hidden = true;
  $('#file-input').value = '';
  $('#file-status').textContent = t('deleted');
  $('#form-error').textContent = '';
  setRole('patient');
  const chatRole = CHAT_NODE.panel?.querySelector('#chat-role') ?? $('#chat-role');
  if (chatRole) chatRole.disabled = false;
  setTab('report');
  renderAll();
  console.debug('[purge] session data cleared');
}

function togglePolicy() {
  const popover = $('#policy-popover');
  popover.hidden = !popover.hidden;
  $('#policy-toggle').setAttribute('aria-expanded', String(!popover.hidden));
}

// Wiring
function bindEvents() {
  $('#role-switch').addEventListener('click', (e) => {
    const button = e.target.closest('[data-role]');
    if (button) setRole(button.dataset.role);
  });
  $$('[role="tab"]').forEach((tab) => tab.addEventListener('click', () => setTab(tab.dataset.tab)));
  $('#lang-select').addEventListener('change', (e) => setLanguage(e.target.value));
  $('#policy-toggle').addEventListener('click', togglePolicy);
  $('#delete-data').addEventListener('click', purgeSessionData);

  const dropzone = $('#dropzone');
  $('#file-input').addEventListener('change', (e) => handleFileUpload(e.target.files[0]));
  dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('over'); });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('over'));
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('over');
    handleFileUpload(e.dataTransfer.files[0]);
  });

  $('#load-sample').addEventListener('click', loadSample);
  $('#add-row').addEventListener('click', addRow);
  $('#explain').addEventListener('click', processManualEntry);
  $('#rows').addEventListener('input', (e) => {
    const { idx, field } = e.target.dataset;
    if (idx !== undefined) APP_STATE.rows[idx][field] = e.target.value;
  });
  $('#rows').addEventListener('click', (e) => {
    const button = e.target.closest('[data-remove]');
    if (button) removeRow(Number(button.dataset.remove));
  });

  const debouncedFilterHospitals = debounce(filterHospitals, 200);
  $('#city-filter').addEventListener('change', (e) => { APP_STATE.filters.city = e.target.value; APP_STATE.selectedHospitalId = null; debouncedFilterHospitals(); });
  $('#specialty-filter').addEventListener('change', (e) => { APP_STATE.filters.specialty = e.target.value; APP_STATE.selectedHospitalId = null; debouncedFilterHospitals(); });
  $('#locate-me')?.addEventListener('click', locateUser);
  $('#hospital-grid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-hospital-id]');
    if (!btn) return;
    APP_STATE.selectedHospitalId = btn.dataset.hospitalId;
    filterHospitals();
  });
  $('#chat-form').addEventListener('submit', postChat);
  $('#ask-ai')?.addEventListener('click', askAiHelper);
  $('#checklist').addEventListener('change', (e) => {
    APP_STATE.checklist[e.target.dataset.check] = e.target.checked;
    console.debug('[checklist] item', e.target.dataset.check, e.target.checked);
  });

  $('#patient-export-brief').addEventListener('click', exportVisitBrief);
  $('#export-brief').addEventListener('click', exportVisitBrief);
  $('#patient-copy-doctor-link').addEventListener('click', (e) => copyShareLink('doctor', e.currentTarget));
  $('#copy-patient-link').addEventListener('click', (e) => copyShareLink('patient', e.currentTarget));
  $('#copy-doctor-link').addEventListener('click', (e) => copyShareLink('doctor', e.currentTarget));
  $('#print-brief').addEventListener('click', () => window.print());
  $('#close-brief').addEventListener('click', closeVisitBrief);
  $('#visit-brief-modal').addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeVisitBrief();
      return;
    }
    if (e.key !== 'Tab') return;
    const focusables = [...$('#visit-brief-modal').querySelectorAll('button, [href], input, select, [tabindex]:not([tabindex="-1"])')]
      .filter((node) => !node.disabled);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#policy-popover').hidden) {
      togglePolicy();
      $('#policy-toggle')?.focus();
    }
  });

  document.addEventListener('click', (e) => {
    const say = e.target.closest('[data-say]');
    if (say) return speakText(say.dataset.say, say);
    const pin = e.target.closest('[data-pin-key]');
    if (pin) togglePinQuestion(pin);
  });
}

async function initApp() {
  bindEvents();
  initRoleContainers();
  const params = new URLSearchParams(window.location.search);
  const token = params.get('token');
  const demoRole = params.get('demo_role');

  if (token) {
    $('#upload-zone').hidden = true;
    $('#role-switch').hidden = true;
    $('#role-badge').hidden = false;
    try {
      const res = await fetch(`/api/shared/${encodeURIComponent(token)}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        APP_STATE.report = null;
        APP_STATE.reports = [];
        setRole('patient');
        setTab('report');
        setLanguage('en');
        $('#role-badge').textContent = t('linkExpired');
        roleEl('patient', '#patient-summary').textContent = t('linkExpired');
        return;
      }
      APP_STATE.shareToken = token;
      APP_STATE.sharedRole = data.role;
      APP_STATE.report = data.report;
      APP_STATE.reports = data.report?.biomarkers ?? data.report?.doctor?.triage ?? [];
      APP_STATE.chat = data.chat ?? [];
      APP_STATE.tokens = data.tokens ?? null;
      $('#chat-role').value = data.role;
      $('#chat-role').disabled = true;
      setRole(data.role);
      setTab('report');
      setLanguage(data.report?.lang ?? 'en');
      console.debug('[init] Shared view ready', { role: data.role });
      return;
    } catch (err) {
      console.debug('[init] Shared token fetch failed', err);
      $('#role-badge').textContent = t('linkExpired');
      return;
    }
  }

  APP_STATE.report = structuredClone(SAMPLE_REPORT);
  APP_STATE.reports = APP_STATE.report.biomarkers;
  const initialRole = ['patient', 'caregiver', 'doctor'].includes(demoRole) ? demoRole : 'patient';
  setRole(initialRole);
  setTab('report');
  setLanguage('en');
  console.debug('[init] ClearCare Bridge ready', { reports: APP_STATE.reports.length, role: initialRole });
}

initApp();
