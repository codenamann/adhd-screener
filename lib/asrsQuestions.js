/**
 * Standardized WHO Adult ADHD Self-Report Scale (ASRS-v1.1)
 * 18 items, Part A (1-6) and Part B (7-18), with official shaded thresholds,
 * domain classifications, natural Hindi translations, and student/youth examples.
 */

export const ASRS_OPTIONS = [
  { value: 0, label: "Never", labelHi: "कभी नहीं" },
  { value: 1, label: "Rarely", labelHi: "शायद ही कभी" },
  { value: 2, label: "Sometimes", labelHi: "कभी-कभी" },
  { value: 3, label: "Often", labelHi: "अक्सर" },
  { value: 4, label: "Very Often", labelHi: "बहुत बार" },
];

export const INATTENTION_ITEMS = [1, 2, 3, 4, 7, 8, 9, 10, 11];
export const HYPERACTIVITY_ITEMS = [5, 6, 12, 13, 14, 15, 16, 17, 18];

export const GENDER_OPTIONS = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "non_binary", label: "Non-binary / Other" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
];

export const STAGE_OPTIONS = [
  { value: "school", label: "School" },
  { value: "ug", label: "Undergraduate" },
  { value: "pg", label: "Postgraduate" },
  { value: "working_other", label: "Working / Other" },
];

export const ASRS_QUESTIONS = [
  // Part A: Core Screener (Items 1-6)
  {
    id: 1,
    part: "A",
    domain: "inattention",
    threshold: 2,
    text: "How often do you have trouble wrapping up the final details of a project, once the challenging parts have been done?",
    textHi:
      "जब किसी काम या प्रोजेक्ट के मुश्किल हिस्से पूरे हो जाते हैं, तो उसकी आखिरी छोटी-छोटी बारीकियों को पूरा करने में आपको कितनी बार परेशानी होती है?",
    exampleEn:
      "For example, finishing the main part of an assignment or presentation, then putting off proofreading, formatting, or submitting it on time.",
    exampleHi:
      "जैसे असाइनमेंट या प्रेजेंटेशन का मुख्य हिस्सा पूरा कर लेना, लेकिन आख़िरी प्रूफ़रीडिंग, फॉर्मेटिंग या समय पर जमा करना टालते रहना।",
  },
  {
    id: 2,
    part: "A",
    domain: "inattention",
    threshold: 2,
    text: "How often do you have difficulty getting things in order when you have to do a task that requires organization?",
    textHi:
      "जब आपको ऐसा कोई काम करना हो जिसमें चीज़ों को व्यवस्थित करने की ज़रूरत हो, तो सब कुछ सही क्रम में रखने में कितनी बार कठिनाई होती है?",
    exampleEn:
      "For example, sorting study notes, planning exam revision, or organizing your backpack, desk, or files.",
    exampleHi:
      "जैसे पढ़ाई के नोट्स व्यवस्थित करना, परीक्षा की तैयारी की योजना बनाना, या अपना बैग, डेस्क या फ़ाइलें सही क्रम में रखना।",
  },
  {
    id: 3,
    part: "A",
    domain: "inattention",
    threshold: 2,
    text: "How often do you have problems remembering appointments or obligations?",
    textHi:
      "अपनी तय मुलाकातों, क्लासेस या ज़रूरी ज़िम्मेदारियों को याद रखने में आपको कितनी बार परेशानी होती है?",
    exampleEn:
      "For example, forgetting class timings, submission deadlines, coaching sessions, or plans made with friends.",
    exampleHi:
      "जैसे क्लास का समय, असाइनमेंट जमा करने की तारीख़, कोचिंग सेशन या दोस्तों के साथ तय प्लान भूल जाना।",
  },
  {
    id: 4,
    part: "A",
    domain: "inattention",
    threshold: 3,
    text: "When you have a task that requires a lot of thought, how often do you avoid or delay getting started?",
    textHi:
      "जब कोई ऐसा काम सामने हो जिसमें काफ़ी सोच-विचार या दिमाग़ लगाने की ज़रूरत हो, तो आप उसे शुरू करने से कितनी बार बचते हैं या टालते हैं?",
    exampleEn:
      "For example, putting off starting a tough chapter, long essay, coding assignment, or exam syllabus because it feels mentally heavy.",
    exampleHi:
      "जैसे किसी कठिन चैप्टर, लंबे निबंध, कोडिंग असाइनमेंट या परीक्षा के सिलेबस को शुरू करना बार-बार टालते रहना।",
  },
  {
    id: 5,
    part: "A",
    domain: "hyperactivity",
    threshold: 3,
    text: "How often do you fidget or squirm with your hands or feet when you have to sit down for a long time?",
    textHi:
      "जब आपको लंबे समय तक एक जगह बैठना पड़े, तो आप कितनी बार अपने हाथ या पैर हिलाते-डुलाते रहते हैं?",
    exampleEn:
      "For example, bouncing your leg, tapping your pen, or shifting constantly during a long lecture, exam, or movie.",
    exampleHi:
      "जैसे लंबे लेक्चर, क्लास, परीक्षा या फ़िल्म के दौरान लगातार पैर हिलाना, पेन चलाना या बेचैनी से हिलते रहना।",
  },
  {
    id: 6,
    part: "A",
    domain: "hyperactivity",
    threshold: 3,
    text: "How often do you feel overly active and compelled to do things, like you were driven by a motor?",
    textHi:
      "आप कितनी बार खुद को ज़रूरत से ज़्यादा सक्रिय महसूस करते हैं, मानो कोई मोटर आपको लगातार काम करने के लिए चला रही हो?",
    exampleEn:
      "For example, feeling compelled to keep moving or starting new things even when you are tired and want to rest.",
    exampleHi:
      "जैसे थके होने और आराम चाहने के बावजूद लगातार कुछ न कुछ करते रहने या चलते-फिरते रहने का दबाव महसूस होना।",
  },

  // Part B: Additional Symptoms (Items 7-18)
  {
    id: 7,
    part: "B",
    domain: "inattention",
    threshold: 3,
    text: "How often do you make careless mistakes when you have to work on a boring or difficult project?",
    textHi:
      "जब आपको किसी उबाऊ या कठिन प्रोजेक्ट पर काम करना पड़ता है, तो आप कितनी बार लापरवाही से छोटी-छोटी गलतियाँ कर बैठते हैं?",
    exampleEn:
      "For example, skipping simple calculation steps, misreading easy exam questions, or making careless typos in homework.",
    exampleHi:
      "जैसे होमवर्क या परीक्षा में आसान सवाल गलत पढ़ लेना, जोड़-घटाव में छोटी चूक करना या लिखने में लापरवाही की गलतियाँ करना।",
  },
  {
    id: 8,
    part: "B",
    domain: "inattention",
    threshold: 3,
    text: "How often do you have difficulty keeping your attention when you are doing boring or repetitive work?",
    textHi:
      "जब आप कोई उबाऊ या बार-बार दोहराया जाने वाला काम कर रहे हों, तो उस पर ध्यान टिकाए रखने में आपको कितनी बार परेशानी होती है?",
    exampleEn:
      "For example, zoning out while copying notes, reading long textbook chapters, or solving repetitive practice problems.",
    exampleHi:
      "जैसे नोट्स लिखते समय, किताब के लंबे पन्ने पढ़ते समय या एक जैसे अभ्यास प्रश्न हल करते समय ध्यान भटक जाना।",
  },
  {
    id: 9,
    part: "B",
    domain: "inattention",
    threshold: 2,
    text: "How often do you have difficulty concentrating on what people say to you, even when they are speaking to you directly?",
    textHi:
      "जब लोग आपसे सीधे बात कर रहे हों, तब भी उनकी बातों पर ध्यान केंद्रित करने में आपको कितनी बार कठिनाई होती है?",
    exampleEn:
      "For example, realizing mid-conversation with a teacher, parent, or friend that your mind drifted and you missed what they just said.",
    exampleHi:
      "जैसे टीचर, माता-पिता या दोस्त से सीधे बात करते समय भी बीच में ध्यान भटक जाना और उनकी कही बात छूट जाना।",
  },
  {
    id: 10,
    part: "B",
    domain: "inattention",
    threshold: 3,
    text: "How often do you misplace or have difficulty finding things at home or at work?",
    textHi:
      "घर पर या काम/पढ़ाई की जगह पर आप कितनी बार चीज़ें कहीं रखकर भूल जाते हैं या उन्हें ढूँढने में परेशानी होती है?",
    exampleEn:
      "For example, misplacing your phone, keys, charger, ID card, or notebooks at home, in class, or inside your bag.",
    exampleHi:
      "जैसे घर, क्लास या बैग में अपना फ़ोन, चाबी, चार्जर, आईडी कार्ड या कॉपी रखकर भूल जाना और ढूँढते रहना।",
  },
  {
    id: 11,
    part: "B",
    domain: "inattention",
    threshold: 3,
    text: "How often are you distracted by activity or noise around you?",
    textHi:
      "आपके आस-पास होने वाली हलचल या शोर से आपका ध्यान कितनी बार भटक जाता है?",
    exampleEn:
      "For example, losing focus while studying because of phone notifications, nearby conversations, or background noise.",
    exampleHi:
      "जैसे पढ़ाई करते समय फ़ोन की नोटिफ़िकेशन, आस-पास की बातचीत या बाहर के शोर से तुरंत ध्यान भटक जाना।",
  },
  {
    id: 12,
    part: "B",
    domain: "hyperactivity",
    threshold: 2,
    text: "How often do you leave your seat in meetings or other situations in which you are expected to remain seated?",
    textHi:
      "मीटिंग्स या ऐसी अन्य स्थितियों में जहाँ आपसे बैठे रहने की उम्मीद की जाती है, आप कितनी बार अपनी सीट से उठ जाते हैं?",
    exampleEn:
      "For example, getting up or stepping out during long lectures, coaching classes, study halls, or group discussions.",
    exampleHi:
      "जैसे लंबे लेक्चर, कोचिंग क्लास, स्टडी रूम या ग्रुप डिस्कशन के बीच में ही अपनी जगह से उठ जाना या बाहर टहलने निकल जाना।",
  },
  {
    id: 13,
    part: "B",
    domain: "hyperactivity",
    threshold: 3,
    text: "How often do you feel restless or fidgety?",
    textHi: "आप कितनी बार अंदर से बेचैनी या छटपटाहट महसूस करते हैं?",
    exampleEn:
      "For example, feeling mentally antsy or unable to stay still while sitting through a class or waiting for something.",
    exampleHi:
      "जैसे क्लास में बैठे-बैठे या किसी चीज़ का इंतज़ार करते समय अंदर से लगातार बेचैनी या छटपटाहट महसूस होना।",
  },
  {
    id: 14,
    part: "B",
    domain: "hyperactivity",
    threshold: 3,
    text: "How often do you have difficulty unwinding and relaxing when you have time to yourself?",
    textHi:
      "जब आपके पास खुद के लिए खाली समय होता है, तब भी मन को शांत करने और आराम महसूस करने में आपको कितनी बार कठिनाई होती है?",
    exampleEn:
      "For example, having free time after classes or exams yet feeling unable to truly relax without checking your phone or worrying about tasks.",
    exampleHi:
      "जैसे क्लास या परीक्षा के बाद खाली समय होने पर भी चैन से आराम न कर पाना और लगातार कुछ करने या सोचने की बेचैनी रहना।",
  },
  {
    id: 15,
    part: "B",
    domain: "hyperactivity",
    threshold: 3,
    text: "How often do you find yourself talking too much when you are in social situations?",
    textHi:
      "लोगों के बीच या सामाजिक मौकों पर आप कितनी बार खुद को ज़रूरत से ज़्यादा बोलते हुए पाते हैं?",
    exampleEn:
      "For example, talking non-stop with friends or in class discussions and realizing afterwards you barely gave others a chance to speak.",
    exampleHi:
      "जैसे दोस्तों के बीच या बातचीत में लगातार बोलते चले जाना और बाद में महसूस होना कि दूसरों को बोलने का मौका ही कम मिला।",
  },
  {
    id: 16,
    part: "B",
    domain: "hyperactivity",
    threshold: 2,
    text: "When you're in a conversation, how often do you find yourself finishing the sentences of the people you are talking to, before they can finish them themselves?",
    textHi:
      "किसी से बातचीत के दौरान आप कितनी बार सामने वाले के वाक्य पूरा करने से पहले ही खुद उनके वाक्य पूरे कर देते हैं?",
    exampleEn:
      "For example, jumping in to finish a friend's or teacher's sentence because you feel impatient waiting for them to finish.",
    exampleHi:
      "जैसे किसी दोस्त या टीचर की बात पूरी होने से पहले ही बीच में बोलकर उनका वाक्य खुद पूरा कर देना।",
  },
  {
    id: 17,
    part: "B",
    domain: "hyperactivity",
    threshold: 3,
    text: "How often do you have difficulty waiting your turn in situations when turn taking is required?",
    textHi:
      "ऐसी स्थितियों में जहाँ अपनी बारी का इंतज़ार करना ज़रूरी हो, आप कितनी बार इंतज़ार करने में कठिनाई महसूस करते हैं?",
    exampleEn:
      "For example, feeling frustrated waiting in a college queue, cafeteria line, traffic, or waiting to speak on a group call.",
    exampleHi:
      "जैसे कैंटीन या कॉलेज की लाइन में, ट्रैफ़िक में, या ग्रुप कॉल पर अपनी बारी आने का इंतज़ार करने में झुंझलाहट होना।",
  },
  {
    id: 18,
    part: "B",
    domain: "hyperactivity",
    threshold: 2,
    text: "How often do you interrupt others when they are busy?",
    textHi:
      "जब दूसरे लोग किसी काम में व्यस्त हों, तो आप कितनी बार उन्हें बीच में टोक देते हैं?",
    exampleEn:
      "For example, asking a friend, sibling, or roommate something right away even when they are clearly studying or on a call.",
    exampleHi:
      "जैसे दोस्त, भाई-बहन या रूममेट के पढ़ाई करने या फ़ोन पर व्यस्त होने के बावजूद तुरंत अपनी बात कहने के लिए बीच में टोक देना।",
  },
];
