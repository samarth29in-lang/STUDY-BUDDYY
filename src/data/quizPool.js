/**
 * Mixed pool of General Knowledge (GK) and student study topics across
 * Easy, Medium, and Hard difficulty levels.
 */
export const QUIZ_POOL = [
  // ================= EASY (12 questions) =================
  {
    id: 'ez-1',
    difficulty: 'Easy',
    topic: 'Web Dev',
    question: 'Which HTML tag is used to create a hyperlink?',
    options: ['<link>', '<a>', '<href>', '<nav>'],
    answerIndex: 1,
  },
  {
    id: 'ez-2',
    difficulty: 'Easy',
    topic: 'C Programming',
    question: 'Which format specifier prints an integer using printf() in C?',
    options: ['%c', '%f', '%d', '%s'],
    answerIndex: 2,
  },
  {
    id: 'ez-3',
    difficulty: 'Easy',
    topic: 'Python',
    question: 'Which keyword defines a function in Python?',
    options: ['func', 'define', 'def', 'lambda'],
    answerIndex: 2,
  },
  {
    id: 'ez-4',
    difficulty: 'Easy',
    topic: 'General Knowledge',
    question: 'Which planet in our solar system has the most moons confirmed?',
    options: ['Jupiter', 'Saturn', 'Uranus', 'Neptune'],
    answerIndex: 1,
  },
  {
    id: 'ez-5',
    difficulty: 'Easy',
    topic: 'Physics / Electronics',
    question: 'What is the SI unit of electrical resistance?',
    options: ['Volt', 'Ampere', 'Ohm', 'Watt'],
    answerIndex: 2,
  },
  {
    id: 'ez-6',
    difficulty: 'Easy',
    topic: 'Discrete Math',
    question: 'If Set A = {1, 2, 3} and Set B = {3, 4}, what is A ∩ B?',
    options: ['{1, 2}', '{3}', '{1, 2, 3, 4}', '∅'],
    answerIndex: 1,
  },
  {
    id: 'ez-7',
    difficulty: 'Easy',
    topic: 'Aptitude',
    question: 'A student completes 3 Pomodoro blocks of 25 minutes each. Total study minutes?',
    options: ['60 mins', '75 mins', '90 mins', '50 mins'],
    answerIndex: 1,
  },
  {
    id: 'ez-8',
    difficulty: 'Easy',
    topic: 'General Knowledge',
    question: 'Which Indian city is home to the headquarters of ISRO?',
    options: ['Pune', 'Hyderabad', 'Bengaluru', 'Chennai'],
    answerIndex: 2,
  },
  {
    id: 'ez-9',
    difficulty: 'Easy',
    topic: 'Web Dev',
    question: 'Which CSS property controls the space inside an element’s border?',
    options: ['margin', 'padding', 'gap', 'outline'],
    answerIndex: 1,
  },
  {
    id: 'ez-10',
    difficulty: 'Easy',
    topic: 'Python',
    question: 'What is the output of len([10, 20, 30, 40]) in Python?',
    options: ['3', '4', '5', '40'],
    answerIndex: 1,
  },
  {
    id: 'ez-11',
    difficulty: 'Easy',
    topic: 'Physics / Electronics',
    question: 'Which logic gate outputs HIGH (1) only when ALL inputs are HIGH (1)?',
    options: ['OR', 'XOR', 'AND', 'NAND'],
    answerIndex: 2,
  },
  {
    id: 'ez-12',
    difficulty: 'Easy',
    topic: 'General Knowledge',
    question: 'Who is known as the Father of the Indian Constitution?',
    options: ['Dr. Rajendra Prasad', 'Dr. B. R. Ambedkar', 'Sardar Patel', 'Jawaharlal Nehru'],
    answerIndex: 1,
  },

  // ================= MEDIUM (12 questions) =================
  {
    id: 'md-1',
    difficulty: 'Medium',
    topic: 'C Programming',
    question: 'What does the sizeof(char) operator return in standard C?',
    options: ['0', '1 byte', '2 bytes', '4 bytes'],
    answerIndex: 1,
  },
  {
    id: 'md-2',
    difficulty: 'Medium',
    topic: 'Web Dev',
    question: 'Which HTTP status code indicates a newly created resource after a POST call?',
    options: ['200 OK', '201 Created', '204 No Content', '304 Not Modified'],
    answerIndex: 1,
  },
  {
    id: 'md-3',
    difficulty: 'Medium',
    topic: 'Discrete Math',
    question: 'How many subsets does a set with 4 distinct elements have?',
    options: ['8', '12', '16', '24'],
    answerIndex: 2,
  },
  {
    id: 'md-4',
    difficulty: 'Medium',
    topic: 'Python',
    question: 'Which Python data type is immutable and preserves insertion order?',
    options: ['list', 'set', 'tuple', 'dict'],
    answerIndex: 2,
  },
  {
    id: 'md-5',
    difficulty: 'Medium',
    topic: 'Physics / Electronics',
    question: 'According to Ohm’s Law, if Voltage is 12V and Resistance is 4Ω, what is Current?',
    options: ['3 A', '48 A', '0.33 A', '8 A'],
    answerIndex: 0,
  },
  {
    id: 'md-6',
    difficulty: 'Medium',
    topic: 'Aptitude',
    question: 'If a train travels 180 km in 2.5 hours, what is its average speed?',
    options: ['68 km/h', '72 km/h', '75 km/h', '80 km/h'],
    answerIndex: 1,
  },
  {
    id: 'md-7',
    difficulty: 'Medium',
    topic: 'General Knowledge',
    question: 'Which protocol secures standard HTTP traffic using TLS encryption?',
    options: ['FTP', 'SSH', 'HTTPS', 'SMTP'],
    answerIndex: 2,
  },
  {
    id: 'md-8',
    difficulty: 'Medium',
    topic: 'Web Dev',
    question: 'In JavaScript, which method converts a JSON string into an object?',
    options: ['JSON.stringify()', 'JSON.parse()', 'Object.assign()', 'JSON.decode()'],
    answerIndex: 1,
  },
  {
    id: 'md-9',
    difficulty: 'Medium',
    topic: 'C Programming',
    question: 'Which memory region stores dynamically allocated blocks from malloc()?',
    options: ['Stack', 'Heap', 'Data Segment', 'CPU Register'],
    answerIndex: 1,
  },
  {
    id: 'md-10',
    difficulty: 'Medium',
    topic: 'Discrete Math',
    question: 'By De Morgan’s Law, ¬(P ∧ Q) is logically equivalent to:',
    options: ['¬P ∧ ¬Q', '¬P ∨ ¬Q', 'P ∨ ¬Q', 'P → Q'],
    answerIndex: 1,
  },
  {
    id: 'md-11',
    difficulty: 'Medium',
    topic: 'General Knowledge',
    question: 'Which river is the longest river flowing entirely within India?',
    options: ['Yamuna', 'Godavari', 'Narmada', 'Kaveri'],
    answerIndex: 1,
  },
  {
    id: 'md-12',
    difficulty: 'Medium',
    topic: 'Aptitude',
    question: 'What is 15% of 240?',
    options: ['24', '32', '36', '40'],
    answerIndex: 2,
  },

  // ================= HARD (12 questions) =================
  {
    id: 'hd-1',
    difficulty: 'Hard',
    topic: 'Discrete Math',
    question: 'In graph theory, every tree with n vertices has exactly how many edges?',
    options: ['n', 'n - 1', 'n + 1', '2n - 1'],
    answerIndex: 1,
  },
  {
    id: 'hd-2',
    difficulty: 'Hard',
    topic: 'C Programming',
    question: 'What is the time complexity of finding an element in a balanced Binary Search Tree?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    answerIndex: 1,
  },
  {
    id: 'hd-3',
    difficulty: 'Hard',
    topic: 'Web Dev',
    question: 'Which browser mechanism runs microtasks (Promises) before the next macrotask?',
    options: ['Web Worker Pool', 'Event Loop Microtask Queue', 'Service Worker Cache', 'Shadow DOM'],
    answerIndex: 1,
  },
  {
    id: 'hd-4',
    difficulty: 'Hard',
    topic: 'Physics / Electronics',
    question: 'What is the equivalent capacitance of two 6µF capacitors connected in series?',
    options: ['12 µF', '6 µF', '3 µF', '1.5 µF'],
    answerIndex: 2,
  },
  {
    id: 'hd-5',
    difficulty: 'Hard',
    topic: 'Python',
    question: 'Which dunder method makes a Python class instance iterable in a for-loop?',
    options: ['__call__', '__iter__', '__repr__', '__slots__'],
    answerIndex: 1,
  },
  {
    id: 'hd-6',
    difficulty: 'Hard',
    topic: 'Aptitude',
    question: 'In how many ways can 5 distinct books be arranged on a shelf?',
    options: ['60', '100', '120', '240'],
    answerIndex: 2,
  },
  {
    id: 'hd-7',
    difficulty: 'Hard',
    topic: 'Discrete Math',
    question: 'Which relation property holds if (a, b) ∈ R implies (b, a) ∈ R for all a, b?',
    options: ['Reflexive', 'Transitive', 'Symmetric', 'Antisymmetric'],
    answerIndex: 2,
  },
  {
    id: 'hd-8',
    difficulty: 'Hard',
    topic: 'General Knowledge',
    question: 'Which constitutional amendment lowered the voting age in India from 21 to 18?',
    options: ['42nd Amendment', '44th Amendment', '61st Amendment', '73rd Amendment'],
    answerIndex: 2,
  },
  {
    id: 'hd-9',
    difficulty: 'Hard',
    topic: 'Physics / Electronics',
    question: 'Which semiconductor device allows current primarily in one direction and emits light?',
    options: ['Zener Diode', 'LED', 'BJT', 'MOSFET'],
    answerIndex: 1,
  },
  {
    id: 'hd-10',
    difficulty: 'Hard',
    topic: 'C Programming',
    question: 'In C, what does a pointer declared as `int * const ptr` forbid?',
    options: [
      'Modifying *ptr',
      'Reassigning ptr to another address',
      'Dereferencing ptr',
      'Passing ptr to a function',
    ],
    answerIndex: 1,
  },
  {
    id: 'hd-11',
    difficulty: 'Hard',
    topic: 'Web Dev',
    question: 'Which HTTP header informs browsers which origins may read cross-origin responses?',
    options: [
      'Content-Security-Policy',
      'Access-Control-Allow-Origin',
      'Strict-Transport-Security',
      'X-Frame-Options',
    ],
    answerIndex: 1,
  },
  {
    id: 'hd-12',
    difficulty: 'Hard',
    topic: 'Aptitude',
    question: 'Two fair 6-sided dice are rolled. What is the probability their sum equals 7?',
    options: ['1/12', '1/6', '1/9', '5/36'],
    answerIndex: 1,
  },
];

export const DIFFICULTY_EXP = {
  Easy: { perCorrect: 20, bonus: 15 },
  Medium: { perCorrect: 35, bonus: 25 },
  Hard: { perCorrect: 50, bonus: 40 },
};

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Picks `count` questions for the selected difficulty, prioritizing unseen IDs
 * and resetting the difficulty's seen tracking once a cycle completes.
 */
export function pickRotatingQuestions(difficulty = 'Easy', seenQuestionIds = [], count = 5) {
  const pool = QUIZ_POOL.filter((q) => q.difficulty === difficulty);
  const seenSet = new Set(seenQuestionIds);

  const unseen = shuffleArray(pool.filter((q) => !seenSet.has(q.id)));
  if (unseen.length >= count) {
    const selected = unseen.slice(0, count);
    const updatedSeen = [...new Set([...seenQuestionIds, ...selected.map((q) => q.id)])];
    return { questions: selected, nextSeenIds: updatedSeen, cycled: false };
  }

  // Not enough unseen questions left in this difficulty -> reset this difficulty's cycle
  const difficultyIds = new Set(pool.map((q) => q.id));
  const clearedOtherSeen = seenQuestionIds.filter((id) => !difficultyIds.has(id));

  const remainingNeeded = count - unseen.length;
  const unseenIds = new Set(unseen.map((q) => q.id));
  const recycled = shuffleArray(pool.filter((q) => !unseenIds.has(q.id))).slice(
    0,
    remainingNeeded
  );

  const selected = [...unseen, ...recycled];
  const updatedSeen = [...new Set([...clearedOtherSeen, ...selected.map((q) => q.id)])];

  return { questions: selected, nextSeenIds: updatedSeen, cycled: true };
}
