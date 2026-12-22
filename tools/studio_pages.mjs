// The premium single pages: [category, theme, id, title, small line, blurb, rows, header options].
// Sections and their options are explained in studio.mjs.
import { range } from './planner_sheet.mjs';

const ESS = 'Planner Essentials', ORG = 'Planning & Organization', FIT = 'Health & Wellness', WELL = 'Well-Being', DIARY = 'Diary & Journaling', MONEY = 'Finance & Budget', STUDY = 'Academic', HOME = 'Home & Event', FAITH = 'Faith & Spirit', LOVE = 'Love & Family', FUN = 'Travel & Hobbies', WORK = 'Work & Business';

export const PAGES = [
  // ── Planner Essentials ──
  [ESS, 'gold', 'golden-day', 'THE GOLDEN DAY', 'Plan it beautifully, live it slowly', 'A luxury marble and gold page for one important day', [
    [1.1, [1, 'quote', '', { say: 'Today I choose calm over hurry', c: '✨' }]],
    [5, [1, 'num', 'Three things that matter', { n: 3 }], [1, 'mood', 'How I feel', { set: [['😍', 'Amazing'], ['😌', 'Calm'], ['😐', 'Okay'], ['😢', 'Sad']], rows: 2 }]],
    [9, [1.2, 'hours', 'My hours', { from: 7, to: 19 }], [1, 'todo', 'To do', { n: 11 }]],
    [3.2, [1, 'lines', 'The best part of today', { icon: '💎' }], [1, 'rate', 'Water', { c: '💧', n: 8, rows: 2, icon: '🥛' }]]], { days: true }],
  [ESS, 'retro', 'groovy-day', 'Groovy Day', 'Good vibes and a good plan', 'A sunny seventies day plan with big feelings', [
    [3, [1.3, 'chips', "Today's vibe", { set: [['🌼', 'Peaceful'], ['🔥', 'On fire'], ['🪩', 'Dancing'], ['😴', 'Sleepy'], ['🌈', 'Hopeful']] }], [1, 'rate', 'Energy', { c: '⚡', n: 5 }]],
    [7, [1, 'todo', 'Get it done, baby', { n: 7, icon2: '✌️' }], [1, 'hours', 'The groove', { from: 8, to: 20, step: 2 }]],
    [3.4, [1, 'lines', 'Song of the day', { icon: '🎵' }], [1, 'lines', 'Something to laugh about', { icon: '😄' }], [1, 'photo', 'Snapshot', {}]]], { days: true }],
  [ESS, 'neon', 'night-owl', 'NIGHT OWL', 'For people who come alive after dark', 'A neon evening-to-night planner', [
    [7, [1, 'hours', 'Night shift', { from: 18, to: 26 }], [1, 'todo', 'Main missions', { n: 6, icon2: '⚡' }]],
    [2.4, [1, 'rate', 'Focus', { c: '🎧', n: 6 }], [1, 'rate', 'Snacks and drinks', { c: '🥤', n: 6 }]],
    [3.4, [1.2, 'lines', 'Ideas at 2 AM', { icon: '💡' }], [1, 'todo', 'Before I sleep', { items: ['Phone away', 'Brush teeth', 'Set the alarm'] }]]], {}],
  [ESS, 'botanic', 'sunday-reset', 'Sunday Reset', 'Tidy the home, tidy the mind', 'A calm weekly reset for home, body and week ahead', [
    [6, [1, 'todo', 'Home', { items: ['Change the sheets', 'Wash and fold', 'Clear the fridge', 'Water the plants', 'Empty the bins'], icon: '🏡' }], [1, 'todo', 'Me', { items: ['Long shower', 'Skin and nails', 'Walk outside', 'Call someone I love', 'Early night'], icon: '🛁' }]],
    [5, [1, 'week', 'The week ahead', { icon: '📅' }]],
    [4, [1, 'lines', 'What went well last week', { icon: '🌱' }], [1, 'num', 'Meals to cook', { n: 4, icon: '🍲' }]]], { date: 'Week of' }],
  // ── Planning & Organization ──
  [ORG, 'dawn', 'bucket-list', 'Before I Am Old', 'A bucket list worth living', 'Thirty big and small dreams to tick off', [
    [1, [1, 'quote', '', { say: 'One day is a day I choose', c: '🌅' }]],
    [11, [1, 'todo', 'Places and adventures', { n: 11, icon2: '🌍' }], [1, 'todo', 'Things to try and learn', { n: 11, icon2: '⭐' }]],
    [2.6, [1, 'photo', 'My dream in a picture', { c: '🏝️' }], [1.4, 'lines', 'The very first one I will do', {}]]], { date: 'Started' }],
  [ORG, 'y2k', 'habit-month', 'Habit Glow-Up', '31 days, four habits, one new me', 'A month of habits to light up day by day', [
    [2.1, [1, 'num', 'Habit one and two', { n: 2, icons: ['💖', '🦋'] }], [1, 'num', 'Habit three and four', { n: 2, icons: ['💿', '🎀'] }]],
    [5, [1, 'month', 'Habit one', { c: '💖', per: 7 }], [1, 'month', 'Habit two', { c: '🦋', per: 7 }]],
    [5, [1, 'month', 'Habit three', { c: '💿', per: 7 }], [1, 'month', 'Habit four', { c: '🎀', per: 7 }]],
    [1.7, [1.4, 'lines', 'My prize when I finish', { icon: '🎁' }], [1, 'rate', 'How proud am I?', { c: '👑' }]]], { date: 'Month' }],
  [ORG, 'ocean', 'goal-climb', 'Climb to My Goal', 'Every wave starts small', 'Five steps up to one goal', [
    [2, [1.4, 'lines', 'My goal', { icon: '🎯' }], [1, 'lines', 'Finish by', { icon: '📅' }]],
    [6.4, [1, 'climb', 'The way up', { n: 5 }]],
    [3.4, [1, 'lines', 'Why I want it', { icon: '💙' }], [1, 'lines', 'What could stop me', { icon: '🌧️' }], [1, 'lines', 'Who can help', { icon: '🤝' }]],
    [1.9, [1, 'scale', 'How far am I?', { ends: ['Just started', 'I did it!'] }]]], { date: 'Start' }],
  [ORG, 'notebook', 'mind-map', 'My Mind Map', 'Get it out of your head', 'One idea in the middle, six thoughts around it', [
    [9, [1, 'mind', 'Thought', { bare: true }]],
    [3.4, [1, 'todo', 'What I will do with it', { n: 4 }], [1, 'lines', 'Loose ends', { icon: '📎' }]]], {}],
  [ORG, 'berry', 'focus-timer', 'Focus Timer', '25 minutes of work, 5 of rest', 'Plan the day in short rounds and count them', [
    [1.8, [1, 'lines', 'The one thing today', { icon: '🎯' }]],
    [7, [1, 'table', 'Rounds', { cols: [['What I will do', 3], ['Rounds', 1], ['What got in the way', 2], ['🍓', 0.6]], n: 8 }]],
    [2.6, [1, 'month', 'Rounds finished', { n: 12, per: 12, c: '🍒' }]],
    [2.6, [1, 'todo', 'Small breaks', { items: ['Stretch', 'Drink water', 'Look outside'] }], [1, 'rate', 'My focus today', { c: '🧠' }]]], {}],
  [ORG, 'party', 'life-admin', 'Life Admin Party', 'The boring things, made fun', 'Calls, bills, forms and errands in one place', [
    [5, [1, 'todo', 'Calls and messages', { n: 5, icon2: '☎️' }], [1, 'todo', 'Forms and papers', { n: 5, icon2: '📝' }]],
    [5, [1, 'todo', 'Errands', { n: 5, icon2: '🚗' }], [1, 'todo', 'Fix and book', { n: 5, icon2: '🔧' }]],
    [2.6, [1, 'lines', 'Waiting for an answer', { icon: '⏳' }], [1, 'lines', 'My treat afterwards', { icon: '🧁' }]]], { date: 'Week of' }],
  // ── Health & Wellness ──
  [FIT, 'sport', 'workout-card', 'BEAST MODE', 'Show up. Lift. Repeat.', 'A strong workout card with sets, cardio and recovery', [
    [2, [1.6, 'chips', 'Today I train', { set: [['💪', 'Arms'], ['🏃', 'Legs'], ['🧘', 'Core'], ['🚴', 'Cardio'], ['🏋️', 'Full body']] }], [1, 'rate', 'Energy', { c: '🔥' }]],
    [7.6, [1, 'table', 'The work', { cols: [['Exercise', 2.6], ['Sets', 0.8], ['Reps', 0.8], ['Weight', 1], ['🏆', 0.6]], n: 9 }]],
    [2.6, [1, 'lines', 'Cardio and distance', { icon: '👟' }], [1, 'rate', 'Water', { c: '💧', n: 8, rows: 2 }]],
    [2.2, [1, 'scale', 'How hard was it?', { ends: ['Easy', 'All out'] }]]], { days: true }],
  [FIT, 'lemon', 'food-water', 'Fresh & Fed', 'Eat the rainbow', 'Meals, water and fruit for one bright day', [
    [4, [1, 'lines', 'Breakfast', { icon: '🍳' }], [1, 'lines', 'Lunch', { icon: '🥗' }]], [4, [1, 'lines', 'Dinner', { icon: '🍲' }], [1, 'lines', 'Snacks', { icon: '🍎' }]],
    [2, [1.3, 'rate', 'Water', { c: '💧', n: 8 }], [1, 'rate', 'Fruit and veg', { c: '🥕' }]],
    [2.2, [1, 'mood', 'After eating I felt', { set: [['😋', 'Happy'], ['⚡', 'Full of energy'], ['😴', 'Heavy'], ['😣', 'Unwell']] }]],
    [2.4, [1, 'todo', 'To buy', { n: 2, cols: 3, icon2: '🛒' }]]], { days: true }],
  [FIT, 'rose', 'cycle-calendar', 'My Cycle', 'Be gentle with yourself', 'A soft cycle calendar with signs, mood and care', [
    [4.4, [1, 'month', 'Days of my cycle', { n: 35, per: 12, c: '🩸' }]],
    [2.6, [1, 'chips', 'Signs today', { set: [['😣', 'Cramps'], ['🤯', 'Headache'], ['😴', 'Tired'], ['🍫', 'Cravings'], ['😢', 'Tearful'], ['✨', 'Glowing']] }]],
    [3.2, [1, 'todo', 'What helps me', { items: ['Warm bath', 'Tea and rest', 'Slow walk'], icon2: '🌸' }], [1, 'lines', 'Notes for the doctor', { icon: '🩺' }]],
    [2, [1, 'lines', 'Next one expected', { icon: '📅' }], [1, 'rate', 'Kindness to myself', { c: '💕' }]]], { date: 'Month' }],
  [FIT, 'midnight', 'sleep-dream', 'Sleep & Dreams', 'What the moon told me', 'Track the night and catch the dream', [
    [2.4, [1, 'ask', 'My night', { q: [['🌙', 'Asleep at'], ['☀️', 'Awake at']], side: 0.46 }], [1.2, 'rate', 'Hours slept', { c: '⭐', n: 10, rows: 2 }]],
    [2.4, [1, 'mood', 'I woke up', { set: [['😄', 'Fresh'], ['🙂', 'Rested'], ['🥱', 'Sleepy'], ['😣', 'Sore'], ['😰', 'Uneasy']] }]],
    [6, [1.6, 'lines', 'The dream', { icon: '💭' }], [1, 'photo', 'Draw or add it', { c: '🎨' }]],
    [2.6, [1, 'todo', 'Before bed', { items: ['No screens', 'Dark room', 'Slow breathing'], icon2: '🌙' }], [1, 'lines', 'What it might mean', { icon: '🔮' }]]], { date: 'Night of' }],
  [FIT, 'office', 'health-file', 'My Health File', 'Everything the doctor will ask', 'Medicines, visits and numbers in one clear page', [
    [5, [1, 'table', 'Medicines', { cols: [['Name', 2.4], ['How much', 1.2], ['When', 1.2], ['💊', 0.6]], n: 5, icon: '💊' }]],
    [4.6, [1, 'table', 'Visits', { cols: [['Date', 1], ['Doctor', 1.6], ['What for', 2], ['Next step', 2]], n: 4, icon: '🩺' }]],
    [3.4, [1, 'ask', 'My numbers', { q: ['Blood pressure', 'Weight', 'Blood type', 'Allergies'], side: 0.46 }], [1, 'lines', 'Questions to ask', { icon: '❓' }]]], { date: 'Updated' }],
  [FIT, 'sakura', 'skin-ritual', 'Skin Ritual', 'Slow hands, soft skin', 'Morning and evening skin care with a weekly check', [
    [4.6, [1, 'todo', 'Morning', { items: ['Cleanse', 'Tone', 'Serum', 'Cream', 'Sunscreen'], icon2: '🌸' }], [1, 'todo', 'Evening', { items: ['Remove make-up', 'Cleanse', 'Treat', 'Night cream', 'Lip balm'], icon2: '🌙' }]],
    [3.6, [1, 'track', 'My week', { items: [['🌸', 'Morning'], ['🌙', 'Evening'], ['🧖', 'Mask']] }]],
    [2.2, [1, 'mood', 'My skin today', { set: [['🥰', 'Glowing'], ['🙂', 'Calm'], ['😐', 'Dry'], ['😣', 'Red']] }], [1, 'rate', 'Water', { c: '💧', n: 6 }]],
    [2.6, [1, 'lines', 'New things I tried', { icon: '🧴' }], [1, 'photo', 'My skin', {}]]], { date: 'Week of' }],
  [FIT, 'candy', 'body-measures', 'Feeling Good', 'Numbers are only numbers', 'Kind body measures over eight weeks', [
    [5.4, [1, 'table', 'Eight weeks', { cols: [['Week', 1.2], ['Weight', 1], ['Waist', 1], ['Hips', 1], ['Arms', 1], ['💪', 0.7]], rows: range(8).map((n) => `Week ${n}`) }]],
    [2.6, [1, 'photo', 'Before', {}], [1, 'photo', 'Now', {}], [1.3, 'lines', 'What my body can do', { icon: '🤸' }]],
    [2.2, [1, 'rates', 'This week', { items: [['🏃', 'Moving'], ['🥦', 'Eating well'], ['😴', 'Sleep']] }]]], { date: 'Start' }],
  // ── Well-Being ──
  [WELL, 'kraft', 'gratitude-jar', 'Gratitude Jar', 'Small good things add up', 'Fill the jar with one good thing at a time', [
    [8, [1, 'jar', 'The jar', { n: 10, step: 1, unit: '', c: '💛' }], [1.7, 'num', 'Ten good things', { n: 10 }]],
    [3.4, [1, 'lines', 'Someone I want to thank', { icon: '💌' }], [1, 'photo', 'A picture that makes me smile', {}]],
    [1, [1, 'quote', '', { say: 'Enough is a feast', c: '🌼' }]]], {}],
  [WELL, 'cloud', 'worry-cloud', 'Let the Clouds Pass', 'A page for heavy days', 'Put the worry down, look at it, let it go', [
    [2.4, [1, 'mood', 'Right now I feel', { set: [['😰', 'Worried'], ['😡', 'Angry'], ['😢', 'Sad'], ['😣', 'Stressed'], ['😌', 'Calmer']] }]],
    [3.6, [1, 'lines', 'What is on my mind', { icon: '☁️' }]],
    [3.6, [1, 'lines', 'I can change', { icon: '🔑' }], [1, 'lines', 'I can let go of', { icon: '🎈' }]],
    [3, [1, 'todo', 'Breathe first', { items: ['In for four', 'Hold for four', 'Out for six'], icon2: '☁️' }], [1, 'lines', 'One tiny next step', { icon: '👣' }]],
    [1.8, [1, 'scale', 'How big does it feel now?', { ends: ['Tiny', 'Huge'] }]]], {}],
  [WELL, 'candy', 'self-love-bingo', 'Self-Love Bingo', 'Tap one every time you do it', 'Twenty sweet little ways to look after yourself', [
    [9, [1, 'chips', 'My card', { rows: 4, set: [['🛁', 'Long bath'], ['📖', 'Read a chapter'], ['💐', 'Buy flowers'], ['🎧', 'Favourite song'], ['📵', 'Phone off'], ['🍵', 'Quiet tea'], ['🚶', 'Slow walk'], ['💌', 'Kind message'], ['🧁', 'Sweet treat'], ['😴', 'Nap'], ['🎨', 'Make something'], ['🧘', 'Stretch'], ['☀️', 'Sit in the sun'], ['🫶', 'Hug someone'], ['📷', 'Take a photo'], ['🧹', 'Tidy a corner'], ['🕯️', 'Light a candle'], ['🪩', 'Dance'], ['🥗', 'Eat well'], ['🌙', 'Early night']] }]],
    [2.4, [1, 'lines', 'Three things I like about me', { icon: '💖' }], [1, 'lines', 'My prize for a full row', { icon: '🎁' }]]], { date: 'Week of' }],
  [WELL, 'gold', 'vision-board', 'VISION BOARD', 'See it first, then live it', 'Six picture frames for the life you want', [
    [1, [1, 'quote', '', { say: 'I am building something beautiful' }]],
    [5, [1.3, 'photo', 'Home and life', { c: '🏡', say: 'Home and life' }], [1, 'photo', 'Love and people', { c: '💕', say: 'Love and people' }], [1, 'photo', 'Work and money', { c: '💼', say: 'Work and money' }]],
    [5, [1, 'photo', 'Health', { c: '🧘', say: 'Health' }], [1, 'photo', 'Places', { c: '✈️', say: 'Places' }], [1.3, 'photo', 'The new me', { c: '👑', say: 'The new me' }]],
    [2.6, [1, 'lines', 'My word for the year', { icon: '✨' }], [1, 'lines', 'My first brave step', { icon: '👣' }]]], { date: 'Year' }],
  [WELL, 'boho', 'life-check', 'Life Check-In', 'Eight parts of a full life', 'Rate eight parts of life and choose one to grow', [
    [8, [1, 'rates', 'How full is each one?', { items: [['🩺', 'Health'], ['👨', 'Family'], ['👯', 'Friends'], ['💕', 'Love'], ['💼', 'Work'], ['💰', 'Money'], ['🎨', 'Fun'], ['🙏', 'Inner peace']], n: 8 }]],
    [3.4, [1, 'lines', 'The fullest part, and why', { icon: '🌾' }], [1, 'lines', 'The part I want to grow', { icon: '🌱' }]],
    [2, [1, 'todo', 'Three small ways to grow it', { n: 1, cols: 3 }]]], {}],
  [WELL, 'forest', 'phone-detox', 'Off the Grid', '30 days with less screen and more sky', 'A thirty-day phone detox with a prize every ten days', [
    [6.4, [1, 'month', 'Thirty days', { n: 30, per: 10, c: '🌲', every: 10, prize: '🦊' }]],
    [3.4, [1, 'todo', 'My rules', { items: ['No phone in bed', 'No phone at meals', 'One hour offline'], icon2: '📵' }], [1, 'todo', 'Instead I will', { items: ['Walk', 'Read', 'Call a friend'], icon2: '🍄' }]],
    [2.6, [1, 'lines', 'Screen time before', { icon: '📱' }], [1, 'lines', 'Screen time after', { icon: '🏕️' }], [1, 'lines', 'What I noticed', { icon: '👀' }]]], { date: 'Start' }],
  [WELL, 'lavender', 'affirmation-page', 'Words I Live By', 'Say them out loud', 'Affirmations to read, write and believe', [
    [3, [1, 'quote', '', { say: 'I am enough\nI am growing\nGood things find me', c: '🪻' }]],
    [4.6, [1.4, 'num', 'My own words', { n: 5, icons: ['💜', '🦋', '✨', '🌙', '🌸'] }], [1, 'photo', 'Me at my best', { c: '🪞' }]],
    [3.6, [1, 'track', 'I said them', { items: [['☀️', 'Morning'], ['🌙', 'Night'], ['🪞', 'In the mirror']] }]],
    [2, [1, 'scale', 'How much I believe them', { ends: ['Not yet', 'With all my heart'] }]]], { date: 'Week of' }],
  // ── Diary & Journaling ──
  [DIARY, 'kraft', 'scrapbook-day', 'Scrapbook Day', 'Stick it, write it, keep it', 'Photos, tape and little notes from one day', [
    [5, [1.3, 'photo', 'Best moment', { c: '📸' }], [1, 'lines', 'What happened', { icon: '📌' }]],
    [4, [1, 'lines', 'Who was there', { icon: '👯' }], [1.3, 'photo', 'Another one', { c: '🎞️' }]],
    [2.4, [1, 'chips', 'The day in stickers', { set: ['☀️', '🌧️', '🍕', '🎵', '😍', '🚗', '🎂', '💤'] }]],
    [1.8, [1, 'lines', 'Words I want to remember', {}]]], { days: true }],
  [DIARY, 'type', 'typed-letter', 'Letter to Myself', 'To be opened later', 'An old typewriter letter to your future self', [
    [9, [1, 'lines', 'Dear me,', { icon: '✉️' }]],
    [2.2, [1, 'lines', 'Open this on', { icon: '🔒' }], [1, 'lines', 'Signed', { icon: '🖋️' }]]], {}],
  [DIARY, 'autumn', 'cosy-memory', 'A Cosy Memory', 'Warm socks, soft light', 'Keep one autumn memory with all five senses', [
    [4.4, [1, 'photo', 'The memory', {}], [1.1, 'lines', 'Where and when', { icon: '🍁' }]],
    [6, [1, 'ask', 'Five senses', { q: [['👀', 'I saw'], ['👂', 'I heard'], ['🌸', 'I smelled'], ['🍪', 'I tasted'], ['🧶', 'I felt']], side: 0.26 }]],
    [2.8, [1.4, 'lines', 'Why I keep it', { icon: '🧡' }], [1, 'rate', 'How warm is it?', { c: '🔥' }]]], {}],
  [DIARY, 'love', 'heart-diary', 'Dear Heart', 'Say what you feel', 'A soft page for big feelings', [
    [2.4, [1, 'mood', 'My heart is', { set: [['💖', 'Full'], ['💛', 'Warm'], ['💙', 'Quiet'], ['🖤', 'Heavy'], ['🤍', 'Healing']] }]],
    [6.4, [1, 'lines', 'Dear heart,', {}]],
    [3, [1, 'lines', 'I forgive', { icon: '🕯️' }], [1, 'lines', 'I am thankful for', { icon: '🌹' }]]], { days: true }],
  [DIARY, 'pixel', 'player-log', 'PLAYER LOG', 'Level up real life', 'A video game diary: quests, coins and boss fights', [
    [2.4, [1, 'rate', 'Health', { c: '💖', n: 6 }], [1, 'rate', 'Coins earned', { c: '🪙', n: 6 }]],
    [5.4, [1, 'todo', 'Quests', { n: 6, icon2: '⭐' }], [1, 'lines', 'Boss fight of the day', { icon: '👾' }]],
    [3.4, [1, 'lines', 'Loot I found', { icon: '💎' }], [1, 'lines', 'Save point: how it ended', { icon: '🕹️' }]],
    [1.9, [1, 'scale', 'My level today', {}]]], {}],
  // ── Finance & Budget ──
  [MONEY, 'gold', 'luxe-budget', 'MONTHLY BUDGET', 'Every coin has a job', 'An elegant plan for money in and money out', [
    [3.8, [1, 'table', 'Money in', { cols: [['From', 2], ['Plan', 1], ['Real', 1]], n: 3, icon: '💰' }], [1, 'table', 'Saving', { cols: [['For', 2], ['Plan', 1], ['Real', 1]], n: 3, icon: '🏦' }]],
    [7, [1, 'table', 'Money out', { cols: [['What', 2.4], ['Plan', 1], ['Real', 1], ['Left', 1], ['💎', 0.6]], rows: ['Home', 'Food', 'Transport', 'Bills', 'Health', 'Family', 'Fun', 'Giving'], icon: '🧾' }]],
    [2.6, [1, 'ask', 'In total', { q: ['In', 'Out', 'Left'], side: 0.3 }], [1, 'lines', 'Next month I will', {}]]], { date: 'Month' }],
  [MONEY, 'berry', 'piggy-goal', 'Piggy Bank Goal', 'Ten little steps to a big treat', 'Fill the piggy bank ten percent at a time', [
    [2, [1.4, 'lines', 'I am saving for', { icon: '🎁' }], [1, 'lines', 'How much', { icon: '💵' }]],
    [8, [1, 'jar', 'The bank', { c: '🐷' }], [1.6, 'table', 'What I put in', { cols: [['Date', 1], ['How much', 1.2], ['🪙', 0.5]], n: 9 }]],
    [2.6, [1, 'photo', 'The treat', { c: '🛍️' }], [1.5, 'lines', 'How I will save faster', { icon: '💡' }]]], { date: 'Start' }],
  [MONEY, 'cafe', 'no-spend', 'No-Spend Month', 'Coffee at home counts', 'Light up every day you spend nothing extra', [
    [6, [1, 'month', 'Days with no spending', { n: 31, per: 8, c: '☕' }]],
    [3.4, [1, 'todo', 'Allowed', { items: ['Food at home', 'Bills', 'Travel to work'] }], [1, 'todo', 'Not this month', { items: ['Eating out', 'New clothes', 'Online shopping'] }]],
    [2.8, [1, 'lines', 'I nearly bought', { icon: '🛒' }], [1, 'lines', 'Money I kept', { icon: '💰' }]]], { date: 'Month' }],
  [MONEY, 'wine', 'bill-book', 'The Bill Book', 'Paid, done, peaceful', 'All bills and due dates for a year, in velvet and gold', [
    [9.4, [1, 'table', 'Bills', { cols: [['Bill', 2.2], ['Due', 0.9], ['How much', 1.1], ['How I pay', 1.4], ['✅', 0.6]], n: 12, icon: '🧾' }]],
    [2.8, [1, 'lines', 'To cancel', { icon: '✂️' }], [1, 'lines', 'Coming up', { icon: '🔔' }]]], { date: 'Month' }],
  [MONEY, 'sport', 'debt-crusher', 'DEBT CRUSHER', 'One hit at a time', 'Knock out what you owe, step by step', [
    [4.6, [1, 'table', 'What I owe', { cols: [['Who', 2], ['How much', 1.2], ['Each month', 1.2], ['Done by', 1.2], ['🔥', 0.6]], n: 5 }]],
    [4.4, [1, 'month', 'Payments made', { n: 24, per: 12, c: '💪', every: 6, prize: '🏆' }]],
    [3, [1, 'lines', 'Extra money I can find', { icon: '💵' }], [1, 'lines', 'How it will feel when it is gone', { icon: '🥇' }]]], { date: 'Start' }],
  // ── Academic ──
  [STUDY, 'notebook', 'study-day', 'Study Day', 'One page at a time', 'Subjects, time and a check of what stuck', [
    [6, [1, 'table', 'Subjects', { cols: [['Subject', 1.6], ['What to study', 2.4], ['Minutes', 0.9], ['✅', 0.6]], n: 6, icon: '📚' }]],
    [4, [1, 'todo', 'Homework', { n: 4, icon2: '✏️' }], [1, 'lines', 'What I still do not get', { icon: '❓' }]],
    [2.2, [1, 'rate', 'Focus', { c: '🧠' }], [1, 'rate', 'Breaks taken', { c: '🍎' }]]], { days: true }],
  [STUDY, 'chalk', 'class-timetable', 'My Timetable', 'Monday to Friday', 'A blackboard timetable for the school week', [
    [9, [1, 'table', 'The week', { cols: [['Time', 1], ['Mon', 1.4], ['Tue', 1.4], ['Wed', 1.4], ['Thu', 1.4], ['Fri', 1.4]], rows: ['8:00', '9:00', '10:00', '11:00', '12:00', '1:00', '2:00', '3:00'] }]],
    [3, [1, 'todo', 'Bring with me', { n: 3, icon2: '🍎' }], [1, 'lines', 'Clubs and sport', { icon: '⚽' }]]], { date: 'Term' }],
  [STUDY, 'neon', 'exam-countdown', 'EXAM MODE', 'Three weeks. You have got this.', 'Count down 21 days and light up each one', [
    [2, [1.4, 'lines', 'Exam', { icon: '📝' }], [1, 'lines', 'Day and time', { icon: '⏰' }]],
    [4.6, [1, 'month', '21 days to go', { n: 21, per: 7, c: '⚡', every: 7, prize: '🚀' }]],
    [5, [1, 'table', 'Topics', { cols: [['Topic', 2.6], ['Read', 0.8], ['Practised', 1.2], ['⭐', 0.6]], n: 6 }]],
    [2, [1, 'scale', 'How ready am I?', { ends: ['Not yet', 'Bring it on'] }]]], { date: null }],
  [STUDY, 'type', 'cue-notes', 'Lecture Notes', 'Cues on the left, notes on the right', 'Cue, note and summary boxes for any class', [
    [1.6, [1, 'lines', 'Subject', {}], [1, 'lines', 'Topic', {}]],
    [9, [1, 'lines', 'Cues and questions', { icon: '❓' }], [2.3, 'lines', 'Notes', { icon: '🖋️' }]],
    [2.8, [1, 'lines', 'In three sentences', { icon: '💡' }]]], {}],
  [STUDY, 'atlas', 'language-trip', 'Language Trip', 'New words, new worlds', 'New words, a phrase to say and four skills to rate', [
    [6.4, [1, 'table', 'New words', { cols: [['Word', 1.4], ['Say it like', 1.4], ['Means', 1.6], ['🌍', 0.6]], n: 8 }]],
    [3, [1, 'lines', 'My sentence today', { icon: '💬' }], [1, 'lines', 'A mistake that taught me', { icon: '🧭' }]],
    [3, [1, 'rates', 'Today I practised', { items: [['👂', 'Listening'], ['🗣️', 'Speaking'], ['📖', 'Reading'], ['✏️', 'Writing']] }]]], { days: true }],
  // ── Home & Event ──
  [HOME, 'berry', 'cleaning-week', 'Squeaky Clean', 'A little every day', 'A cleaning plan room by room', [
    [6, [1, 'track', 'Every day', { items: [['🛌', 'Make beds'], ['🍽️', 'Dishes'], ['🧹', 'Sweep'], ['🧺', 'Laundry'], ['🧼', 'Wipe counters'], ['📦', 'Put things back']] }]],
    [5, [1, 'todo', 'Kitchen', { n: 4, icon: '🍳' }], [1, 'todo', 'Bathroom', { n: 4, icon: '🛁' }], [1, 'todo', 'Bedrooms', { n: 4, icon: '🛌' }]],
    [2, [1, 'lines', 'To buy', { icon: '🧴' }], [1, 'lines', 'Once a month', { icon: '📅' }]]], { date: 'Week of' }],
  [HOME, 'party', 'party-plan', 'Party Time!', 'Cake, music, people', 'Guests, food, music and jobs for a great party', [
    [2, [1, 'lines', 'What we celebrate', { icon: '🎂' }], [1, 'lines', 'Where and when', { icon: '🎈' }]],
    [5.4, [1.2, 'table', 'Guests', { cols: [['Name', 2.4], ['How many', 1.2], ['🎉', 0.6]], n: 7 }], [1, 'todo', 'To do', { n: 7, icon2: '🎈' }]],
    [3.6, [1, 'lines', 'Food and cake', { icon: '🍕' }], [1, 'lines', 'Music and games', { icon: '🎵' }], [1, 'lines', 'Decorations', { icon: '🎀' }]],
    [1.8, [1, 'lines', 'Budget', { icon: '💵' }], [1, 'rate', 'How fun was it?', { c: '🥳' }]]], {}],
  [HOME, 'rose', 'wedding-plan', 'Our Wedding', 'Two people, one beautiful day', 'The big things of a wedding on one romantic page', [
    [2.4, [1, 'ask', 'The day', { q: ['Date', 'Place'], side: 0.3 }], [1, 'lines', 'Our colours and style', { icon: '💐' }]],
    [6.6, [1, 'todo', 'Must do', { items: ['Rings', 'Place and food', 'Invitations', 'Dress and suit', 'Flowers', 'Music', 'Photos'], icon2: '💍' }], [1.2, 'table', 'Money', { cols: [['For', 2], ['Plan', 1], ['Paid', 1]], n: 7 }]],
    [3.2, [1, 'photo', 'An idea I love', { c: '🌹' }], [1.4, 'lines', 'My promise to you', { icon: '💌' }]]], { date: null }],
  [HOME, 'cafe', 'recipe-card', 'From My Kitchen', 'Cooked with love', 'A recipe card with steps, a photo and a rating', [
    [3.6, [1.4, 'ask', 'The dish', { q: ['Name', 'For how many', 'Time'], side: 0.42 }], [1, 'photo', 'The dish photo', { c: '🍝' }]],
    [7, [1, 'todo', 'Ingredients', { n: 9, icon: '🛒' }], [1.4, 'num', 'Steps', { n: 7, icon: '🍳' }]],
    [2.4, [1, 'lines', 'Secret tip', { icon: '🧂' }], [1, 'rate', 'How tasty?', { c: '😋' }]]], { date: null }],
  [HOME, 'lemon', 'grocery-run', 'Grocery Run', 'Fresh things first', 'A shopping list sorted the way shops are', [
    [5, [1, 'todo', 'Fruit and veg', { n: 5, icon2: '🥕' }], [1, 'todo', 'Bread and dry', { n: 5, icon2: '🍞' }]], [5, [1, 'todo', 'Meat, fish, eggs', { n: 5, icon2: '🍗' }], [1, 'todo', 'Milk and cold', { n: 5, icon2: '🥛' }]],
    [3, [1, 'todo', 'Home and cleaning', { n: 3, icon2: '🧼' }], [1, 'lines', 'Budget and notes', { icon: '💵' }]]], {}],
  [HOME, 'kraft', 'moving-house', 'New Home!', 'Boxes, tape and a fresh start', 'Everything for moving day', [
    [6, [1, 'table', 'Boxes', { cols: [['Number', 0.8], ['Room', 1.4], ['What is inside', 2.8], ['📦', 0.6]], n: 7 }]],
    [4.6, [1, 'todo', 'Tell them', { items: ['Bank', 'Post office', 'School and work', 'Internet'], icon2: '✉️' }], [1, 'todo', 'First night bag', { items: ['Bedding', 'Chargers', 'Snacks', 'Toothbrushes'], icon2: '🔑' }]],
    [2.2, [1, 'lines', 'New address', { icon: '🏡' }], [1, 'lines', 'Helpers and phone numbers', { icon: '☎️' }]]], { date: 'Moving on' }],
  // ── Faith & Spirit ──
  [FAITH, 'emerald', 'salah-tracker', 'MY SALAH', 'Five times a day, every day', 'A week of prayers, Quran and good deeds', [
    [6, [1, 'track', 'Prayers this week', { items: [['🌅', 'Fajr'], ['☀️', 'Dhuhr'], ['🌤️', 'Asr'], ['🕌', 'Maghrib'], ['🌙', 'Isha']] }]],
    [3.6, [1, 'track', 'Also this week', { items: [['📖', 'Quran'], ['📿', 'Dhikr'], ['🤝', 'Charity']] }]],
    [3, [1, 'lines', 'My duas', { icon: '🙏' }], [1, 'lines', 'Something I learned', { icon: '💡' }]]], { date: 'Week of' }],
  [FAITH, 'midnight', 'ramadan-day', 'Ramadan Day', 'A gentle, generous day', 'Fasting, prayers, Quran and kindness for one day', [
    [2.6, [1, 'ask', 'Times', { q: [['🌙', 'Suhoor'], ['🌅', 'Iftar']], side: 0.42 }], [1.2, 'chips', 'I prayed', { set: ['🌅', '☀️', '🌤️', '🕌', '🌙', '✨'] }]],
    [2.2, [1, 'rate', 'Pages of Quran', { c: '📖', n: 10 }]],
    [4.4, [1, 'todo', 'Good deeds', { n: 4, icon2: '⭐' }], [1, 'lines', 'My duas today', { icon: '🙏' }]],
    [3.4, [1, 'lines', 'What we ate', { icon: '🍲' }], [1, 'lines', 'What touched my heart', { icon: '💖' }]]], { date: 'Day' }],
  [FAITH, 'dawn', 'prayer-page', 'Quiet Time', 'Be still for a while', 'A prayer page for any faith', [
    [2, [1, 'lines', 'Words I read today', { icon: '📖' }]],
    [4.4, [1, 'lines', 'What they say to me', { icon: '💡' }], [1, 'num', 'Thank you for', { n: 4, icon: '🙏' }]],
    [4.4, [1, 'todo', 'I pray for', { n: 5, icon2: '🕯️' }], [1, 'lines', 'Please help me with', { icon: '🤍' }]],
    [2, [1, 'rate', 'Peace in my heart', { c: '🤍', n: 7 }]]], { days: true }],
  // ── Love & Family ──
  [LOVE, 'love', 'date-night', 'Date Night', 'Just us two', 'Plan it, live it and keep it', [
    [2.4, [1, 'chips', 'Tonight we', { set: [['🍽️', 'Eat out'], ['🎬', 'Watch a film'], ['🚶', 'Walk'], ['🍳', 'Cook'], ['🎲', 'Play'], ['✨', 'Surprise']] }]],
    [4, [1, 'lines', 'The plan', { icon: '💌' }], [1, 'photo', 'Us', { c: '📸' }]],
    [4.4, [1, 'ask', 'Ask each other', { q: ['What made you smile this week?', 'What do you need more of?', 'Where shall we go next?'] }]],
    [2, [1, 'rate', 'Tonight was', { c: '💖' }], [1, 'lines', 'Never forget', {}]]], {}],
  [LOVE, 'baby', 'baby-day', "Baby's Day", 'Sleep, milk, cuddles', 'Feeds, naps and nappies on one sweet page', [
    [6.4, [1, 'table', 'The day', { cols: [['Time', 1], ['Milk or food', 1.6], ['Nap', 1.2], ['Nappy', 1.1], ['🍼', 0.6]], n: 8 }]],
    [2.4, [1, 'mood', 'Baby was', { set: [['😄', 'Happy'], ['😴', 'Sleepy'], ['😭', 'Fussy'], ['🤒', 'Poorly']] }], [1, 'rate', 'Cuddles', { c: '🧸' }]],
    [3.4, [1, 'photo', 'Today', { c: '👶' }], [1.4, 'lines', 'First times and funny things', { icon: '🐣' }]]], {}],
  [LOVE, 'cloud', 'chore-stars', 'My Star Chart', 'Tap a star when it is done', 'A bright chore chart for children', [
    [7.6, [1, 'track', 'My jobs', { items: [['🦷', 'Brush teeth'], ['🛌', 'Make my bed'], ['🧸', 'Tidy toys'], ['📚', 'Homework'], ['🍽️', 'Set the table'], ['🐶', 'Feed the pet'], ['🤗', 'Be kind']] }]],
    [2.6, [1, 'rate', 'Stars this week', { c: '⭐', n: 10 }]],
    [2.8, [1, 'lines', 'My name', { icon: '🎈' }], [1, 'lines', 'My prize', { icon: '🎁' }]]], { date: 'Week of' }],
  [LOVE, 'forest', 'pet-page', 'Paws & Care', 'For the furry one in charge', 'Food, walks, vet visits and photos of your pet', [
    [3.6, [1, 'photo', 'The boss', { c: '🐾' }], [1.4, 'ask', 'About', { q: ['Name', 'Birthday', 'Vet'], side: 0.32 }]],
    [5, [1, 'track', 'This week', { items: [['🍗', 'Food'], ['💧', 'Fresh water'], ['🐶', 'Walk'], ['🧼', 'Brush'], ['🎾', 'Play']] }]],
    [2.8, [1, 'lines', 'Vet and medicine', { icon: '🩺' }], [1, 'lines', 'Funny thing they did', { icon: '😄' }]]], { date: 'Week of' }],
  // ── Travel & Hobbies ──
  [FUN, 'atlas', 'trip-plan', 'The Big Trip', 'Collect moments, not things', 'Route, bookings and must-sees on a map page', [
    [2.4, [1, 'ask', 'Where', { q: [['🗺️', 'To'], ['📅', 'Dates']], side: 0.36 }], [1, 'chips', 'We go by', { set: ['✈️', '🚆', '🚗', '🚢', '🥾'] }]],
    [5.4, [1, 'table', 'Day by day', { cols: [['Day', 0.7], ['Place', 1.6], ['What to do', 2.6], ['🧭', 0.6]], n: 7 }]],
    [3.6, [1, 'todo', 'Booked', { items: ['Tickets', 'Places to stay', 'Insurance'], icon2: '🎟️' }], [1, 'todo', 'Must see', { n: 3, icon2: '📷' }]],
    [2.2, [1, 'lines', 'Budget', { icon: '💳' }], [1, 'lines', 'Important numbers', { icon: '☎️' }]]], { date: null }],
  [FUN, 'ocean', 'packing-list', 'Pack for the Sea', 'Sun, salt and nothing forgotten', 'A ready-made packing list you can change', [
    [6, [1, 'todo', 'Clothes', { items: ['T-shirts', 'Shorts', 'Swimwear', 'Something warm', 'Underwear', 'Sandals'], icon2: '👗' }], [1, 'todo', 'Bathroom', { items: ['Toothbrush', 'Sunscreen', 'Shampoo', 'Medicine', 'Plasters', 'Comb'], icon2: '🧴' }]],
    [6, [1, 'todo', 'Papers and tech', { items: ['Passport', 'Tickets', 'Cards and cash', 'Charger', 'Headphones', 'Camera'], icon2: '📱' }], [1, 'todo', 'Fun', { items: ['Book', 'Snacks', 'Towel', 'Ball', 'Music', ''], icon2: '🐚' }]],
    [1.8, [1, 'lines', 'Last minute', { icon: '⏰' }]]], { date: 'Leaving on' }],
  [FUN, 'cinema', 'movie-review', 'MOVIE NIGHT', 'Lights, popcorn, action', 'Rate the film like a real critic', [
    [4, [1, 'photo', 'Poster', { c: '🎬' }], [1.7, 'ask', 'The film', { q: ['Title', 'With', 'Watched with'], side: 0.36 }]],
    [2.2, [1, 'chips', 'It was', { set: [['😄', 'Funny'], ['😢', 'Sad'], ['😰', 'Scary'], ['😍', 'Romantic'], ['🤯', 'Mind-blowing'], ['🥱', 'Slow']] }]],
    [3, [1, 'rates', 'My score', { items: [['⭐', 'Story'], ['🎵', 'Music'], ['🎤', 'Acting']], n: 5 }]],
    [3.2, [1, 'lines', 'Best scene', { icon: '🎞️' }], [1, 'lines', 'Best line', { icon: '💬' }]]], {}],
  [FUN, 'cafe', 'book-review', 'Book & Coffee', 'One more chapter', 'Keep every book you finish', [
    [4, [1, 'photo', 'Cover', { c: '📖' }], [1.7, 'ask', 'The book', { q: ['Title', 'Writer', 'Started and finished'], side: 0.44 }]],
    [2, [1, 'rate', 'My stars', { c: '⭐' }], [1, 'rate', 'Cups of coffee', { c: '☕' }]],
    [3.4, [1, 'lines', 'What it is about', { icon: '📚' }], [1, 'lines', 'Who I loved most', { icon: '💛' }]],
    [2.8, [1, 'lines', 'A sentence to keep', { icon: '🖋️' }]]], { date: null }],
  [FUN, 'noir', 'music-practice', 'PRACTICE ROOM', 'Slow is smooth, smooth is fast', 'Warm-ups, songs and minutes for musicians', [
    [2, [1.2, 'chips', 'I play', { set: ['🎹', '🎸', '🎤', '🎧', '🎵'] }], [1, 'rate', 'Tens of minutes', { c: '⏳', n: 6 }]],
    [5.6, [1, 'table', 'Tonight', { cols: [['Piece', 2.2], ['Part', 1.4], ['Speed', 1], ['⭐', 0.6]], n: 6 }]],
    [3.4, [1, 'lines', 'Hard bars', { icon: '🔥' }], [1, 'lines', 'What sounded beautiful', { icon: '✨' }]],
    [2, [1, 'scale', 'How well did it go?', { ends: ['Rough', 'Standing ovation'] }]]], {}],
  [FUN, 'botanic', 'garden-log', 'In My Garden', 'Grow slowly, bloom fully', 'Plant, water and harvest', [
    [5.4, [1, 'table', 'My plants', { cols: [['Plant', 1.6], ['Where', 1.2], ['Planted', 1.1], ['Harvest', 1.1], ['🪴', 0.6]], n: 6 }]],
    [3.8, [1, 'track', 'Care this week', { items: [['💧', 'Water'], ['☀️', 'Turn to the sun'], ['🐞', 'Check for bugs']] }]],
    [3.4, [1, 'photo', 'Today in the garden', { c: '🌷' }], [1.4, 'lines', 'What I learned', { icon: '🌱' }]]], { date: 'Week of' }],
  [FUN, 'pixel', 'game-backlog', 'GAME LIST', 'Press start', 'Games to play, playing and finished', [
    [7, [1, 'table', 'Games', { cols: [['Game', 2.4], ['Where', 1.1], ['Hours', 0.9], ['Score', 0.9], ['🏆', 0.6]], n: 8 }]],
    [3, [1, 'todo', 'Next to buy', { n: 3, icon2: '🎮' }], [1, 'lines', 'Best game ever', { icon: '👑' }]],
    [2.4, [1, 'rate', 'My play time this week', { c: '🕹️', n: 7 }]]], { date: 'Month' }],
  // ── Work & Business ──
  [WORK, 'office', 'meeting-notes', 'Meeting Notes', 'Short, clear, decided', 'Who, what was decided and who does what', [
    [2.2, [1, 'lines', 'Meeting about', { icon: '💬' }], [1, 'lines', 'Who was there', { icon: '🤝' }]],
    [4.4, [1.5, 'lines', 'Notes', { icon: '📝' }], [1, 'lines', 'Decided', { icon: '✅' }]],
    [5, [1, 'table', 'Who does what', { cols: [['What', 2.8], ['Who', 1.2], ['By when', 1.1], ['✅', 0.5]], n: 5, icon: '🎯' }]],
    [1.8, [1, 'lines', 'Next meeting', { icon: '📅' }]]], {}],
  [WORK, 'y2k', 'creator-week', 'Creator Week', 'Post it, love it, learn from it', 'Plan a week of posts, videos and ideas', [
    [6, [1, 'table', 'This week', { cols: [['Day', 0.8], ['Idea', 2.4], ['Where', 1.1], ['Time', 0.8], ['📱', 0.6]], rows: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] }]],
    [3.6, [1, 'lines', 'Ideas to try', { icon: '💡' }], [1, 'todo', 'To film', { n: 3, icon2: '📸' }]],
    [2.6, [1, 'ask', 'Numbers', { q: ['Followers', 'Best post'], side: 0.4 }], [1, 'rate', 'Fun level', { c: '💖' }]]], { date: 'Week of' }],
  [WORK, 'neon', 'launch-plan', 'LAUNCH', 'Three. Two. One.', 'Take one project from idea to launch day', [
    [2, [1.4, 'lines', 'Project', { icon: '🚀' }], [1, 'lines', 'Launch day', { icon: '📅' }]],
    [5.2, [1, 'climb', 'Countdown', { n: 5, c: '🚀' }]],
    [4, [1, 'todo', 'Must be ready', { n: 4, icon2: '⚡' }], [1, 'lines', 'Who it is for', { icon: '🎯' }]],
    [2, [1, 'scale', 'How ready are we?', { ends: ['Idea', 'Go'] }]]], { date: null }],
  [WORK, 'office', 'job-hunt', 'Job Hunt', 'The right door will open', 'Keep every application in order', [
    [8, [1, 'table', 'Applications', { cols: [['Company', 1.8], ['Job', 1.8], ['Sent', 0.9], ['Answer', 1.2], ['💼', 0.5]], n: 10 }]],
    [3, [1, 'todo', 'Before I send', { items: ['CV is new', 'Letter fits the job', 'Read it twice'], icon2: '✅' }], [1, 'lines', 'My strong points', { icon: '💪' }]],
    [2, [1, 'lines', 'Next interview', { icon: '⏰' }]]], { date: 'Week of' }],
  [WORK, 'noir', 'client-book', 'CLIENT BOOK', 'Good work, well paid', 'Clients, work and invoices in black and gold', [
    [7, [1, 'table', 'Clients', { cols: [['Client', 1.8], ['Work', 2], ['Due', 0.9], ['Price', 1], ['💵', 0.6]], n: 8 }]],
    [3.4, [1, 'ask', 'This month', { q: ['Earned', 'Still to come', 'Costs'], side: 0.42 }], [1, 'todo', 'To follow up', { n: 3, icon2: '☎️' }]],
    [2, [1, 'lines', 'How I will find the next one', { icon: '💡' }]]], { date: 'Month' }],
  [WORK, 'retro', 'side-hustle', 'Side Hustle', 'Small shop, big heart', 'Orders, costs and ideas for a small business', [
    [6.4, [1, 'table', 'Orders', { cols: [['Who', 1.6], ['What', 2], ['Price', 0.9], ['Sent', 0.8], ['📦', 0.6]], n: 7 }]],
    [3.4, [1, 'ask', 'Money', { q: ['In', 'Out', 'Mine to keep'], side: 0.42 }], [1, 'todo', 'To buy or make', { n: 3 }]],
    [2.8, [1, 'lines', 'What sold best', { icon: '🏆' }], [1, 'lines', 'New idea', { icon: '💡' }]]], { date: 'Month' }],
].map(([category, theme, id, title, sub, blurb, rows, head]) => ({ category, theme, id, title, sub, blurb, rows, head }));
