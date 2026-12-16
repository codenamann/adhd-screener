/**
 * Standardized WHO Adult ADHD Self-Report Scale (ASRS-v1.1)
 * 18 items, Part A (1-6) and Part B (7-18), with official shaded thresholds
 * and domain classifications.
 */

export const ASRS_OPTIONS = [
  { value: 0, label: "Never" },
  { value: 1, label: "Rarely" },
  { value: 2, label: "Sometimes" },
  { value: 3, label: "Often" },
  { value: 4, label: "Very Often" },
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
    hint: "Includes assignments, class projects, exam prep, or everyday tasks.",
  },
  {
    id: 2,
    part: "A",
    domain: "inattention",
    threshold: 2,
    text: "How often do you have difficulty getting things in order when you have to do a task that requires organization?",
  },
  {
    id: 3,
    part: "A",
    domain: "inattention",
    threshold: 2,
    text: "How often do you have problems remembering appointments or obligations?",
    hint: "Includes classes, submission deadlines, coaching, or plans with friends.",
  },
  {
    id: 4,
    part: "A",
    domain: "inattention",
    threshold: 3,
    text: "When you have a task that requires a lot of thought, how often do you avoid or delay getting started?",
  },
  {
    id: 5,
    part: "A",
    domain: "hyperactivity",
    threshold: 3,
    text: "How often do you fidget or squirm with your hands or feet when you have to sit down for a long time?",
  },
  {
    id: 6,
    part: "A",
    domain: "hyperactivity",
    threshold: 3,
    text: "How often do you feel overly active and compelled to do things, like you were driven by a motor?",
  },

  // Part B: Additional Symptoms (Items 7-18)
  {
    id: 7,
    part: "B",
    domain: "inattention",
    threshold: 3,
    text: "How often do you make careless mistakes when you have to work on a boring or difficult project?",
    hint: "Includes homework, exam revision, readings, or routine chores.",
  },
  {
    id: 8,
    part: "B",
    domain: "inattention",
    threshold: 3,
    text: "How often do you have difficulty keeping your attention when you are doing boring or repetitive work?",
    hint: "Includes studying, note-taking, practice problems, or everyday chores.",
  },
  {
    id: 9,
    part: "B",
    domain: "inattention",
    threshold: 2,
    text: "How often do you have difficulty concentrating on what people say to you, even when they are speaking to you directly?",
  },
  {
    id: 10,
    part: "B",
    domain: "inattention",
    threshold: 3,
    text: "How often do you misplace or have difficulty finding things at home or at work?",
    hint: "Includes at home, in class, or in your bag (keys, phone, ID, notes).",
  },
  {
    id: 11,
    part: "B",
    domain: "inattention",
    threshold: 3,
    text: "How often are you distracted by activity or noise around you?",
  },
  {
    id: 12,
    part: "B",
    domain: "hyperactivity",
    threshold: 2,
    text: "How often do you leave your seat in meetings or other situations in which you are expected to remain seated?",
    hint: "Includes lectures, classrooms, study halls, or group discussions.",
  },
  {
    id: 13,
    part: "B",
    domain: "hyperactivity",
    threshold: 3,
    text: "How often do you feel restless or fidgety?",
  },
  {
    id: 14,
    part: "B",
    domain: "hyperactivity",
    threshold: 3,
    text: "How often do you have difficulty unwinding and relaxing when you have time to yourself?",
  },
  {
    id: 15,
    part: "B",
    domain: "hyperactivity",
    threshold: 3,
    text: "How often do you find yourself talking too much when you are in social situations?",
  },
  {
    id: 16,
    part: "B",
    domain: "hyperactivity",
    threshold: 2,
    text: "When you're in a conversation, how often do you find yourself finishing the sentences of the people you are talking to, before they can finish them themselves?",
  },
  {
    id: 17,
    part: "B",
    domain: "hyperactivity",
    threshold: 3,
    text: "How often do you have difficulty waiting your turn in situations when turn taking is required?",
  },
  {
    id: 18,
    part: "B",
    domain: "hyperactivity",
    threshold: 2,
    text: "How often do you interrupt others when they are busy?",
  },
];

