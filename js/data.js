/* ============================================================
   MindSpark — Data layer (localStorage) + seed data
   Categories & quizzes are seeded per subject with real questions.
   ============================================================ */

const MS_KEYS = {
  cats: 'ms_cats',
  quizzes: 'ms_quizzes',
  users: 'ms_users',
  results: 'ms_results',
  lb: 'ms_leaderboard',
  seed: 'ms_seed_version'
};

/* Seed version: bump this number when questions/categories change,
   so the new seed data loads without wiping users or results. */
const MS_SEED_VERSION = 2;

/* ---------- tiny helpers ---------- */
function msHash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h).toString(36);
}

function uid() {
  return 'id_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function writeJSON(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
    /* storage full or blocked — ignore */
  }
}

/* ---------- public API ---------- */
function getCats()      { return readJSON(MS_KEYS.cats, []); }
function saveCats(v)    { writeJSON(MS_KEYS.cats, v); }
function getQuizzes()   { return readJSON(MS_KEYS.quizzes, []); }
function saveQuizzes(v) { writeJSON(MS_KEYS.quizzes, v); }
function getUsers()     { return readJSON(MS_KEYS.users, []); }
function saveUsers(v)   { writeJSON(MS_KEYS.users, v); }
function getResults()   { return readJSON(MS_KEYS.results, []); }
function saveResults(v) { writeJSON(MS_KEYS.results, v); }
function getLb()        { return readJSON(MS_KEYS.lb, []); }
function saveLb(v)      { writeJSON(MS_KEYS.lb, v); }

/* Question factory: q(text, [options], correctIndex) */
function q(text, options, answer) {
  return { text: text, options: options, answer: answer };
}

/* ---------- seed data: one section per subject ---------- */
function seedData() {
  const cats = [
    { id: 'c_math', name: 'Mathematics', icon: '➗', desc: 'Numbers, algebra and problem solving.' },
    { id: 'c_sci',  name: 'Science',     icon: '🔬', desc: 'Physics, chemistry and biology basics.' },
    { id: 'c_eng',  name: 'English',     icon: '📖', desc: 'Grammar, vocabulary and comprehension.' },
    { id: 'c_cs',   name: 'Computer',    icon: '💻', desc: 'Computing fundamentals and the web.' },
    { id: 'c_gk',   name: 'General Knowledge', icon: '🌍', desc: 'World facts, history and geography.' }
  ];

  const quizzes = [
    /* ================= MATHEMATICS ================= */
    {
      id: 'qz_math_basics', cat: 'c_math', title: 'Math Basics', dur: 5,
      desc: 'Arithmetic, percentages and quick mental math.',
      questions: [
        q('What is 15% of 200?', ['20', '30', '35', '40'], 1),
        q('Solve: 7 × 8 − 6 = ?', ['48', '50', '54', '56'], 1),
        q('What is the value of 2⁵?', ['10', '16', '32', '64'], 2),
        q('The perimeter of a square with side 9 cm is:', ['18 cm', '27 cm', '36 cm', '81 cm'], 2),
        q('What is 3/4 as a percentage?', ['34%', '43%', '75%', '80%'], 2),
        q('LCM of 4 and 6 is:', ['12', '24', '10', '8'], 0)
      ]
    },
    {
      id: 'qz_algebra', cat: 'c_math', title: 'Algebra Challenge', dur: 8,
      desc: 'Equations, expressions and inequalities.',
      questions: [
        q('If 3x + 5 = 20, then x = ?', ['3', '5', '7', '15'], 1),
        q('Simplify: 2(a + 3) − a', ['a + 6', 'a + 3', '3a + 6', '2a + 3'], 0),
        q('Solve: x² = 49 (x > 0). x = ?', ['7', '24.5', '−7', '14'], 0),
        q('If y = 2x − 1 and x = 4, y = ?', ['6', '7', '8', '9'], 1),
        q('Factorise: x² − 9', ['(x−3)(x+3)', '(x−9)(x+1)', '(x−3)²', 'x(x−9)'], 0)
      ]
    },

    /* ================= SCIENCE ================= */
    {
      id: 'qz_sci_basics', cat: 'c_sci', title: 'Science Fundamentals', dur: 6,
      desc: 'Core facts from physics, chemistry and biology.',
      questions: [
        q('Which gas do plants absorb for photosynthesis?', ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'], 2),
        q('The chemical symbol Fe stands for:', ['Fluorine', 'Iron', 'Francium', 'Iron oxide'], 1),
        q('How many bones does an adult human have?', ['186', '206', '226', '246'], 1),
        q('The powerhouse of the cell is the:', ['Nucleus', 'Ribosome', 'Mitochondria', 'Chloroplast'], 2),
        q('Speed of light is approximately:', ['3 × 10⁸ m/s', '3 × 10⁶ m/s', '3 × 10⁵ m/s', '3 × 10¹⁰ m/s'], 0),
        q('Water boils at what temperature (sea level)?', ['90°C', '95°C', '100°C', '110°C'], 2)
      ]
    },
    {
      id: 'qz_human_body', cat: 'c_sci', title: 'Human Body Quiz', dur: 5,
      desc: 'Organs, systems and how the body works.',
      questions: [
        q('Which organ pumps blood around the body?', ['Lungs', 'Liver', 'Heart', 'Kidney'], 2),
        q('The largest organ of the human body is the:', ['Liver', 'Skin', 'Brain', 'Intestine'], 1),
        q('Red blood cells mainly carry:', ['Oxygen', 'Hormones', 'Sugar', 'Antibodies'], 0),
        q('How many chambers does the human heart have?', ['2', '3', '4', '5'], 2),
        q('Insulin is produced in the:', ['Pancreas', 'Thyroid', 'Liver', 'Spleen'], 0)
      ]
    },

    /* ================= ENGLISH ================= */
    {
      id: 'qz_grammar', cat: 'c_eng', title: 'Grammar Essentials', dur: 6,
      desc: 'Tenses, parts of speech and sentence correction.',
      questions: [
        q('Choose the correct sentence:', ['She go to school.', 'She goes to school.', 'She going to school.', 'She gone to school.'], 1),
        q('What is the plural of "child"?', ['Childs', 'Childrens', 'Children', 'Childes'], 2),
        q('"Quickly" is which part of speech?', ['Noun', 'Adjective', 'Adverb', 'Verb'], 2),
        q('Pick the synonym of "happy":', ['Sad', 'Joyful', 'Angry', 'Tired'], 1),
        q('Past tense of "write" is:', ['Writed', 'Wrote', 'Written', 'Writing'], 1),
        q('Which is a preposition?', ['Under', 'Run', 'Blue', 'Quickly'], 0)
      ]
    },
    {
      id: 'qz_vocab', cat: 'c_eng', title: 'Vocabulary Builder', dur: 5,
      desc: 'Synonyms, antonyms and word meanings.',
      questions: [
        q('Antonym of "ancient" is:', ['Old', 'Modern', 'Antique', 'Historic'], 1),
        q('"Enormous" most nearly means:', ['Tiny', 'Huge', 'Angry', 'Fast'], 1),
        q('Pick the synonym of "begin":', ['Finish', 'Start', 'Pause', 'Delay'], 1),
        q('A person who writes books is called a(n):', ['Editor', 'Author', 'Publisher', 'Reader'], 1),
        q('"Brave" is most opposite to:', ['Fearless', 'Cowardly', 'Bold', 'Strong'], 1)
      ]
    },

    /* ================= COMPUTER ================= */
    {
      id: 'qz_cs_basics', cat: 'c_cs', title: 'Computer Basics', dur: 6,
      desc: 'Hardware, software and everyday computing.',
      questions: [
        q('CPU stands for:', ['Central Processing Unit', 'Computer Power Unit', 'Central Program Unit', 'Control Panel Unit'], 0),
        q('1 KB equals how many bytes?', ['100', '512', '1024', '2048'], 2),
        q('Which of these is an operating system?', ['Photoshop', 'Windows', 'Chrome', 'Excel'], 1),
        q('RAM is a type of:', ['Permanent memory', 'Temporary memory', 'Storage drive', 'Processor'], 1),
        q('HTML is used to:', ['Style web pages', 'Structure web pages', 'Query databases', 'Compile programs'], 1),
        q('Which device is an input device?', ['Monitor', 'Printer', 'Keyboard', 'Speaker'], 2)
      ]
    },
    {
      id: 'qz_web', cat: 'c_cs', title: 'Web & Internet Quiz', dur: 5,
      desc: 'Websites, browsers and internet basics.',
      questions: [
        q('CSS is used to:', ['Add structure', 'Add styling', 'Add logic', 'Store data'], 1),
        q('WWW stands for:', ['World Wide Web', 'Wide World Web', 'Web World Wide', 'World Web Wide'], 0),
        q('A browser is used to:', ['View web pages', 'Print documents', 'Edit videos', 'Store files'], 0),
        q('HTTPS is more secure than HTTP because it is:', ['Faster', 'Encrypted', 'Shorter', 'Free'], 1),
        q('JavaScript mainly adds __ to a web page.', ['Interactivity', 'Colors only', 'Structure', 'Hosting'], 0)
      ]
    },

    /* ================= GENERAL KNOWLEDGE ================= */
    {
      id: 'qz_gk_world', cat: 'c_gk', title: 'World GK', dur: 6,
      desc: 'Capitals, landmarks and world facts.',
      questions: [
        q('Which is the largest ocean on Earth?', ['Atlantic', 'Indian', 'Arctic', 'Pacific'], 3),
        q('The capital of Japan is:', ['Osaka', 'Kyoto', 'Tokyo', 'Seoul'], 2),
        q('Mount Everest is located in:', ['Africa', 'The Himalayas', 'The Andes', 'The Alps'], 1),
        q('How many continents are there?', ['5', '6', '7', '8'], 2),
        q('The longest river in the world is generally considered:', ['Amazon', 'Nile', 'Yangtze', 'Indus'], 1)
      ]
    },
    {
      id: 'qz_gk_islamic_pak', cat: 'c_gk', title: 'Pakistan & History', dur: 6,
      desc: 'Pakistan studies and important world history.',
      questions: [
        q('Pakistan gained independence in:', ['1945', '1947', '1950', '1940'], 1),
        q('The national language of Pakistan is:', ['English', 'Punjabi', 'Urdu', 'Sindhi'], 2),
        q('The founder of Pakistan is:', ['Allama Iqbal', 'Quaid-e-Azam Muhammad Ali Jinnah', 'Liaquat Ali Khan', 'Sir Syed Ahmad Khan'], 1),
        q('The Great Wall is located in:', ['Japan', 'China', 'India', 'Korea'], 1),
        q('Who painted the Mona Lisa?', ['Picasso', 'Van Gogh', 'Leonardo da Vinci', 'Michelangelo'], 2)
      ]
    }
  ];

  const leaderboard = [
    { id: 'lb1', name: 'Ayesha K.',  score: 980, quizzes: 14 },
    { id: 'lb2', name: 'Bilal A.',   score: 910, quizzes: 12 },
    { id: 'lb3', name: 'Hira S.',    score: 870, quizzes: 11 },
    { id: 'lb4', name: 'Usman R.',   score: 790, quizzes: 10 },
    { id: 'lb5', name: 'Zainab M.',  score: 720, quizzes: 9  }
  ];

  saveCats(cats);
  saveQuizzes(quizzes);
  saveLb(leaderboard);
  writeJSON(MS_KEYS.seed, MS_SEED_VERSION);
}

/* Run the seed once per version. Users and results are never overwritten. */
(function initSeed() {
  if (readJSON(MS_KEYS.seed, 0) !== MS_SEED_VERSION) {
    seedData();
  }
})();