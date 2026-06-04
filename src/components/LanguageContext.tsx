import React, { createContext, useContext, useState, useEffect } from 'react';

export type LanguageCode = 'en' | 'mr' | 'hi';

export interface Language {
  code: LanguageCode;
  name: string;
  flag: string;
}

export const LANGUAGES: Language[] = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'mr', name: 'मराठी', flag: '🇮🇳' },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' }
];

const TRANSLATIONS: Record<LanguageCode, Record<string, string>> = {
  en: {
    // Header & Hero Labels
    slogan: 'Smart Road Infrastructure Management System',
    activeRepairs: 'Active Repairs',
    citizenPortal: 'Citizen Portal',
    municipalInspector: 'Municipal Inspector',
    contractorSpace: 'Contractor Space',
    terminalSwitched: 'Terminal Switched',
    terminalSwitchedDesc: 'Switched view mode to {role}.',

    // KPI Badges
    kpiEfficiency: 'KPI Efficiency',
    avgPavingTime: 'Avg Paving Repair Time',
    daysTarget: 'Days Target',
    aiPipeline: 'Live AI Preprocessing Pipeline',
    gridCoordinatesOk: 'GRID-COORDINATES INGESTION OK',
    crewsRating: 'Crews Rating',
    pavementFixIndex: 'Pavement Fix Index',
    resolved: 'Resolved',
    confidenceLabel: 'Confidence',

    // RoleSelector Headers
    metropolitanSecurity: 'METROPOLITAN SECURITY CONTROL',
    aesActive: 'AES-256 ACTIVE',
    securitySlogan: 'Dual-State Cryptographic Sign Enabled',
    securityDesc: 'Admin validation, Contractor dispatches, and work order entries are locked behind security gates.',
    roleLocksOperational: 'Role Locks Operational',
    securityClearanceRequired: 'Secure Terminal Clearance Required',
    accessVerified: 'ACCESS VERIFIED',
    encrypted: 'ENCRYPTED',
    accessGranted: 'ACCESS GRANTED! REDIRECTING TERMINAL...',
    invalidPin: 'INVALID MATCH CODE. RE-ENTER CREDENTIAL PIN.',
    hintCode: 'HINT CODE',

    // Citizen Form inputs & buttons
    reportHazardTitle: 'Report Pavement Hazard',
    reportHazardDesc: 'Our YOLOv8 Computer Vision immediately classifies damage type, tags spatial latitude/longitude coordinates & estimates severity.',
    pavementPhoto: 'Pavement Photo',
    uploadPhotoDesc: 'Drop base64 image or capture real-time pothole condition.',
    orSelectSample: 'Or Select High-Def Damage Sample:',
    detectionOverlays: 'Neural AI Object Detection Overlays',
    damageClassified: 'DAMAGE CLASSIFIED',
    severityMeter: 'Severity Meter Level:',
    estimatedPriority: 'ESTIMATED DISPATCH PRIORITY:',
    detailsExplanation: 'AI Analysis & Recommendations:',
    reCheckAI: 'Re-Analyze AI Model',
    hazardTitle: 'Hazard Title',
    hazardTitlePlaceholder: 'e.g. Deep Pothole outside ZP High School',
    additionalContext: 'Additional Context / Sighting Details',
    contextPlaceholder: 'Describe depth of deformation, water stagnation, or nearby landmarks...',
    reporterDetails: 'Your Reporter Identity Details',
    fullName: 'Full Name',
    fullNamePlaceholder: 'e.g. Ramesh Deshmukh',
    emailContact: 'Email Contact',
    emailContactPlaceholder: 'e.g. ramesh@gmail.com',
    gpsCoordinates: 'GPS Spatial Coordinates',
    gpsLocked: 'GPS coordinates automatic locked based on GIS Map click.',
    latLongLabel: 'LATITUDE & LONGITUDE:',
    cityLabel: 'CITY:',
    addressLabel: 'ESTIMATED WORK ADDRESS:',
    submitReportBtn: 'Submit Certified Damage Report',
    submittingBtn: 'Registering Pavement Inquest...',

    // GIS Map Panels & Legends
    gisTitle: 'Metropolitan Pavement GIS Live Index',
    gisSlogan: 'High-resolution earth mapping on live Parbhani Sector',
    gisRealEarth: 'Real Earth',
    gisVector: 'Vector',
    gisStandard: 'Standard',
    gisSatellite: 'Satellite',
    gpsAccuracy: 'Accuracy',
    heatToggle: 'Heat',
    noHeatToggle: 'No Heat',
    pinToggle: 'Pin',
    pinModeActive: 'Map Click',
    regionLabel: 'REGION: PARBHANI MH, IN',
    streamLatency: 'Stream Latency',
    layedHotMix: 'Layed Hot-Mix',
    triageNode: 'Triage Node',
    activeCrew: 'Active Crew',

    // Chatbot Help
    aiCopilotHeader: 'Margakshat AI Municipal Copilot',
    copilotDesc: 'Parbhani Smart Ward Virtual Assistant',
    copilotWelcome: 'Welcome! I am your Margakshat AI assistant. Ask me anything about pothole maintenance, reporting rules, or repair timelines in Parbhani.',
    copilotPlaceholder: 'Type your governance query...',
    sendingBtn: 'Sending...',

    // Discussions Forum
    cooperativeForum: 'Public Infrastructure Discussion Forum',
    forumDesc: 'Upvote high-priority grievances and request direct municipal intervention for neighborhoods.',
    activeDiscussion: 'Active Local Discussions',
    noDiscussions: 'No interactive complaints matching. Submit a report to begin a town hall discussion.',
    commentsLabel: 'Comments',
    noCommentsYet: 'No comments left yet. Be the first to advise coordinates!',
    leaveComment: 'Leave a Social Public Commentary',
    postCommentBtn: 'Post Public Commentary',
    upvoteCount: 'Upvotes',

    // Admin Inspector Workspace
    municipalTerminal: 'Municipal Inspector Workspace Command',
    inspectorDetails: 'Official oversight to audit citizens complaints, tag severity scores & deploy contractors.',
    totalHazards: 'Total Hazards Listed',
    triagePending: 'Pending Triage',
    verifyAccept: 'Verify & Dispatched',
    rejectGrievance: 'Reject Report',
    priorityLow: 'Low',
    priorityMedium: 'Medium',
    priorityHigh: 'High',
    assignContractor: 'Assign Contractor',
    selectContractor: 'Select Dispatch Crew',
    deployCrewBtn: 'Deploy Crew',
    inspectionConfirmed: 'Verification Confirmed',

    // Contractor Portal
    pavingContractorPortal: 'Pavement Contractor Portal Workspace',
    workOrdersCount: 'Work Orders Assigned',
    viewTaskLogs: 'View Task Workloads & Update Live Repair Telemetry.',
    startRepairWork: 'Start Crew Repair Work',
    repairedNotes: 'Repayment / Paving Work Details',
    repairedNotesPlaceholder: 'Explain the amount of gravel laid, materials used (hot-mix/cold asphalt), and crew members deployed...',
    markFinishedBtn: 'Post Repaired Telemetry',
    uploadFinishedPhoto: 'Upload Repair Finish Photo (Optional)',
    afterWorkCompleted: 'Status: Repaired',
    inProgressStatus: 'Status: In Progress',

    // Notifications & Messages
    reportSubmittedSuccess: 'Pavement hazard successfully registered.',
    commentPostedSuccess: 'Successfully posted your comment to the forum.',
    contractorAssignedSuccess: 'Successfully assigned paving crew to resolve segment.',
    workStartedNotification: 'Service deployment initialized successfully.',
    repairedFinishedSuccess: 'Marked segment as fully Repaired.'
  },
  mr: {
    // Header & Hero Labels
    slogan: 'स्मार्ट रस्ते पायाभूत सुविधा व्यवस्थापन प्रणाली',
    activeRepairs: 'सक्रिय दुरुस्ती',
    citizenPortal: 'नागरिक पोर्टल',
    municipalInspector: 'महानगरपालिका निरीक्षक',
    contractorSpace: 'कंत्राटदार विभाग',
    terminalSwitched: 'टर्मिनल बदलले',
    terminalSwitchedDesc: 'पहाण्याचा मोड {role} वर बदलला आहे.',

    // KPI Badges
    kpiEfficiency: 'पायाभूत कार्यक्षमता',
    avgPavingTime: 'सरासरी दुरुस्ती वेळ',
    daysTarget: 'दिवसांचे उद्दिष्ट',
    aiPipeline: 'थेट एआय पूर्वप्रक्रिया पाइपलाइन',
    gridCoordinatesOk: 'नकाशा ग्रिड समन्वय यशस्वी',
    crewsRating: 'पथक कार्यक्षमता दर',
    pavementFixIndex: 'रस्ता दुरुस्ती निर्देशांक',
    resolved: 'निराकरण झाले',
    confidenceLabel: 'अचूकता विश्वास',

    // RoleSelector Headers
    metropolitanSecurity: 'महानगर सुरक्षा नियंत्रण विभाग',
    aesActive: 'एईएस-२५६ सुरक्षा सक्रिय',
    securitySlogan: 'दुहेरी-स्थिती क्रिप्टोग्राफिक स्वाक्षरी सक्षम',
    securityDesc: 'प्रशासक पडताळणी, कंत्राटदार नियुक्त्या आणि मुख्य आदेश सुरक्षा गेटमागे सुरक्षित आहेत.',
    roleLocksOperational: 'रोल लॉक कार्यरत आहेत',
    securityClearanceRequired: 'सुरक्षित टर्मिनल प्रवेश आवश्यक',
    accessVerified: 'प्रवेश सत्यापित',
    encrypted: 'सुरक्षित कूटबद्ध',
    accessGranted: 'प्रवेश मंजूर! टर्मिनल उघडत आहे...',
    invalidPin: 'अवैध पिन कोड. कृपया पुन्हा अचूक पिन टाका.',
    hintCode: 'इशारा कोड',

    // Citizen Form inputs & buttons
    reportHazardTitle: 'रस्ता बिघाड / खड्ड्याची नोंद करा',
    reportHazardDesc: 'आमची YOLOv8 संगणकीय दृष्टी प्रणाली आपोआप बिघाडाचा प्रकार शोधून, भौगोलिक माहिती नोंदवते आणि गांभीर्य मोजते.',
    pavementPhoto: 'खड्ड्याचा फोटो',
    uploadPhotoDesc: 'येथे फोटो ड्रॅग करा किंवा थेट कॅमेऱ्याने फोटो घ्या.',
    orSelectSample: 'किंवा खालीलपैकी एक नमुना निवडा:',
    detectionOverlays: 'न्यूरल एआय बिघाड ओळखण्याची प्रणाली',
    damageClassified: 'बिघाड ओळखला गेला',
    severityMeter: 'गांभीर्य पातळी स्तर:',
    estimatedPriority: 'संभाव्य रस्ता दुरुस्ती प्राधान्य:',
    detailsExplanation: 'एआय पडताळणी विश्लेषण आणि शिफारसी:',
    reCheckAI: 'एआय मॉडेल पुन्हा चालवा',
    hazardTitle: 'खड्ड्याचे/बिघाडाचे नाव',
    hazardTitlePlaceholder: 'उदा. जिल्हा परिषद हायस्कूल जवळील खोल खड्डा',
    additionalContext: 'अतिरिक्त माहिती आणि तपशील',
    contextPlaceholder: 'ख खोली, पाणी साचले आहे का, किंवा जवळील वैशिष्ट्ये सांगा...',
    reporterDetails: 'आपली वैयक्तिक माहिती',
    fullName: 'पूर्ण नाव',
    fullNamePlaceholder: 'उदा. रमेश देशमुख',
    emailContact: 'ईमेल संपर्क',
    emailContactPlaceholder: 'उदा. ramesh@gmail.com',
    gpsCoordinates: 'जीपीएस स्थान समन्वय',
    gpsLocked: 'नकाशावर क्लिक करताच जीपीएस स्थान आपोआप लॉक केले गेले.',
    latLongLabel: 'अक्षांश आणि रेखांश:',
    cityLabel: 'शहर:',
    addressLabel: 'अंदाजे कार्यालयीन पत्ता:',
    submitReportBtn: 'प्रमाणित दुरुस्ती अहवाल नोंदवा',
    submittingBtn: 'नोंदणी होत आहे...',

    // GIS Map Panels & Legends
    gisTitle: 'महानगर रस्ते भौगोलिक माहिती प्रणाली (GIS)',
    gisSlogan: 'परभणी शहरातील थेट रस्ते नकाशा व्यवस्थापन',
    gisRealEarth: 'थेट पृथ्वी',
    gisVector: 'वेक्टर नकाशा',
    gisStandard: 'सामान्य',
    gisSatellite: 'उपग्रह मार्ग',
    gpsAccuracy: 'अचूकता',
    heatToggle: 'उष्णता नकाशा',
    noHeatToggle: 'बंद करा',
    pinToggle: 'पिन सेट करा',
    pinModeActive: 'नकाशा क्लिक',
    regionLabel: 'प्रदेश: परभणी, महाराष्ट्र',
    streamLatency: 'थेट माहिती वेग',
    layedHotMix: 'डामर टाकले',
    triageNode: 'नियोजित बिघाड',
    activeCrew: 'कार्यरत पथक',

    // Chatbot Help
    aiCopilotHeader: 'मार्गक्षत एआय महानगरपालिका सहाय्यक',
    copilotDesc: 'परभणी स्मार्ट वॉर्ड व्हर्च्युअल सहाय्यक',
    copilotWelcome: 'स्वागत आहे! मी आपला मार्गक्षत एआय सहाय्यक आहे. परभणीमधील खड्डे दुरुस्ती नियम, वेळापत्रक किंवा अडचणींविषयी विचारा.',
    copilotPlaceholder: 'आपला प्रश्न लिहा...',
    sendingBtn: 'पाठवत आहे...',

    // Discussions Forum
    cooperativeForum: 'सार्वजनिक रस्ते चर्चा मंच',
    forumDesc: 'तुमच्या भागातील महत्त्वाच्या समस्यांवर मतदान करा आणि जलद पालिका कारवायीची मागणी करा.',
    activeDiscussion: 'परभणी परिसरातील सक्रिय चर्चा',
    noDiscussions: 'कोणतीही चर्चा शोधली नाही. पहिली चर्चा सुरू करण्यासाठी नवीन अहवाल दाखल करा.',
    commentsLabel: 'टिप्पण्या / चर्चा नोंद',
    noCommentsYet: 'अद्याप एकही टिप्पणी नाही. पहिली टिप्पणी लिहून मार्गदर्शन करा!',
    leaveComment: 'लोकाभिमुख सार्वजनिक टिप्पणी लिहा',
    postCommentBtn: 'सार्वजनिक टिप्पणी पोस्ट करा',
    upvoteCount: 'मते',

    // Admin Inspector Workspace
    municipalTerminal: 'पालिकेचे मुख्य नियंत्रण टर्मिनल',
    inspectorDetails: 'नागरिकांच्या तक्रारींचे मूल्यांकन करणे, गांभीर्य निश्चित करणे आणि त्वरित दुरुस्ती आदेश जारी करणे.',
    totalHazards: 'एकूण नोंदवलेले रस्ते खड्डे',
    triagePending: 'पडताळणी प्रलंबित',
    verifyAccept: 'सत्यापित आणि पाठवा',
    rejectGrievance: 'तक्रार नाकारा',
    priorityLow: 'कमी',
    priorityMedium: 'मध्यम',
    priorityHigh: 'उच्च',
    assignContractor: 'कंत्राटदार नियुक्त करा',
    selectContractor: 'कार्यरत दुरुस्ती पथक निवडा',
    deployCrewBtn: 'पथक तैनात करा',
    inspectionConfirmed: 'पडताळणी पूर्ण झाली',

    // Contractor Portal
    pavingContractorPortal: 'रस्ते कंत्राटदार वर्कस्पेस',
    workOrdersCount: 'दिलेले दुरुस्ती आदेश',
    viewTaskLogs: 'दुरुस्तीचे काम पहा आणि कामाचे लाइव्ह अपडेट पालिकेकडे पाठवा.',
    startRepairWork: 'दुरुस्तीचे काम सुरू करा',
    repairedNotes: 'काम पूर्ण झाल्याची माहिती आणि वापरलेले साहित्य',
    repairedNotesPlaceholder: 'किती प्रमाणात डामर टाकले गेले, वापरण्यात आलेली रसायने आणि कामगार यांची माहिती लिहा...',
    markFinishedBtn: 'पूर्ण काम अहवाल रवाना करा',
    uploadFinishedPhoto: 'काम पूर्ण झालेल्या रस्त्याचा फोटो जोडा (पर्यायी)',
    afterWorkCompleted: 'स्थिती: पूर्ण दुरुस्त',
    inProgressStatus: 'स्थिती: काम सुरू आहे',

    // Notifications & Messages
    reportSubmittedSuccess: 'रस्ता खड्ड्याचा अहवाल यशस्वीरित्या नोंदवला गेला.',
    commentPostedSuccess: 'चर्चा मंचावर तुमची टिप्पणी यशस्वीरित्या पोस्ट केली गेली.',
    contractorAssignedSuccess: 'दुरुस्तीसाठी कंत्राटदार यशस्वीरित्या नियुक्त करण्यात आला.',
    workStartedNotification: 'दुरुस्तीचे काम यशस्वीरित्या सुरू केले गेले आहे.',
    repairedFinishedSuccess: 'रस्ते काम पूर्ण झाले असून दुरुस्त म्हणून चिन्हांकित केले गेले.'
  },
  hi: {
    // Header & Hero Labels
    slogan: 'स्मार्ट सड़क बुनियादी ढांचा प्रबंधन प्रणाली',
    activeRepairs: 'सक्रिय मरम्मत',
    citizenPortal: 'नागरिक पोर्टल',
    municipalInspector: 'नगर निगम निरीक्षक',
    contractorSpace: 'ठेकेदार अनुभाग',
    terminalSwitched: 'टर्मिनल बदला',
    terminalSwitchedDesc: 'देखने का मोड {role} पर बदला गया है.',

    // KPI Badges
    kpiEfficiency: 'कौशल दक्षता',
    avgPavingTime: 'औसत मरम्मत समय',
    daysTarget: 'लक्ष्य दिन',
    aiPipeline: 'लाइव एआई प्री-प्रोसेसिंग पाइपलाइन',
    gridCoordinatesOk: 'नक्शा ग्रिड अक्षांश लॉक',
    crewsRating: 'कर्मचारी कार्यक्षमता रेटिंग',
    pavementFixIndex: 'सड़क सुधार सूचकांक',
    resolved: 'समाधान हुआ',
    confidenceLabel: 'सटीकता विश्वास',

    // RoleSelector Headers
    metropolitanSecurity: 'महानगर सुरक्षा नियंत्रण केंद्र',
    aesActive: 'एईएस-२५६ सुरक्षा सक्रिय',
    securitySlogan: 'दोहरी-स्थिति क्रिप्टोग्राफिक हस्ताक्षर सक्षम',
    securityDesc: 'सुरक्षा प्रमाण पत्र के बिना प्रशासनिक अनुमोदन और कार्य आदेश संपादन पूर्णतः लॉक हैं।',
    roleLocksOperational: 'सुरक्षा द्वार कार्यरत हैं',
    securityClearanceRequired: 'सुरक्षित टर्मिनल अनुज्ञा आवश्यक',
    accessVerified: 'प्रवेश स्वीकृत',
    encrypted: 'सुरक्षित कूटबद्ध',
    accessGranted: 'अनुमति स्वीकृत! टर्मिनल खुल रहा है...',
    invalidPin: 'अमान्य पिन कोड। कृपया पुनः प्रयास करें।',
    hintCode: 'संकेत संख्या',

    // Citizen Form inputs & buttons
    reportHazardTitle: 'सड़क खराबी / गड्ढे की रिपोर्ट दर्ज करें',
    reportHazardDesc: 'हमारा YOLOv8 कंप्यूटर विज़न स्वचालित रूप से गड्ढे का वर्गीकरण, स्थान का जीपीएस अंकन और उसकी गंभीरता का आकलन करता है।',
    pavementPhoto: 'सड़क खराबी का चित्र',
    uploadPhotoDesc: 'चित्र को यहाँ खींचें या तुरंत कैमरे से फोटो लें।',
    orSelectSample: 'या नीचे दिए गए नमूनों में से एक चुनें:',
    detectionOverlays: 'न्यूरल एआई रोबोटिक विज़न ओवरले',
    damageClassified: 'क्षति की पहचान की गई',
    severityMeter: 'क्षति गंभीरता स्तर:',
    estimatedPriority: 'अनुमानित सुधार प्राथमिकता:',
    detailsExplanation: 'एआई विश्लेषण और अनुशंसाएं:',
    reCheckAI: 'एआई मॉडल पुनः चलाएं',
    hazardTitle: 'समस्या का शीर्षक',
    hazardTitlePlaceholder: 'जैसे: जिला परिषद हाई स्कूल के पास गहरा गड्ढा',
    additionalContext: 'अतिरिक्त जानकारी और निकटतम लैंडमार्क',
    contextPlaceholder: 'गड्ढे की गहराई, जलभराव या पास के किसी स्थान का उल्लेख करें...',
    reporterDetails: 'आपकी संपर्क सूचना',
    fullName: 'पूरा नाम',
    fullNamePlaceholder: 'जैसे: रमेश देशमुख',
    emailContact: 'ईमेल पता',
    emailContactPlaceholder: 'जैसे: ramesh@gmail.com',
    gpsCoordinates: 'जीपीएस अक्षांश-रेखांश',
    gpsLocked: 'नक्शे पर क्लिक करते ही जीपीएस स्थान स्वतः लॉक हो गया है।',
    latLongLabel: 'अक्षांश और देशांतर:',
    cityLabel: 'शहर:',
    addressLabel: 'संभावित कार्यस्थल का पता:',
    submitReportBtn: 'प्रमाणित क्षति रिपोर्ट दर्ज करें',
    submittingBtn: 'रिपोर्ट दर्ज हो रही है...',

    // GIS Map Panels & Legends
    gisTitle: 'महानगर सड़क भौगोलिक सूचना प्रणाली (GIS)',
    gisSlogan: 'परभणी नगर पालिका का वास्तविक लाइव ट्रैकर',
    gisRealEarth: 'वास्तविक पृथ्वी',
    gisVector: 'ग्रिड रेखाएं',
    gisStandard: 'सामान्य',
    gisSatellite: 'सैटेलाइट',
    gpsAccuracy: 'सटीकता',
    heatToggle: 'ताप मानचित्र',
    noHeatToggle: 'बंद करें',
    pinToggle: 'पिन मार्क',
    pinModeActive: 'नक्शा क्लिक',
    regionLabel: 'क्षेत्र: परभणी, महाराष्ट्र',
    streamLatency: 'डेटा विलंबता',
    layedHotMix: 'डामर बिछाया',
    triageNode: 'चयनित संकट',
    activeCrew: 'सक्रिय श्रमिक दल',

    // Chatbot Help
    aiCopilotHeader: 'मार्गक्षत एआई निगम सह-पायलट',
    copilotDesc: 'परभणी स्मार्ट वार्ड वर्चुअल सहायक',
    copilotWelcome: 'स्वागत है! मैं आपका मार्गक्षत एआई सहायक हूं। मुझसे परभणी में सड़कों की मरम्मत, रिपोर्टिंग और सुधार के नियमों के बारे में पूछें।',
    copilotPlaceholder: 'अपना प्रश्न लिखें...',
    sendingBtn: 'भेजा जा रहा है...',

    // Discussions Forum
    cooperativeForum: 'सार्वजनिक बुनियादी ढांचा चर्चा मंच',
    forumDesc: 'अपने शहर की मुख्य समस्याओं पर मतदान करें और शीघ्र सरकारी कार्रवाई की मांग करें।',
    activeDiscussion: 'परभणी क्षेत्र में सक्रिय चर्चा',
    noDiscussions: 'कोई चर्चा नहीं मिली। लाइव परिचर्चा शुरू करने के लिए पहली रिपोर्ट दर्ज करें।',
    commentsLabel: 'समीक्षा एवं टिप्पणियां',
    noCommentsYet: 'अभी तक कोई समीक्षा नहीं लिखी गई है। पहली टिप्पणी लिखकर सलाह साझा करें!',
    leaveComment: 'अपनी सार्वजनिक राय लिखें',
    postCommentBtn: 'अपनी राय पोस्ट करें',
    upvoteCount: 'वोट',

    // Admin Inspector Workspace
    municipalTerminal: 'नगर निगम निरीक्षक नियंत्रण पोर्टल',
    inspectorDetails: 'नगर सेवकों द्वारा नागरिकों की शिकायतों का परीक्षण करना, गंभीरता स्तर तय करना व ठेकेदारों को कार्य सौंपना।',
    totalHazards: 'कुल दर्ज की गई सड़क खराबियां',
    triagePending: 'लंबित सत्यापन',
    verifyAccept: 'सत्यापित और प्रेषित',
    rejectGrievance: 'शिकायत खारिज करें',
    priorityLow: 'कम',
    priorityMedium: 'मध्यम',
    priorityHigh: 'उच्च',
    assignContractor: 'ठेकेदार नियुक्त करें',
    selectContractor: 'दुरुस्ती दल का चयन करें',
    deployCrewBtn: 'कर्मचारियों को तैनात करें',
    inspectionConfirmed: 'सत्यापन पूर्ण हुआ',

    // Contractor Portal
    pavingContractorPortal: 'सड़क मरम्मत ठेकेदार वर्कस्पेस',
    workOrdersCount: 'प्राप्त कार्य आदेश',
    viewTaskLogs: 'आवंटित कार्यों की जांच करें और सीधे लाइव प्रगति नगर पालिका को रिपोर्ट करें।',
    startRepairWork: 'मरम्मत कार्य आरंभ करें',
    repairedNotes: 'मरम्मत कार्य का विवरण और प्रयुक्त सामग्री',
    repairedNotesPlaceholder: 'बिछाए गए डामर की मात्रा, प्रयुक्त गिट्टी, और काम करने वाले श्रमिकों की जानकारी भरें...',
    markFinishedBtn: 'मरम्मत संपन्न प्रपत्र प्रेषित करें',
    uploadFinishedPhoto: 'मरम्मत पूर्ण होने का चित्र (वैकल्पिक)',
    afterWorkCompleted: 'स्थिति: पूर्ण मरम्मत हो गई',
    inProgressStatus: 'स्थिति: कार्य प्रगति पर है',

    // Notifications & Messages
    reportSubmittedSuccess: 'सड़क खराबी की रिपोर्ट सफलतापूर्वक दर्ज हो गई है।',
    commentPostedSuccess: 'मंच पर आपकी टिप्पणी सफलतापूर्वक पोस्ट हो गई है।',
    contractorAssignedSuccess: 'सड़क मरम्मत के लिए ठेकेदार सफलतापूर्वक नियुक्त किया गया।',
    workStartedNotification: 'सड़क मरम्मत का काम सफलतापूर्वक शुरू किया जा चुका है।',
    repairedFinishedSuccess: 'सड़क का काम पूरा हुआ और उसे पूर्ण मरम्मत चिन्हित कर दिया गया।'
  }
};

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string, variables?: Record<string, string>) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem('margakshat-lang');
      if (saved === 'en' || saved === 'mr' || saved === 'hi') {
        return saved;
      }
    } catch {}
    return 'en';
  });

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('margakshat-lang', lang);
    } catch {}
  };

  // Quick lookup dictionary function with variable interpolation support (such as {role})
  const t = (key: string, variables?: Record<string, string>): string => {
    const dictionary = TRANSLATIONS[language];
    let template = dictionary[key] || TRANSLATIONS['en'][key] || key;

    if (variables) {
      Object.entries(variables).forEach(([name, value]) => {
        template = template.replace(`{${name}}`, value);
      });
    }

    return template;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}
