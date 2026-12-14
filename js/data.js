/* ============================================================
   MindSpark — storage keys, helpers and seed data
   All data lives in localStorage (demo persistence, this browser only).
   ============================================================ */
const MS = {
  catsKey:'ms_categories', quizKey:'ms_quizzes', usersKey:'ms_users',
  sessionKey:'ms_session', resultsKey:'ms_results', lbKey:'ms_lb',
  progressKey:'ms_progress', themeKey:'ms_theme'
};

/* Tiny demo-only hash for passwords (this is a browser demo, not a real server). */
function msHash(s){
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return 'h' + (h >>> 0).toString(36);
}
function uid(){ return 'ms' + Date.now().toString(36) + Math.random().toString(36).slice(2,7); }
function readJSON(key, fallback){
  try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; }
  catch(e){ return fallback; }
}
function writeJSON(key, val){ localStorage.setItem(key, JSON.stringify(val)); }

/* ---- Accessors used across all pages ---- */
function getCats(){ return readJSON(MS.catsKey, []); }
function saveCats(v){ writeJSON(MS.catsKey, v); }
function getQuizzes(){ return readJSON(MS.quizKey, []); }
function saveQuizzes(v){ writeJSON(MS.quizKey, v); }
function getUsers(){ return readJSON(MS.usersKey, []); }
function saveUsers(v){ writeJSON(MS.usersKey, v); }
function getResults(){ return readJSON(MS.resultsKey, []); }
function saveResults(v){ writeJSON(MS.resultsKey, v); }
function getLb(){ return readJSON(MS.lbKey, []); }
function saveLb(v){ writeJSON(MS.lbKey, v); }

/* ---- Seed data (runs once) ---- */
function q(text, options, answer){ return { q:text, options, answer }; }

function seedData(){
  if (!localStorage.getItem(MS.catsKey)){
    saveCats([
      { id:'computer', name:'Computer Science', icon:'💻', desc:'Hardware, software and computing basics.' },
      { id:'gk',       name:'General Knowledge', icon:'🌍', desc:'World facts, geography and capitals.' },
      { id:'math',     name:'Mathematics',       icon:'➗', desc:'Arithmetic, algebra and problem solving.' },
      { id:'science',  name:'Science',           icon:'🔬', desc:'Physics, chemistry and biology essentials.' },
      { id:'english',  name:'English',           icon:'📖', desc:'Grammar, vocabulary and usage.' },
      { id:'programming', name:'Programming',    icon:'⌨️', desc:'JavaScript, HTML and CSS fundamentals.' },
      { id:'islamic',  name:'Islamic Studies',   icon:'🕌', desc:'Pillars of Islam, Quran and Prophets.' },
      { id:'current',  name:'Current Affairs',   icon:'📰', desc:'World events, organisations and Pakistan affairs.' }
    ]);
  }
  if (!localStorage.getItem(MS.quizKey)){
    saveQuizzes([
      { id:'c1', catId:'computer', title:'Computer Basics', popular:true, duration:5,
        desc:'Input/output devices, memory and everyday computing terms.',
        questions:[
          q('What does CPU stand for?',['Central Processing Unit','Computer Personal Unit','Central Print Unit','Control Program Unit'],0),
          q('Which of these is an input device?',['Monitor','Printer','Keyboard','Speaker'],2),
          q('1 Kilobyte equals how many bytes?',['1000','1024','2048','512'],1),
          q('Which memory is volatile?',['RAM','ROM','Hard disk','SSD'],0),
          q('What does OS stand for?',['Operating System','Order System','Output Source','Online Service'],0)
        ]},
      { id:'c2', catId:'computer', title:'Computer Fundamentals', popular:false, duration:5,
        desc:'Software, shortcuts and internet terminology.',
        questions:[
          q('HTML is used to…?',['Style web pages','Structure web pages','Query databases','Compile programs'],1),
          q('Which of these is an operating system?',['Windows','Google','Facebook','Photoshop'],0),
          q('What is the full form of URL?',['Uniform Resource Locator','User Reference Link','Universal Remote Link','United Resource Library'],0),
          q('Which company developed Windows?',['Apple','IBM','Microsoft','Intel'],2),
          q('Which shortcut copies selected text?',['Ctrl+V','Ctrl+C','Ctrl+X','Ctrl+P'],1)
        ]},
      { id:'g1', catId:'gk', title:'World General Knowledge', popular:true, duration:5,
        desc:'Oceans, capitals, mountains and continents.',
        questions:[
          q('Which is the largest ocean on Earth?',['Atlantic','Indian','Arctic','Pacific'],3),
          q('What is the capital of Japan?',['Osaka','Tokyo','Kyoto','Beijing'],1),
          q('Which is the tallest mountain in the world?',['K2','Kangchenjunga','Mount Everest','Makalu'],2),
          q('How many continents are there?',['5','6','7','8'],2),
          q('Which country is called the Land of the Rising Sun?',['China','Japan','Korea','Thailand'],1)
        ]},
      { id:'g2', catId:'gk', title:'GK Challenge', popular:false, duration:5,
        desc:'Deserts, currencies, planets and rivers.',
        questions:[
          q('What is the national animal of Pakistan?',['Lion','Markhor','Tiger','Deer'],1),
          q('Which is the largest hot desert?',['Gobi','Thar','Sahara','Kalahari'],2),
          q('What is the currency of the United Kingdom?',['Euro','Dollar','Pound','Yen'],2),
          q('Which planet is known as the Red Planet?',['Venus','Mars','Jupiter','Mercury'],1),
          q('Which is generally considered the longest river in the world?',['Amazon','Nile','Yangtze','Indus'],1)
        ]},
      { id:'m1', catId:'math', title:'Basic Mathematics', popular:true, duration:5,
        desc:'Multiplication, division, percentages and geometry.',
        questions:[
          q('15 × 4 = ?',['45','60','55','65'],1),
          q('144 ÷ 12 = ?',['10','11','12','14'],2),
          q('What is the square root of 81?',['7','8','9','11'],2),
          q('25% of 200 = ?',['40','45','50','55'],2),
          q('The angles of a triangle always sum to…?',['90°','180°','270°','360°'],1)
        ]},
      { id:'m2', catId:'math', title:'Algebra Essentials', popular:false, duration:6,
        desc:'Simple equations, powers and simplification.',
        questions:[
          q('If x + 5 = 12, then x = ?',['5','6','7','8'],2),
          q('Solve 2x = 18. x = ?',['8','9','10','6'],1),
          q('What is 3² + 4²?',['24','25','49','12'],1),
          q('If 3x − 6 = 0, then x = ?',['1','2','3','4'],1),
          q('Simplify: 5a + 3a = ?',['8a','15a','8','2a'],0)
        ]},
      { id:'s1', catId:'science', title:'General Science', popular:true, duration:5,
        desc:'Chemistry symbols, light, gases and heat.',
        questions:[
          q('What is the chemical formula of water?',['H2O','CO2','O2','NaCl'],0),
          q('The speed of light is approximately…?',['300,000 km/s','150,000 km/s','300 km/s','3,000 km/s'],0),
          q('Which gas do plants absorb for photosynthesis?',['Oxygen','Nitrogen','Carbon dioxide','Hydrogen'],2),
          q('The human heart has how many chambers?',['2','3','4','5'],2),
          q('What is the boiling point of water at sea level?',['90°C','100°C','110°C','80°C'],1)
        ]},
      { id:'s2', catId:'science', title:'Human Body', popular:false, duration:5,
        desc:'Organs, bones, blood and digestion.',
        questions:[
          q('Which is the largest organ of the human body?',['Liver','Skin','Heart','Brain'],1),
          q('How many bones are in an adult human body?',['206','306','106','256'],0),
          q('Which organ pumps blood around the body?',['Lungs','Kidney','Heart','Stomach'],2),
          q('Red blood cells mainly carry…?',['Oxygen','Hormones','Enzymes','Sugar'],0),
          q('Where does digestion begin?',['Stomach','Mouth','Intestine','Liver'],1)
        ]},
      { id:'e1', catId:'english', title:'English Grammar', popular:true, duration:5,
        desc:'Spelling, plurals, tenses and parts of speech.',
        questions:[
          q('Choose the correct spelling:',['Recieve','Receive','Receeve','Riceive'],1),
          q('What is the plural of "child"?',['Childs','Children','Childes','Childrens'],1),
          q('She ___ to school daily.',['go','goes','going','gone'],1),
          q('Which of these is a noun?',['Quick','Beautiful','London','Slowly'],2),
          q('What is the past tense of "write"?',['Writed','Wrote','Written','Writing'],1)
        ]},
      { id:'e2', catId:'english', title:'Vocabulary Test', popular:false, duration:5,
        desc:'Synonyms, antonyms and word meanings.',
        questions:[
          q('Choose the synonym of "happy":',['Sad','Joyful','Angry','Tired'],1),
          q('Choose the antonym of "brave":',['Bold','Fearless','Cowardly','Strong'],2),
          q('The word "huge" means…?',['Tiny','Very large','Soft','Fast'],1),
          q('One word for a person who writes books:',['Editor','Author','Reader','Printer'],1),
          q('Choose the synonym of "begin":',['End','Start','Finish','Pause'],1)
        ]},
      { id:'p1', catId:'programming', title:'JavaScript Basics', popular:true, duration:6,
        desc:'Variables, types, console and arrays.',
        questions:[
          q('Which keyword declares a variable in JavaScript?',['var','int','define','function'],0),
          q('What does typeof "hello" return?',['text','string','word','char'],1),
          q('Which is used to print in the console?',['console.log()','print()','echo','say()'],0),
          q('Array indexes in JavaScript start at…?',['1','0','-1','Any number'],1),
          q('Which starts a single-line comment in JS?',['<!--','//','#','/*'],1)
        ]},
      { id:'p2', catId:'programming', title:'HTML & CSS', popular:false, duration:6,
        desc:'Tags, properties and web layout basics.',
        questions:[
          q('What does CSS stand for?',['Creative Style Sheet','Cascading Style Sheets','Computer Style Sheets','Colorful Style Sheets'],1),
          q('Which tag creates a large heading?',['<head>','<h1>','<header>','<title>'],1),
          q('Which CSS property changes text colour?',['font-color','text-color','color','background'],2),
          q('What does HTML stand for?',['Hyper Text Markup Language','High Text Machine Language','Hyper Tabular Markup Language','Home Tool Markup Language'],0),
          q('display:flex is used for…?',['Layout','Colour','Font size','Animation'],0)
        ]},
      { id:'i1', catId:'islamic', title:'Islamic Basics', popular:true, duration:5,
        desc:'Pillars of Islam, the Quran and worship.',
        questions:[
          q('How many pillars of Islam are there?',['4','5','6','7'],1),
          q('The holy book of Islam is the…?',['Quran','Bible','Torah','Zabur'],0),
          q('How many times do Muslims pray daily?',['3','4','5','6'],2),
          q('The first pillar of Islam is…?',['Salah','Zakat','Shahadah','Sawm'],2),
          q('Fasting in Ramadan is which pillar?',['2nd','3rd','4th','5th'],2)
        ]},
      { id:'i2', catId:'islamic', title:'Prophets & Quran', popular:false, duration:5,
        desc:'Surahs, revelation and the Prophets.',
        questions:[
          q('How many Surahs are in the Quran?',['100','114','120','99'],1),
          q('Who is the final Prophet of Islam?',['Prophet Musa (A.S.)','Prophet Isa (A.S.)','Prophet Muhammad ﷺ','Prophet Ibrahim (A.S.)'],2),
          q('Who was the first Prophet?',['Prophet Nuh (A.S.)','Prophet Adam (A.S.)','Prophet Yusuf (A.S.)','Prophet Dawud (A.S.)'],1),
          q('The Quran was revealed over how many years?',['10','23','40','63'],1),
          q('Which is the longest Surah of the Quran?',['Al-Baqarah','Al-Fatiha','Yasin','Al-Ikhlas'],0)
        ]},
      { id:'n1', catId:'current', title:'World Affairs', popular:true, duration:5,
        desc:'Organisations, currencies and global issues.',
        questions:[
          q('Which organisation works for world peace?',['WHO','UN','FIFA','NATO'],1),
          q('The WHO headquarters is located in…?',['New York','Geneva','Paris','London'],1),
          q('What is the currency of the European Union?',['Dollar','Pound','Euro','Yen'],2),
          q('Climate change is mainly caused by…?',['CO2 emissions','Rain','Wind','Clouds'],0),
          q('Which global sports event is held every 4 years?',['Olympics','World Cup (yearly)','Super Bowl','Wimbledon'],0)
        ]},
      { id:'n2', catId:'current', title:'Pakistan Affairs', popular:false, duration:5,
        desc:'Pakistan studies: capitals, history and geography.',
        questions:[
          q('What is the capital of Pakistan?',['Karachi','Lahore','Islamabad','Peshawar'],2),
          q('What is the national language of Pakistan?',['Punjabi','Urdu','English','Sindhi'],1),
          q('Quaid-e-Azam founded which country?',['India','Bangladesh','Pakistan','Turkey'],2),
          q('Pakistan came into being in…?',['1945','1946','1947','1948'],2),
          q('Which is the largest city of Pakistan?',['Lahore','Karachi','Islamabad','Multan'],1)
        ]}
    ]);
  }
  if (!localStorage.getItem(MS.usersKey)){
    saveUsers([
      { name:'Site Admin', email:'admin@mindspark.com', pass:msHash('admin123'), role:'admin', joined:new Date().toISOString() },
      { name:'Demo Student', email:'demo@mindspark.com', pass:msHash('demo123'), role:'student', joined:new Date().toISOString() }
    ]);
  }
  if (!localStorage.getItem(MS.lbKey)){
    /* Demo leaderboard seed — sample players, clearly not real users. */
    saveLb([
      { name:'Ayesha Khan',    score:5, total:5, pct:100, quiz:'JavaScript Basics' },
      { name:'Hamza Sheikh',   score:5, total:5, pct:100, quiz:'World General Knowledge' },
      { name:'Zainab Malik',   score:4, total:5, pct:80,  quiz:'Basic Mathematics' },
      { name:'Sara Ahmed',     score:4, total:5, pct:80,  quiz:'English Grammar' },
      { name:'Ali Raza',       score:4, total:5, pct:80,  quiz:'Computer Basics' },
      { name:'Fatima Noor',    score:3, total:5, pct:60,  quiz:'General Science' },
      { name:'Usman Tariq',    score:3, total:5, pct:60,  quiz:'Islamic Basics' },
      { name:'Bilal Hussain',  score:3, total:5, pct:60,  quiz:'HTML & CSS' },
      { name:'Maryam Javed',   score:2, total:5, pct:40,  quiz:'GK Challenge' },
      { name:'Ahmed Raza',     score:2, total:5, pct:40,  quiz:'Algebra Essentials' }
    ]);
  }
}
seedData();