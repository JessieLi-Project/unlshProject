// Sample content for the UN/SH prototype. Every name, date and photo here is a sample (stock photos).
// Swap for real mentors (with consent) and real sessions before launch.

const AREAS = {
  p: { name: 'People and ideas', line: 'You like working with and for people: health, teaching, business, community work.' },
  m: { name: 'Making things', line: 'You like making things that work: design, engineering, building products.' },
  d: { name: 'Data', line: 'You like patterns and puzzles: software, finance, research.' },
  s: { name: 'Stories and media', line: 'You like making things people see and hear: film, writing, media, marketing.' },
};

const AUD = { school: 'High school students, 16 to 18', uni: 'University students' };

// Each route step: t = title, d = one line; set = the setback (shown in yellow).
const PEOPLE = [
  { id: 'sofia', name: 'Sofia Alves', job: 'Documentary producer', areas: ['s'],
    route: [
      { t: 'Media studies', d: 'Loved films, but had never heard of a producer.' },
      { t: 'Unpaid production assistant', d: 'Six months fetching coffee and moving kit on shoots. Hard to afford, and where she met every later boss.', set: true },
      { t: 'Assistant producer', d: 'Booked locations, chased permissions and learned how a budget works.' },
      { t: 'Producer', d: 'Now takes documentaries from first idea to final edit.' },
    ],
    asks: ['Getting a first job with no contacts', 'What a producer does all day', 'Whether unpaid work is worth it'] },
  { id: 'aisha', name: 'Dr Aisha Rahman', job: 'Hospital doctor', areas: ['p'],
    route: [
      { t: 'Sciences', d: 'Biology, chemistry and maths at school.' },
      { t: 'Retook exams', d: 'Missed the grades for medicine, so she retook chemistry the next year.', set: true },
      { t: 'Medical degree', d: 'Six years of study, the later ones mostly on hospital wards.' },
      { t: 'Doctor', d: 'Works shifts in a hospital emergency department.' },
    ],
    asks: ['What retaking exams feels like, and what helped', 'Choosing medicine for the right reasons', 'A real week of shifts'] },
  { id: 'leo', name: 'Leo Martins', job: 'Founder', areas: ['p', 'd'],
    route: [
      { t: 'Business degree', d: 'Chose it because it kept his options open.' },
      { t: 'First company closed', d: 'His food delivery app ran out of money after a year.', set: true },
      { t: 'Product job', d: 'Joined a larger company to learn how good products grow.' },
      { t: 'Founder', d: 'Now runs a small team building booking software for clinics.' },
    ],
    asks: ['What failing in public is like', 'Using numbers to decide what to build', 'Do you need a business degree?'] },
  { id: 'maya', name: 'Maya Chen', job: 'Product designer', areas: ['m', 's'],
    route: [
      { t: 'Psychology', d: 'Studied how people think and decide.' },
      { t: 'Two rejections', d: 'Her first two design internship applications were turned down.', set: true },
      { t: 'Internship', d: 'Third try: a summer placement redesigning a banking app.' },
      { t: 'Designer', d: 'Designs the screens of a travel booking app.' },
    ],
    asks: ['Moving into design from another subject', 'What goes in a first portfolio', 'How designers work with engineers'] },
  { id: 'grace', name: 'Grace Lim', job: 'Secondary school teacher', areas: ['p', 's'],
    route: [
      { t: 'English', d: 'Thought she would work in publishing.' },
      { t: 'Gap year', d: 'A year of tutoring and café shifts while she worked out what she wanted.', set: true },
      { t: 'Teacher training', d: 'One year of study with two school placements.' },
      { t: 'Teacher', d: 'Teaches English to students aged 12 to 18.' },
    ],
    asks: ['How she knew teaching was right', 'What a gap year is really for', 'The hardest and best parts of the job'] },
  { id: 'daniel', name: 'Daniel Okafor', job: 'Software engineer', areas: ['d', 'm'],
    route: [
      { t: 'Maths', d: 'Enjoyed the problems, not the lectures.' },
      { t: 'Dropped out', d: 'Left university after his first year.', set: true },
      { t: 'Bootcamp', d: 'Twelve weeks of full-time coding, paid for with savings from a warehouse job.' },
      { t: 'Engineer', d: 'Builds the payment system for an online shop.' },
    ],
    asks: ['Leaving university, and what came next', 'Learning to code without a degree', 'What a normal working day looks like'] },
];

// Start times are in UTC (the Z); every visitor sees them in their own time zone.
const WEBINARS = [
  { id: 'how-documentaries-get-made', title: 'How documentaries get made', host: 'sofia', start: '2027-01-13T12:00:00Z', areas: ['s'], aud: ['school', 'uni'],
    blurb: 'Sofia shows how a documentary goes from a note on her phone to a film on screen, and how she got her first job with no contacts.',
    learn: ['The jobs on a film crew, and which are paid ways in', 'What she would do differently as an unpaid assistant', 'How to start making films while at school'] },
  { id: 'a-day-in-product-design', title: 'A day in product design', host: 'maya', start: '2027-01-14T12:00:00Z', areas: ['m', 's'], aud: ['school', 'uni'],
    blurb: 'Maya walks through one real working day, from talking to users to a finished screen, and how she moved into design from psychology.',
    learn: ['What product designers make, and who they work with', 'How to start a portfolio without a design degree', 'Why two rejections did not stop her'] },
  { id: 'resits-then-medicine', title: 'Retakes, then medicine', host: 'aisha', start: '2027-01-15T11:00:00Z', areas: ['p'], aud: ['school'],
    blurb: 'Aisha did not get the grades the first time. She explains what she did next, and what life as a hospital doctor is really like.',
    learn: ['Routes into medicine when results go wrong', 'What a hospital shift involves', 'Other health jobs worth knowing about'] },
  { id: 'your-first-company-might-close', title: 'Your first company might close', host: 'leo', start: '2027-01-16T10:00:00Z', areas: ['p', 'd'], aud: ['school', 'uni'],
    blurb: 'Leo started a company that closed. He shares what went wrong, what a product job taught him, and how he started again.',
    learn: ['What founders actually do in year one', 'How to test an idea with numbers', 'Jobs that teach you business before you start one'] },
  { id: 'teaching-honestly', title: 'Teaching, honestly', host: 'grace', start: '2027-01-19T12:30:00Z', areas: ['p', 's'], aud: ['school', 'uni'],
    blurb: 'Grace on the best and hardest parts of teaching, why she took a gap year, and how to tell if the classroom is for you.',
    learn: ['What a teacher’s week really looks like', 'How teacher training works', 'Other jobs for people who love explaining things'] },
  { id: 'leaving-university-learning-to-code', title: 'Leaving university, then learning to code', host: 'daniel', start: '2027-01-21T11:30:00Z', areas: ['d', 'm'], aud: ['school'],
    blurb: 'Daniel left his maths degree after one year. He explains how he learned to code, got his first engineering job, and what he tells people thinking of leaving.',
    learn: ['What software engineers do all day', 'Bootcamps, degrees and teaching yourself', 'Questions to ask before you leave a course'] },
  { id: 'your-first-design-portfolio', title: 'Your first design portfolio', host: 'maya', start: '2027-01-26T13:00:00Z', areas: ['m', 's'], aud: ['uni'],
    blurb: 'For university students who want a design job: what to put in a first portfolio, and what Maya looks for when she hires.',
    learn: ['Three projects that make a good first portfolio', 'How to show your thinking, not just screens', 'Where to find real problems to work on'] },
  { id: 'media-jobs-without-contacts', title: 'Media jobs without contacts', host: 'sofia', start: '2027-01-28T13:30:00Z', areas: ['s'], aud: ['uni'],
    blurb: 'Sofia on finding paid work in film and TV when you do not know anyone in the industry.',
    learn: ['Where entry-level media jobs are advertised', 'How to write to a producer', 'Building a reel while you study'] },
];

// The hour, the same for every session.
const AGENDA = [
  ['0 to 5 min', 'Welcome', 'A UN/SH host opens the session and explains how questions work.'],
  ['5 to 30 min', 'The real route', '{first} presents to the whole group: the route, setbacks included.'],
  ['30 to 55 min', 'Breakout rooms', 'Small groups, each with a host. This is where you ask your questions; the host checks each one first.'],
  ['55 to 60 min', 'Wrap-up', 'Back together for the answers every room wanted, and what to explore next.'],
];

// Get matched (Jessie, 11 Dec 2026): an ADPList-style dialogue box instead of a self-assessment.
// Four questions on their own page (16 Dec, after ADPList's flow): tick topics, tap what you are looking for, tap where
// you are, then tick who you want to hear from with a box for your own words, where an AI picks out the key points. In this design preview the key points
// come from the word lists below; the real version sends the cleaned words to an AI that returns the same ids.

// Topics a student can tick. people = the mentors who fit, best first; words = what the reader listens for.
const TOPICS = [
  { id: 'health', name: 'Health and medicine', people: ['aisha'], words: ['doctor', 'doctors', 'medicine', 'medical', 'nurse', 'nursing', 'health', 'hospital', 'biology', 'chemistry', 'patients'] },
  { id: 'teaching', name: 'Teaching', people: ['grace'], words: ['teach', 'teacher', 'teachers', 'teaching', 'tutor', 'tutoring', 'classroom', 'explaining'] },
  { id: 'business', name: 'Business', people: ['leo'], words: ['business', 'businesses', 'company', 'companies', 'entrepreneur', 'founder', 'startup', 'start-up', 'selling', 'marketing'] },
  { id: 'design', name: 'Design', people: ['maya'], words: ['design', 'designer', 'designing', 'art', 'drawing', 'draw', 'apps', 'websites', 'creative'] },
  { id: 'code', name: 'Coding and tech', people: ['daniel', 'leo'], words: ['code', 'coding', 'programming', 'software', 'computer', 'computers', 'tech', 'technology', 'games', 'developer'] },
  { id: 'numbers', name: 'Maths and money', people: ['daniel', 'leo'], words: ['maths', 'math', 'numbers', 'data', 'finance', 'money', 'economics', 'statistics', 'accounting'] },
  { id: 'media', name: 'Film and media', people: ['sofia', 'grace'], words: ['film', 'films', 'video', 'videos', 'documentary', 'documentaries', 'media', 'tv', 'youtube', 'photography', 'writing', 'journalism', 'stories'] },
];

// What are you looking for right now? (tap one)
const LOOKING = [
  { id: 'ideas', name: 'Ideas for what I could do' },
  { id: 'real', name: 'What a job is really like' },
  { id: 'way-in', name: 'How to get into a job I like' },
  { id: 'unsure', name: 'Not sure yet, and that’s OK' },
];

// Who would you like to hear from? (tick any). short = the reason shown on a match.
const HEAR_FROM = [
  { id: 'setback', name: 'Someone who bounced back from a setback', short: 'Bounced back from a setback', people: ['aisha', 'maya', 'leo'] },
  { id: 'change', name: 'Someone who changed direction', short: 'Changed direction', people: ['maya', 'grace', 'daniel'] },
  { id: 'contacts', name: 'Someone who started with no contacts', short: 'Started with no contacts', people: ['sofia', 'maya'] },
  { id: 'own-route', name: 'Someone who skipped the usual route', short: 'Skipped the usual route', people: ['daniel', 'grace'] },
  { id: 'own-thing', name: 'Someone who started their own thing', short: 'Started their own thing', people: ['leo'] },
];

// Where are you right now? (tap one). aud = the webinars open to you.
const STAGES = [
  { id: 'school', name: 'At high school', aud: ['school'] },
  { id: 'uni', name: 'At university', aud: ['uni'] },
  { id: 'between', name: 'Finished school, deciding what’s next', aud: ['school', 'uni'] },
];

// What the reader listens for in your own words, beyond topics: each signal is a key point that points to a HEAR_FROM id.
const SIGNALS = [
  { kp: 'Getting past a setback', who: 'setback', words: ['grades', 'grade', 'exam', 'exams', 'results', 'failed', 'fail', 'failing', 'rejected', 'rejection', 'rejections', 'retake', 'resit', 'setback'] },
  { kp: 'Feeling worried', who: 'setback', words: ['worried', 'worry', 'worries', 'nervous', 'scared', 'anxious', 'stressed', 'afraid'] },
  { kp: 'Changing direction', who: 'change', words: ['changed direction', 'change direction', 'changing direction', 'changed course', 'change course', 'changed my mind', 'switch subjects', 'switched subjects', 'switch course', 'wrong subject', 'wrong course', 'different subject'] },
  { kp: 'Not sure what to choose', who: 'change', words: ['not sure', 'unsure', 'confused', 'don\'t know what', 'no idea', 'undecided'] },
  { kp: 'Starting with no contacts', who: 'contacts', words: ['contacts', 'connections', 'networking', 'know anyone', 'know anybody', 'nobody', 'no one'] },
  { kp: 'Another route than a degree', who: 'own-route', words: ['gap year', 'bootcamp', 'apprenticeship', 'drop out', 'dropped out', 'without a degree', 'skip university'] },
  { kp: 'Starting your own thing', who: 'own-thing', words: ['own business', 'own company', 'my own thing', 'side project'] },
];

// No topics or signals at all: three very different routes to start with.
const STARTERS = ['aisha', 'maya', 'daniel'];
const WORDS_MAX = 300;
