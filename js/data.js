/* ===== QuizMaster seed data + storage helpers ===== */
const DB = {
  get(key, fallback){ try{ const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }catch(e){ return fallback; } },
  set(key, val){ localStorage.setItem(key, JSON.stringify(val)); }
};
const K = { users:'qm_users', session:'qm_session', cats:'qm_categories', quizzes:'qm_quizzes', results:'qm_results', theme:'qm_theme', progress:'qm_progress' };

function seedData(){
  if(!DB.get(K.cats, null)){
    DB.set(K.cats, [
      {id:'cs', name:'Computer Science', icon:'fa-solid fa-microchip', desc:'Hardware, software and computing basics.'},
      {id:'gk', name:'General Knowledge', icon:'fa-solid fa-earth-americas', desc:'World facts, capitals and records.'},
      {id:'math', name:'Mathematics', icon:'fa-solid fa-square-root-variable', desc:'Arithmetic, algebra and geometry.'},
      {id:'sci', name:'Science', icon:'fa-solid fa-flask', desc:'Physics, chemistry and biology.'},
      {id:'eng', name:'English', icon:'fa-solid fa-spell-check', desc:'Grammar, vocabulary and tenses.'},
      {id:'prog', name:'Programming', icon:'fa-solid fa-code', desc:'JavaScript, Python and web basics.'},
      {id:'isl', name:'Islamic Studies', icon:'fa-solid fa-mosque', desc:'Basic Islamic knowledge and history.'},
      {id:'ca', name:'Current Affairs', icon:'fa-solid fa-newspaper', desc:'World bodies, politics and economy.'}
    ]);
  }
  if(!DB.get(K.quizzes, null)){
    const q = (id,cat,title,desc,dur,qs)=>({id,cat,title,desc,duration:dur,questions:qs.map(a=>({q:a[0],options:a[1],answer:a[2]}))});
    DB.set(K.quizzes, [
      q('cs1','cs','Computer Fundamentals','Test your basics of computers and the internet.',10,[
        ['What does CPU stand for?',['Central Processing Unit','Computer Personal Unit','Central Print Utility','Control Panel Unit'],0],
        ['Which of these is an input device?',['Monitor','Keyboard','Speaker','Printer'],1],
        ['RAM is a type of:',['Permanent memory','Volatile memory','Secondary storage','Optical storage'],1],
        ['HTML stands for:',['HyperText Markup Language','High Transfer Machine Language','HyperTool Multi Language','Home Text Markup Language'],0],
        ['Which of the following is an operating system?',['Photoshop','Linux','Excel','Chrome'],1]]),
      q('cs2','cs','Advanced Computer Concepts','Binary numbers, networking and history of computing.',12,[
        ['The binary representation of decimal 10 is:',['1010','1100','1001','1110'],0],
        ['Who is known as the father of computers?',['Alan Turing','Charles Babbage','Bill Gates','John von Neumann'],1],
        ['The default port for HTTP is:',['21','80','443','25'],1],
        ['URL stands for:',['Uniform Resource Locator','Universal Reference Link','United Router Line','Uniform Router Locator'],0],
        ['Which language is typically compiled (not interpreted)?',['Python','JavaScript','C','HTML'],2]]),
      q('gk1','gk','World General Knowledge','Facts about the world every student should know.',8,[
        ['What is the capital of Japan?',['Osaka','Kyoto','Tokyo','Beijing'],2],
        ['Which is the largest ocean on Earth?',['Atlantic','Indian','Arctic','Pacific'],3],
        ['The largest planet in our solar system is:',['Saturn','Jupiter','Neptune','Earth'],1],
        ['The Eiffel Tower is located in:',['London','Rome','Paris','Berlin'],2],
        ['The currency of the United Kingdom is:',['Euro','Dollar','Pound Sterling','Yen'],2]]),
      q('gk2','gk','World Capitals & Records','Capitals, rivers and world records.',8,[
        ['What is the capital of Australia?',['Sydney','Melbourne','Canberra','Perth'],2],
        ['The longest river in the world is:',['Amazon','Nile','Yangtze','Indus'],1],
        ['The smallest country in the world is:',['Monaco','Vatican City','Malta','Bahrain'],1],
        ['The Great Wall is located in:',['Japan','Mongolia','China','Korea'],2],
        ['Mount Everest lies on the border of Nepal and:',['India','China (Tibet)','Pakistan','Bhutan'],1]]),
      q('math1','math','Basic Mathematics','Arithmetic, percentages and powers.',10,[
        ['What is 12 × 8?',['86','96','106','88'],1],
        ['√144 = ?',['10','11','12','14'],2],
        ['15% of 200 is:',['25','30','35','40'],1],
        ['The LCM of 4 and 6 is:',['8','10','12','24'],2],
        ['7 squared equals:',['42','49','56','64'],1]]),
      q('math2','math','Algebra & Geometry','Equations, angles and formulas.',12,[
        ['Solve for x: 2x + 6 = 18',['4','5','6','8'],2],
        ['The sum of angles in a triangle is:',['90°','180°','270°','360°'],1],
        ['The area of a circle is:',['2πr','πr²','πd','r²/π'],1],
        ['(a + b)² equals:',['a²+b²','a²+2ab+b²','a²+ab+b²','2a+2b'],1],
        ['The value of π is approximately:',['2.14','3.14','3.41','4.13'],1]]),
      q('sci1','sci','Basic Science','Biology, chemistry and everyday science.',10,[
        ['The chemical formula of water is:',['CO2','H2O','O2','NaCl'],1],
        ['The powerhouse of the cell is:',['Nucleus','Mitochondria','Ribosome','Cell wall'],1],
        ['The speed of light is approximately:',['3×10⁸ m/s','3×10⁶ m/s','3×10⁵ m/s','3×10³ m/s'],0],
        ['Which gas do plants absorb during photosynthesis?',['Oxygen','Nitrogen','Carbon dioxide','Hydrogen'],2],
        ['Water boils at (at sea level):',['90°C','100°C','110°C','120°C'],1]]),
      q('sci2','sci','Physics & Chemistry','Forces, elements and reactions.',12,[
        ["Newton's second law is expressed as:",['E=mc²','F=ma','PV=nRT','v=u+at'],1],
        ['The chemical symbol of gold is:',['Go','Gd','Au','Ag'],2],
        ['The SI unit of force is:',['Joule','Watt','Newton','Pascal'],2],
        ['A solution with pH less than 7 is:',['Basic','Neutral','Acidic','Amphoteric'],2],
        ['Which planet is known as the Red Planet?',['Venus','Mars','Jupiter','Mercury'],1]]),
      q('eng1','eng','English Grammar','Tenses, plurals and sentence correction.',8,[
        ['She ___ to school every day.',['go','goes','going','gone'],1],
        ['The plural of "child" is:',['childs','children','childes','childrens'],1],
        ['Choose the synonym of "happy":',['sad','joyful','angry','tired'],1],
        ['The opposite of "brave" is:',['bold','cowardly','strong','kind'],1],
        ['I have been living here ___ 2010.',['for','since','from','at'],1]]),
      q('eng2','eng','Vocabulary & Tenses','Word power and verb forms.',8,[
        ['The past tense of "go" is:',['goed','gone','went','going'],2],
        ['In "She read a book", the word "book" is a:',['verb','adjective','noun','adverb'],2],
        ['Choose the correct spelling:',['necesary','neccessary','necessary','necessery'],2],
        ['The antonym of "ancient" is:',['old','modern','historic','classic'],1],
        ['The idiom "break the ice" means:',['to break something','to start a conversation','to end a friendship','to be cold'],1]]),
      q('prog1','prog','JavaScript Basics','Core JavaScript for beginners.',10,[
        ['What does typeof null return?',['"null"','"object"','"undefined"','"number"'],1],
        ['Array indexes in JavaScript start at:',['1','-1','0','any number'],2],
        ['Who created JavaScript?',['Microsoft','Netscape','Google','Oracle'],1],
        ['What does === check?',['Value only','Type only','Value and type','Reference only'],2],
        ['Which keyword declares a block-scoped variable?',['var','let','function','static'],1]]),
      q('prog2','prog','Python & Web Basics','Python syntax and web fundamentals.',10,[
        ['Which method adds an item to a Python list?',['push()','add()','append()','insertAt()'],2],
        ['Which keyword defines a function in Python?',['func','def','function','define'],1],
        ['CSS stands for:',['Computer Style Sheets','Cascading Style Sheets','Creative Style System','Colored Style Sheets'],1],
        ['Which HTML tag creates a hyperlink?',['<link>','<a>','<href>','<url>'],1],
        ['Python prints output using:',['echo','console.log','print()','printf()'],2]]),
      q('isl1','isl','Islamic Basics','Pillars, the Holy Quran and prophets.',8,[
        ['How many pillars of Islam are there?',['3','4','5','6'],2],
        ['The first Surah of the Holy Quran is:',['Al-Baqarah','Al-Fatiha','Al-Ikhlas','Yaseen'],1],
        ['The holy book of Muslims is:',['Torat','Zaboor','Injeel','Quran'],2],
        ['In which month do Muslims fast?',['Shaban','Rajab','Ramadan','Muharram'],2],
        ['The first prophet of Allah was:',['Hazrat Nuh (AS)','Hazrat Adam (AS)','Hazrat Ibrahim (AS)','Hazrat Musa (AS)'],1]]),
      q('isl2','isl','Islamic History','Seerah and early Islamic history.',10,[
        ['The first Caliph of Islam was:',['Hazrat Umar (RA)','Hazrat Abu Bakr (RA)','Hazrat Ali (RA)','Hazrat Usman (RA)'],1],
        ['The Battle of Badr was fought in which Hijri year?',['1 AH','2 AH','3 AH','5 AH'],1],
        ['The Hijrah was the migration from Makkah to:',['Taif','Madinah','Damascus','Baghdad'],1],
        ['The Qibla was changed from Bait-ul-Muqaddas to:',['Makkah','Madinah','Jerusalem','Kufa'],0],
        ['The last prophet of Allah is:',['Hazrat Isa (AS)','Hazrat Musa (AS)','Hazrat Muhammad (PBUH)','Hazrat Yusuf (AS)'],2]]),
      q('ca1','ca','World Affairs','International organisations and geography of politics.',8,[
        ['The headquarters of the United Nations is in:',['Geneva','New York','Paris','London'],1],
        ['Which organisation deals with global health?',['IMF','WHO','NATO','OPEC'],1],
        ['The currency of Japan is:',['Won','Yuan','Yen','Ringgit'],2],
        ['How many members are in the G7?',['5','7','10','20'],1],
        ['The largest economy in the world is:',['China','USA','Japan','Germany'],1]]),
      q('ca2','ca','Politics & Economy','Global institutions and agreements.',8,[
        ['The IMF works for:',['Global monetary cooperation','Military defence','Sports development','Space research'],0],
        ['The headquarters of NATO is in:',['Brussels','Rome','Vienna','Berlin'],0],
        ['The headquarters of SAARC is in:',['Dhaka','Kathmandu','Delhi','Islamabad'],1],
        ['The headquarters of OIC is in:',['Makkah','Jeddah','Cairo','Riyadh'],1],
        ['The World Trade Organization (WTO) is based in:',['New York','Geneva','Paris','Tokyo'],1]])
    ]);
  }
  if(!DB.get(K.users, null)){
    DB.set(K.users, [
      {id:'u1', name:'Admin', email:'admin@quizmaster.com', pass:'admin123', role:'admin'},
      {id:'u2', name:'Demo Student', email:'demo@quiz.com', pass:'demo123', role:'student'},
      {id:'u3', name:'Ayesha Khan', email:'ayesha@quiz.com', pass:'ayesha123', role:'student'},
      {id:'u4', name:'Bilal Ahmed', email:'bilal@quiz.com', pass:'bilal123', role:'student'},
      {id:'u5', name:'Sara Malik', email:'sara@quiz.com', pass:'sara123', role:'student'}
    ]);
    // Demo results so leaderboard/dashboard look alive (clearly demo data)
    const now = Date.now(), day = 86400000;
    DB.set(K.results, [
      {id:'r1', userId:'u3', quizId:'gk1', score:5, total:5, percent:100, time:214, pass:true, date:now-3*day},
      {id:'r2', userId:'u3', quizId:'sci1', score:4, total:5, percent:80, time:301, pass:true, date:now-2*day},
      {id:'r3', userId:'u4', quizId:'prog1', score:5, total:5, percent:100, time:180, pass:true, date:now-2*day},
      {id:'r4', userId:'u4', quizId:'cs1', score:4, total:5, percent:80, time:265, pass:true, date:now-1*day},
      {id:'r5', userId:'u5', quizId:'math1', score:3, total:5, percent:60, time:400, pass:true, date:now-1*day},
      {id:'r6', userId:'u5', quizId:'eng1', score:5, total:5, percent:100, time:150, pass:true, date:now-4*day},
      {id:'r7', userId:'u2', quizId:'isl1', score:4, total:5, percent:80, time:220, pass:true, date:now-5*day}
    ]);
  }
}
seedData();