// More premium pages, in the same form as studio_pages.mjs. On these only the titles, the photo frames and
// the places to write or tap can be changed (few); small print and drawings stay as they are.
import { ask, L, month, mood, pic, rate, say, table, todo, track } from './studio.mjs';

const ESS = 'Planner Essentials', ORG = 'Planning & Organization', FIT = 'Health & Wellness', WELL = 'Well-Being', DIARY = 'Diary & Journaling', MONEY = 'Finance & Budget', STUDY = 'Academic', HOME = 'Home & Event', FAITH = 'Faith & Spirit', LOVE = 'Love & Family', FUN = 'Travel & Hobbies', WORK = 'Work & Business';
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], WEEKS = ['1', '2', '3', '4', '5', '6', '7', '8'];

export const MORE = [
  // ── Planner Essentials ──
  [ESS, 'memphis', 'rad-day', 'Totally Rad Day', 'Turn it up and get it done', 'A loud nineties day plan', [
    [2.4, mood('Mood tape', [['😎', 'Cool'], ['🥳', 'Party'], ['😌', 'Chill'], ['😴', 'Slow'], ['😤', 'Grumpy']]), rate('Volume', '🎧', 5, 0.8)],
    [7.4, todo('Hit list', 8, '🛼'), [1.1, 'hours', 'Side A, side B', { from: 8, to: 20, step: 2 }]],
    [3.6, L('Play it again', '📼'), pic('Snap', '📸', 0.8), L('Skip next time', '⏰')]], { days: true }],
  [ESS, 'doodle', 'sketchy-day', 'Sketchy Little Day', 'Messy is allowed', 'A hand-drawn day page with room to scribble', [
    [5.4, todo('Must do', 5, '⭐'), todo('Could do', 5, '🌈')],
    [5, [1.5, 'dotted', 'Scribble space', { icon: '✏️' }], L('Good idea', '💡')],
    [2.4, mood('It was a', [['🤩', 'Wow'], ['🙂', 'Nice'], ['😐', 'Meh'], ['😢', 'Ouch']]), rate('Snacks eaten', '🍪', 6)]], { days: true }],
  [ESS, 'honey', 'busy-bee', 'Busy Bee Day', 'Small work, sweet reward', 'A golden day plan in honeycomb boxes', [
    [3.6, [1, 'num', 'The queen jobs', { n: 3, icon: '👑' }], L('Sweet reward', '🍯', 0.8)],
    [7, [1, 'hours', 'Buzzing about', { from: 7, to: 19 }], todo('Little jobs', 8, '🐝')],
    [2.4, rate('Water', '💧', 8), rate('Energy', '⚡', 5)]], { days: true }],
  [ESS, 'holo', 'dream-day', 'DREAM DAY', 'Plan it soft, plan it shiny', 'A shimmering day page', [
    [1, [1, 'quote', '', { say: 'I move at the speed of joy', c: '🔮' }]],
    [6, todo('Today I will', 6, '🫧'), [1, 'colour', 'Colour a cloud for each hour of focus', { shape: 'cloud', n: 9, per: 3 }]],
    [3, L('Morning', '🌅'), L('Midday', '☀️'), L('Evening', '🌙')],
    [2.6, rate('Glow', '✨', 5), L('One soft moment', '🦋', 1.2)]], { days: true }],
  [ESS, 'koi', 'one-thing-day', 'One Thing at a Time', 'Slow water still reaches the sea', 'A quiet Japanese style day plan', [
    [3, L('The one thing', '🎏')],
    [4, [1, 'arrows', 'Three small steps', { items: [['🌱', 'First'], ['🎋', 'Then'], ['🌸', 'Last']] }]],
    [3.6, todo('If there is time', 4, '🍵'), L('Not today', '🍃')],
    [2.4, rate('Tea breaks', '🍵', 5), rate('Calm', '🪷', 5)]], { days: true }],
  [ESS, 'rocket', 'mission-day', 'Mission Control', 'Three, two, one, go', 'A space day plan for big missions', [
    [3, L('Mission of the day', '🚀', 1.4), [1, 'rate', 'Fuel', { c: '🔋', n: 5 }]],
    [6.6, todo('Checklist', 7, '🛰️'), [1, 'hours', 'Flight plan', { from: 8, to: 20, step: 2 }]],
    [3.4, L('Problems on board', '👽'), L('Safe landing', '🪐')]], { days: true }],
  [ESS, 'denim', 'jeans-week', 'Weekday Blues', 'Made to last all week', 'A sturdy week on denim', [
    [8, [1, 'week', 'My week', { cols: 4, icon: '📅', days: [...WEEK, 'Next'] }]],
    [4.4, todo('Do not forget', 4, '🧢'), L('Weekend plans', '🛹')]], { date: 'Week of' }],
  // ── Planning & Organization ──
  [ORG, 'zen', 'goal-nine', 'Nine Squares', 'One goal and eight roads to it', 'Break one big goal into eight small parts', [
    [10.4, [1, 'nine', '', { bare: true, mid: 'My goal', items: ['Habit', 'Skill', 'People', 'Time', 'Money', 'Health', 'Place', 'Courage'] }]],
    [2.6, L('I start with', '🪷'), L('Ready by', '🎋', 0.6)]], {}],
  [ORG, 'denim', 'project-bars', 'Eight Week Project', 'Paint the weeks as you go', 'Tap the squares to draw your project line by line', [
    [2, L('Project', '🛹', 1.4), L('Finished by', '📅', 0.8)],
    [8, [1, 'gantt', 'Weeks', { n: 9, cols: WEEKS }]],
    [3, L('Could go wrong', '🪡'), L('Who can help', '🤝')]], {}],
  [ORG, 'reef', 'find-the-cause', 'Fishbone Finder', 'Why does it keep happening?', 'Find what is really behind a problem', [
    [8.4, [1, 'fish', '', { bare: true, items: ['People', 'Place', 'Time', 'Tools', 'Money', 'Habits'] }]],
    [4.4, L('The real cause', '🐠'), todo('How I will fix it', 4, '🐙')]], {}],
  [ORG, 'memphis', 'worth-my-time', 'Worth My Time?', 'Big wins first', 'Sort your ideas by how hard and how useful they are', [
    [9.6, [1, 'quad', '', { bare: true, items: [['🏆', 'Do it now'], ['📅', 'Plan it well'], ['🍕', 'Spare time'], ['🗑️', 'Let it go']], up: 'How useful', right: 'How much work' }]],
    [3.2, todo('My first three', 3, '🛼'), L('I say no to', '✌️')]], {}],
  [ORG, 'gears', 'weigh-it-up', 'Weigh It Up', 'For a decision that matters', 'Old brass scales for a hard choice', [
    [2, L('I must decide', '🗝️')],
    [7, [1, 'scales', 'The two sides', { items: [['👍', 'For'], ['❌', 'Against']] }]],
    [4, L('My heart says', '🎩'), L('My head says', '⚙️'), L('I choose', '🕰️')]], {}],
  [ORG, 'pirate', 'treasure-goal', 'Follow the Map', 'X marks the goal', 'Twenty steps across the sea to one goal', [
    [2.2, L('The treasure I want', '🪙'), L('My ship leaves on', '⚓', 0.7)],
    [7.6, [1, 'path', 'The way there', { n: 20, per: 5, c: '⚓', ends: ['Harbour', 'Treasure'] }]],
    [3.4, L('Storms ahead', '🌊'), L('My crew', '🦜')]], {}],
  [ORG, 'safari', 'who-does-what', 'Who Does What', 'The herd gets there together', 'Share the jobs and see what is done', [
    [8.6, table('Jobs', [['Job', 2.6], ['Who', 1.2], ['Ready by', 1.2], ['🦁', 0.5]], 9)],
    [4, L('Waiting for an answer', '🦒'), L('Talk about next time', '🐘')]], { date: 'Week of' }],
  // ── Health & Wellness ──
  [FIT, 'reef', 'swim-log', 'Swim Log', 'Every lap counts', 'Count laps, strokes and good days in the water', [
    [4.6, [1, 'colour', 'Colour a fish for every lap', { shape: 'fish', n: 20, per: 10 }]],
    [5, table('Today in the water', [['Stroke', 2], ['Laps', 1], ['Time', 1], ['🐠', 0.5]], 4), ask('Pool', [['🏊', 'Where'], ['⏱️', 'How long'], ['💨', 'Best lap']], 0.42, 0.8)],
    [3, rate('How strong I felt', '💪'), L('Work on next', '🐬')]], { date: 'Date' }],
  [FIT, 'koi', 'yoga-flow', 'Yoga Flow', 'Breathe in, unfold', 'Plan a flow and notice how the body feels', [
    [2, L('My intention', '🪷')],
    [4, [1, 'arrows', 'The flow', { items: [['🌞', 'Warm up'], ['🧘', 'Stand'], ['🤸', 'Stretch'], ['🌙', 'Rest']] }]],
    [4.2, table('Poses', [['Pose', 2.4], ['Breaths', 1], ['🌸', 0.5]], 5, 1.3), L('My body says', '🎐')],
    [2.6, [1, 'dial', 'Before', { n: 5, ends: ['Stiff', 'Loose'], c: '🎋' }], [1, 'dial', 'After', { n: 5, ends: ['Stiff', 'Loose'], c: '🪷' }]]], {}],
  [FIT, 'safari', 'step-safari', 'Step Safari', 'Walk with the wild ones', 'Thirty walks across the plains', [
    [8.4, [1, 'path', 'One step for every walk', { n: 30, per: 6, c: '🐘', ends: ['Camp', 'Waterhole'], every: 5, prize: '🦁' }]],
    [2.6, L('Longest walk', '🦒'), L('Saw on the way', '🦓')], [2, rate('Shoes on days this week', '👟', 7)]], { date: 'Started' }],
  [FIT, 'honey', 'pain-and-ease', 'Pain and Ease', 'Be gentle with yourself', 'Write down pain so the doctor can help', [
    [4.4, [1, 'dial', 'How much it hurts', { ends: ['Not at all', 'A lot'], c: '🩹' }], [1, 'chips', 'It feels', { rows: 2, set: [['🔥', 'Burning'], ['⚡', 'Sharp'], ['🪨', 'Heavy'], ['🥶', 'Numb'], ['🌊', 'Comes, goes'], ['🧱', 'Stiff']] }]],
    [3.4, L('Where', '🩺'), L('It started when', '⏰')],
    [3, table('What I took', [['Medicine', 2.4], ['Time', 1], ['Helped', 1], ['💊', 0.5]], 2)],
    [2.4, L('What made it better', '🍯'), L('Ask the doctor', '❓')]], { date: 'Date' }],
  [FIT, 'sport', 'gym-split', 'GYM SPLIT', 'A plan for every muscle', 'A training week by muscle group', [
    [8, table('The week', [['Day', 0.7], ['Muscles', 1.6], ['Main lift', 1.8], ['Weight', 0.9], ['💪', 0.5]], WEEK)],
    [3, [1, 'chips', 'Trained this week', { set: [['🏃', 'Legs'], ['🏋️', 'Back'], ['🥊', 'Arms'], ['🤸', 'Core'], ['🚴', 'Heart']] }]],
    [2, L('Go heavier on', '🔥'), L('Rest day is', '🛌')]], { date: 'Week of' }],
  [FIT, 'zen', 'my-numbers', 'My Health Numbers', 'Small notes, clear picture', 'Blood pressure, sugar, weight and pulse in one list', [
    [9, table('Numbers', [['Date', 1], ['Time', 0.9], ['Pressure', 1.2], ['Pulse', 0.9], ['Sugar', 0.9], ['Weight', 1]], 11)],
    [3.6, L('The doctor told me', '🩺'), L('What I changed', '🌿')]], { date: 'Month' }],
  [FIT, 'holo', 'smile-care', 'SMILE CARE', 'Thirty bright days', 'Teeth, floss and dentist visits', [
    [4.4, [1, 'month', 'Brushed in the morning', { c: '🌞', n: 30, per: 6 }], [1, 'month', 'Brushed at night', { c: '🌙', n: 30, per: 6 }]],
    [3, track('This week', [['🦷', 'Floss'], ['🫧', 'Mouthwash']])],
    [4, table('Dentist', [['Date', 1], ['What for', 2], ['🪥', 0.5]], 3), L('Questions', '❓', 0.7)]], { date: 'Month' }],
  // ── Well-Being ──
  [WELL, 'holo', 'under-the-surface', 'UNDER THE SURFACE', 'There is more below', 'See the feelings under the one that shows', [
    [10, [1, 'iceberg', '', { bare: true, top: ['😡', 'What people see'], items: [['😔', 'What I really feel'], ['🌧️', 'What happened'], ['💜', 'What I need']] }]],
    [3, L('One kind step', '🫧'), L('Who I can tell', '🤝')]], {}],
  [WELL, 'damask', 'habit-garden', 'My Habit Garden', 'One petal for every day', 'Colour a flower for each habit, a petal a day', [
    [9.6, [1, 'flowers', 'This week in bloom', { items: ['Water', 'Walk', 'Read', 'Tidy up', 'Pray or breathe', 'Early to bed'] }]],
    [3.4, L('Blooming well', '🌹'), L('Needs more sun', '🫖')]], { date: 'Week of' }],
  [WELL, 'zen', 'stress-check', 'How Full Is My Cup', 'Notice it before it spills', 'Measure stress and pour a little out', [
    [4.6, [1, 'dial', 'Stress right now', { ends: ['Empty', 'Spilling'], c: '🍵' }]],
    [4, L('What fills it', '🪨'), L('What empties it', '🪷')],
    [4, todo('Pour some out', ['Ten slow breaths', 'A glass of water', 'Walk around the block', 'Say no to one thing'], '🎋'), [1, 'rate', 'After', { c: '🪷', n: 5 }]]], {}],
  [WELL, 'doodle', 'catch-a-thought', 'Catch a Thought', 'Is it really true?', 'Turn a mean thought into a fair one', [
    [2.4, L('The thought', '💭')],
    [4.6, [1, 'arrows', 'Look at it slowly', { items: [['⚡', 'It started'], ['😰', 'I felt'], ['🏃', 'Then I did']] }]],
    [3.6, L('Signs it is true', '👍'), L('Signs it is not', '❌')],
    [2.6, L('A fairer thought', '🌈', 1.4), rate('I feel better', '🐸')]], {}],
  [WELL, 'fiesta', 'joy-menu', 'My Joy Menu', 'Order something nice', 'A menu of small and big things that cheer you up', [
    [6, L('Starters: five minutes', '🌮'), L('Mains: an hour', '🍲')],
    [4.6, L('Sides: while I work', '🎵'), L('Desserts: rare treats', '🍰')],
    [2.4, [1, 'chips', 'Ordered this week', { set: ['💃', '🌮', '🎵', '🍰', '🌵', '🪅', '☀️', '🎨'] }]]], {}],
  [WELL, 'glass', 'mine-to-carry', 'Mine to Carry', 'And what I can put down', 'Sort worries into yours and not yours', [
    [8, [1, 'scales', 'Two sides', { items: [['🌹', 'I can change this'], ['🕊️', 'I can let this go']] }]],
    [3, L('First small thing', '🕯️'), L('I forgive myself for', '🌈')], [2, rate('Lighter now', '🕊️')]], {}],
  [WELL, 'circus', 'inner-child', 'Come Out and Play', 'For the kid I still am', 'A playful page for your younger self', [
    [4.4, pic('Little me', '🧸'), ask('Back then', ['Best game', 'Best friend', 'Afraid of'], 0.42, 1.3)],
    [4, L('Little me needed to hear', '🎈'), todo('Let us do it again', 4, '🎠')],
    [4.2, [1, 'colour', 'Colour the balloons', { shape: 'balloon', n: 12, per: 6 }]]], {}],
  // ── Diary & Journaling ──
  [DIARY, 'fiesta', 'postcard-to-me', 'Postcard to Me', 'Wish you were here', 'Write today down like a postcard', [
    [6, [1, 'postcard', 'Dear me', { c: '🌵' }]],
    [5, pic('Front of the card', '🪅', 1.4), L('Smells and sounds', '🌮')], [2, mood('Weather inside me', [['☀️', 'Sunny'], ['🌤️', 'Fine'], ['☁️', 'Grey'], ['🌧️', 'Rain'], ['⛈️', 'Storm']])]], { days: true }],
  [DIARY, 'gears', 'curious-day', 'A Curious Day', 'Notes of an inventor', 'A brass and clockwork diary page', [
    [6, L('What I saw and thought', '🕰️', 1.6), [1, 'dotted', 'My drawing', { icon: '⚙️' }]],
    [4, L('A strange idea', '💡'), L('What if', '🗝️')],
    [2.6, rate('Curious', '🔭'), L('Try it tomorrow', '🎩')]], { days: true }],
  [DIARY, 'damask', 'tea-and-thoughts', 'Tea and Thoughts', 'Sit down, dear', 'A tea room page for a slow afternoon', [
    [2.4, mood('In my cup', [['🍵', 'Green'], ['☕', 'Coffee'], ['🫖', 'Black tea'], ['🥛', 'Milk'], ['🍋', 'Lemon']])],
    [7, L('On my mind this afternoon', '🫖')],
    [3.6, L('A small sweetness', '🍰'), L('A letter I should write', '✉️')]], { days: true }],
  [DIARY, 'pirate', 'captains-log', "Captain's Log", 'Fair winds or foul', 'Write the day like a sea captain', [
    [2.6, mood('The sea was', [['🌊', 'Wild'], ['☀️', 'Calm'], ['⛈️', 'Stormy'], ['🌙', 'Dark'], ['🏝️', 'Land!']]), rate('Courage', '⚓')],
    [6.4, L('What happened on board', '📜')],
    [4, L('Treasure found', '🪙'), L('Rocks I hit', '🪨'), pic('What I saw', '🏝️', 0.9)]], { days: true }],
  [DIARY, 'rocket', 'space-log', 'Star Log', 'Message from planet me', 'A diary page from outer space', [
    [2.4, mood('My planet today', [['☀️', 'Hot'], ['❄️', 'Cold'], ['🌪️', 'Windy'], ['🌈', 'Bright'], ['🌑', 'Dark']])],
    [6, L('Dear Earth,', '🪐')], [4.4, pic('View from my window', '🌍'), L('New things I found', '👽')]], { days: true }],
  [DIARY, 'denim', 'one-good-photo', 'One Good Photo', 'Kept in my back pocket', 'One picture and the story behind it', [
    [7.6, pic('The photo', '📸')], [3.4, L('The story', '🧢', 1.5), ask('Facts', ['Where', 'With'], 0.4)], [2, L('Why I keep it', '👖')]], { days: true }],
  [DIARY, 'glass', 'light-and-shadow', 'Light and Shadow', 'Both belong to the day', 'An honest page for the good and the hard', [
    [6, L('Where the light came in', '🌈'), L('Where it was dark', '🕯️')],
    [4, L('What both taught me', '🌹')], [2.6, [1, 'colour', 'Colour the window of today', { shape: 'gem', n: 10, per: 10 }]]], { days: true }],
  // ── Finance & Budget ──
  [MONEY, 'honey', 'need-or-want', 'Need It or Want It?', 'Ask before you spend', 'Weigh needs and wants before you pay', [
    [6.6, [1, 'scales', 'On the scales', { items: [['🍞', 'I need'], ['🎁', 'I want']] }]],
    [4, table('Wait three days', [['Thing', 2.4], ['Price', 1], ['Still want it', 1.2], ['🍯', 0.5]], 4)], [2.2, L('Money I kept', '🐝'), L('For my next goal', '🌼')]], { date: 'Month' }],
  [MONEY, 'pirate', 'treasure-chest', 'Fill the Chest', 'Gold for a rainy day', 'Save coin by coin and watch the chest fill', [
    [2, ask('Treasure', ['For', 'How much'], 0.3)],
    [7.4, [1, 'jar', 'Chest', { c: '🪙' }], [1.4, 'table', 'Coins put in', { cols: [['Date', 1], ['Coins', 1], ['🪙', 0.5]], n: 8 }]],
    [3.4, L('Pirates to watch out for', '🏴‍☠️'), L('When it is full', '🦜')]], { date: 'Started' }],
  [MONEY, 'memphis', 'money-flow', 'Where It Goes', 'Follow your money', 'See money come in, move and stay', [
    [5.4, [1, 'arrows', 'The way of my money', { items: [['💰', 'Comes in'], ['🏠', 'Must pay'], ['🍕', 'Fun'], ['🐷', 'Stays']] }]],
    [4.6, table('Leaks', [['Small thing I buy often', 2.4], ['A month', 1], ['A year', 1], ['✂️', 0.5]], 5)], [2.6, L('I can plug', '🔧'), L('Then I can afford', '🎧')]], { date: 'Month' }],
  [MONEY, 'safari', 'price-hunt', 'Price Hunt', 'Track it, then pounce', 'Compare prices before you buy something big', [
    [2.4, L('Hunting for', '🐆', 1.3), L('No more than', '💵', 0.7)],
    [6.6, table('Seen in the wild', [['Shop', 2], ['Price', 1], ['Good', 1.4], ['Bad', 1.4], ['🦁', 0.5]], 7)],
    [3.6, pic('This one', '🛍️', 0.8), L('Why it wins', '🏆')]], {}],
  [MONEY, 'fiesta', 'payday-plan', 'Payday Fiesta', 'Pay yourself first', 'What to do the day your money arrives', [
    [2.4, ask('Payday', ['Date', 'Money in'], 0.3)],
    [5.4, todo('In this order', ['Put savings away', 'Pay the bills', 'Give a little', 'Fill the fridge', 'Fun money'], '🪅'), [1, 'bars', 'How I split it', { cols: ['Save', 'Bills', 'Food', 'Give', 'Fun'], n: 6 }]],
    [4.4, table('Bills today', [['Bill', 2.4], ['Sum', 1], ['✅', 0.5]], 4), L('My treat', '💃', 0.7)]], {}],
  [MONEY, 'koi', 'yearly-costs', 'The Year of Costs', 'No more surprises', 'Big costs written next to their month', [
    [9.6, table('Month by month', [['Month', 1], ['What is coming', 2.6], ['Cost', 1], ['🏮', 0.5]], ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'])],
    [2.8, L('All together', '🪙'), L('Each month I put away', '🎏')]], { date: 'Year' }],
  // ── Academic ──
  [STUDY, 'rocket', 'study-mission', 'Study Mission', 'Destination: good grades', 'Plan study rounds like a space flight', [
    [2.4, L('Subject', '🪐'), L('I want to understand', '🔭', 1.4)],
    [5, [1, 'climb', 'Stage', { n: 5, c: '🚀' }]],
    [5, table('Rounds', [['What', 2.4], ['Minutes', 1], ['🚀', 0.5]], 5, 1.3), L('Still lost in space', '👽')]], { date: 'Date' }],
  [STUDY, 'doodle', 'one-topic-nine', 'One Topic, Nine Boxes', 'See it all at once', 'Fit a whole topic on one page', [
    [10.4, [1, 'nine', '', { bare: true, mid: 'Topic', items: [['❓', 'What is it'], ['📅', 'When'], ['👀', 'Example'], ['🧮', 'Formula'], ['🔑', 'Key words'], ['⚡', 'Careful'], ['✏️', 'Sketch notes'], ['💡', 'Remember by']] }]],
    [2.4, rate('I know it', '🧠'), L('Repeat on', '⏰')]], {}],
  [STUDY, 'glass', 'chapter-notes', 'Chapter Notes', 'Read it once, keep it long', 'Notes for one chapter of a study book', [
    [2.2, ask('Book', ['Title', 'Chapter'], 0.3), ask('Pages', ['From', 'To'], 0.4, 0.7)],
    [6, L('Main ideas', '🌈', 1.4), L('New words', '🗝️')], [4.6, L('In my own words', '🖋️'), L('A question for class', '❓')]], { date: 'Date' }],
  [STUDY, 'memphis', 'mistake-book', 'Mistakes I Love', 'Each one makes me smarter', 'Turn wrong answers into good marks', [
    [8.4, table('Mistakes', [['Question', 2], ['What I did', 1.8], ['The right way', 2], ['🛼', 0.5]], 7)], [4.2, L('I often slip on', '🍕'), todo('Practise again', 3, '📼')]], { date: 'Subject' }],
  [STUDY, 'holo', 'term-plan', 'TERM PLAN', 'See the whole term at once', 'Tests and homework over eight weeks', [
    [7, [1, 'gantt', 'Weeks of the term', { items: ['Maths', 'Language', 'Science', 'History', 'Art', 'Sport'], cols: WEEKS }]],
    [5.6, table('Big days', [['Test or paper', 2.4], ['Date', 1], ['🦋', 0.5]], 5, 1.3), L('Goal of the term', '🔮')]], { date: 'Term' }],
  [STUDY, 'circus', 'speech-plan', 'Step Into the Ring', 'Your talk, your show', 'Prepare a speech without fear', [
    [2, L('My talk is about', '🎪')], [5, [1, 'arrows', 'The show', { items: [['🎈', 'Hello'], ['🎩', 'Point one'], ['🎠', 'Point two'], ['🎆', 'The end']] }]],
    [3.4, L('First sentence', '🎤'), L('Last sentence', '👏')], [2.8, [1, 'rate', 'Times I practised', { c: '🍿', n: 6 }], [1, 'dial', 'Nerves', { n: 5, ends: ['Calm', 'Shaky'], c: '🤡' }]]], {}],
  [STUDY, 'safari', 'country-file', 'Country File', 'A trip without a ticket', 'Collect facts about one country', [
    [5, pic('Flag or map', '🗺️'), ask('Facts', ['Country', 'Capital', 'Language', 'Money'], 0.38, 1.2)],
    [4, L('Land and animals', '🐘'), L('Food and feasts', '🍚')], [3.8, L('People and stories', '🥁'), L('Surprising', '🦓')]], {}],
  // ── Home & Event ──
  [HOME, 'fiesta', 'backyard-party', 'Backyard Fiesta', 'Bring your dancing shoes', 'Food, music and guests for a garden party', [
    [2.4, ask('Party', ['Date', 'Time'], 0.3), rate('Guests, times five', '💃', 6)],
    [5.6, L('On the grill', '🌮'), L('Drinks', '🥤'), todo('Buy', 5, '🪅')], [4.8, table('Who brings what', [['Name', 1.4], ['Brings', 1.8], ['🌵', 0.5]], 5, 1.4), L('Music', '🎵', 0.7)]], {}],
  [HOME, 'denim', 'car-care', 'Car Care', 'Keep it rolling', 'Service, fuel and papers for your car', [
    [2.4, ask('My car', ['Model', 'Plate'], 0.3), ask('Dates', ['Insurance', 'Check-up'], 0.46)],
    [5.6, table('Service', [['Date', 1], ['What was done', 2.4], ['Distance', 1], ['Cost', 1]], 6)], [4.8, table('Fuel', [['Date', 1], ['Litres', 1], ['Cost', 1]], 5), todo('Check each month', ['Oil', 'Tyres', 'Lights', 'Water'], '🔧')]], {}],
  [HOME, 'memphis', 'room-makeover', 'Room Makeover', 'Same room, new mood', 'Plan colours, furniture and costs for one room', [
    [4.6, pic('Before', '🛋️'), pic('After', '🖼️')], [4.6, table('Shopping', [['Thing', 2.4], ['Price', 1], ['🛼', 0.5]], 4, 1.4), L('Size of the room', '📐')], [3.6, L('Colours', '🎨'), L('Goes away', '📦'), L('Stays', '🪴')]], {}],
  [HOME, 'honey', 'pantry-list', 'What Is in My Pantry', 'Use it before it is gone', 'Know what you have and when it runs out', [
    [9, table('On the shelf', [['Food', 2.4], ['How many', 1], ['Best before', 1.2], ['🍯', 0.5]], 11)], [3.6, L('Eat this week', '🍲'), L('Buy again', '🛒')]], { date: 'Checked on' }],
  [HOME, 'botanic', 'plant-care', 'Plant Parents', 'Who is thirsty today?', 'Water and sun for every plant you own', [
    [6, table('My plants', [['Name', 1.8], ['Water', 1], ['Sun', 1], ['Place', 1.3], ['🪴', 0.5]], 7)], [3.6, track('Watered', [['🌿', 'Window'], ['🪴', 'Kitchen'], ['🌵', 'Desk']])], [3, pic('New leaf', '🌱', 0.7), L('Sick or sad', '🩹')]], { date: 'Week of' }],
  [HOME, 'circus', 'kids-birthday', 'Birthday Circus', 'Roll up, roll up!', 'A birthday party plan for little guests', [
    [2.4, ask('Birthday star', ['Name', 'Turns'], 0.36), ask('Show time', ['Date', 'From, to'], 0.36)],
    [5.2, todo('Games', 5, '🎪'), todo('Food', 5, '🍿')], [5.2, table('Little guests', [['Name', 2], ['Allergic to', 1.4], ['🎁', 0.5]], 5, 1.5), L('Cake and candles', '🎂')]], {}],
  [HOME, 'damask', 'high-tea', 'An Invitation to Tea', 'Pearls are welcome', 'Host a pretty afternoon tea', [
    [2.4, ask('Afternoon', ['Date', 'Time'], 0.3), L('Dress code', '🌹')],
    [5.6, [1, 'pyramid', 'The cake stand', { items: [['🍰', 'Sweet'], ['🧁', 'Scones'], ['🍞', 'Savoury']] }], [1, 'num', 'Guests', { n: 6 }]], [4.6, todo('To set out', ['Cups and saucers', 'Napkins', 'Flowers', 'Sugar and milk'], '🫖'), L('Things to talk about', '🪞')]], {}],
  // ── Faith & Spirit ──
  [FAITH, 'glass', 'sermon-notes', 'Sunday Notes', 'Words to carry home', 'Notes from a sermon or church talk', [
    [2.2, ask('Service', ['Speaker', 'Reading'], 0.32), L('Songs we sang', '🎵')], [6.4, L('What I heard', '🕊️', 1.5), L('A line to keep', '🌹')], [4.2, L('What it asks of me', '🕯️'), L('Pray for', '🙏')]], { date: 'Date' }],
  [FAITH, 'emerald', 'quran-parts', 'Thirty Parts', 'A little every day', 'Read the whole Quran, one part at a time', [
    [6.4, [1, 'month', 'Parts I finished', { c: '📖', n: 30, per: 6 }]], [3, table('Now reading', [['Surah', 2], ['From', 1], ['To', 1], ['⭐', 0.5]], 2)], [3.6, L('A verse that touched me', '🌙'), L('My duas', '🤲')]], { date: 'Started' }],
  [FAITH, 'aurora', 'blessed-friday', 'Blessed Friday', 'The best day of the week', 'A gentle list for Jumuah', [
    [5.4, todo('Before the prayer', ['Bath and clean clothes', 'Nice scent', 'Read Surah al-Kahf', 'Go early', 'Many blessings on the Prophet'], '🕌'), L('From the khutbah', '📖')], [4, L('Duas for today', '🤲'), L('Family to call', '💚')], [2.6, rate('Charity given', '🪙', 5), mood('My heart', [['😌', 'Calm'], ['🥰', 'Full'], ['😢', 'Soft']])]], { date: 'Date', stickers: '🕌 🌙 📿 💚' }],
  [FAITH, 'honey', 'good-deeds', 'Garden of Good Deeds', 'Plant one every day', 'Colour a petal for each kind thing you do', [
    [8.4, [1, 'flowers', 'Kindness in bloom', { items: ['Helped someone', 'Kind word', 'Gave something', 'Called family', 'Forgave', 'Said thank you'] }]], [4.4, L('The one I remember', '🌼'), L('Next week I want to', '🐝')]], { date: 'Week of' }],
  [FAITH, 'zen', 'still-water', 'Still Water', 'Sit, breathe, notice', 'A meditation log for quiet minds', [
    [3.4, [1, 'dial', 'Mind before', { n: 5, ends: ['Busy', 'Still'], c: '🪨' }], [1, 'dial', 'Mind after', { n: 5, ends: ['Busy', 'Still'], c: '🪷' }]],
    [5.4, table('Sittings', [['Day', 0.8], ['Minutes', 1], ['What came up', 2.6], ['🪷', 0.5]], 6)], [4, L('A word to rest on', '🎋'), L('Thankful for', '🍵')]], { date: 'Week of' }],
  [FAITH, 'gears', 'fasting-days', 'Days of Fasting', 'Hunger of the body, food of the soul', 'Count fasts to keep and to make up', [
    [5.4, [1, 'month', 'Fasts I kept', { c: '🌙', n: 30, per: 10 }]], [4.4, table('To make up', [['Day', 1.2], ['Why', 2], ['🗝️', 0.5]], 4), L('Strength came from', '🕯️', 0.8)], [3, L('Before dawn', '🌅'), L('At sunset', '🌇')]], { date: 'Year' }],
  // ── Love & Family ──
  [LOVE, 'koi', 'make-peace', 'Let Us Make Peace', 'Two sides, one team', 'Talk it over after an argument', [
    [6, [1, 'scales', 'How each of us felt', { items: [['🏮', 'Me'], ['🎐', 'You']] }]], [4, L('What we both want', '🎏'), L('I am sorry for', '🌸')], [3, L('Next time we', '🤝', 1.3), rate('Closer now', '💕')]], {}],
  [LOVE, 'reef', 'love-languages', 'How We Love', 'Learn it like a language', 'Find out what makes each of you feel loved', [
    [5.4, [1, 'rates', 'Me', { items: [['💬', 'Kind words'], ['⏳', 'Time'], ['🎁', 'Gifts'], ['🧹', 'Help'], ['🤗', 'Hugs']], n: 5 }], [1, 'rates', 'You', { items: [['💬', 'Kind words'], ['⏳', 'Time'], ['🎁', 'Gifts'], ['🧹', 'Help'], ['🤗', 'Hugs']], n: 5 }]],
    [4, L('I feel loved when you', '🪸'), L('You feel loved when I', '🐙')], [3.2, todo('This week I will', 3, '🐠')]], {}],
  [LOVE, 'safari', 'baby-names', 'A Name for You', 'Little lion, who are you?', 'Collect baby names and vote together', [
    [7.6, table('Names', [['Name', 2], ['Meaning', 2], ['🦁', 0.5], ['🦒', 0.5]], 8)], [3, L('Family names', '🐘'), L('Please not', '🦛')], [2.4, L('And the name is', '🍼')]], {}],
  [LOVE, 'honey', 'family-meeting', 'Family Meeting', 'Everyone gets a turn', 'A weekly talk at the kitchen table', [
    [2.4, [1, 'chips', 'Who is here', { set: ['👩', '👨', '👧', '👦', '👵', '👴', '👶', '🐶'] }]], [4.4, L('Thank you to', '🍯'), L('Something to fix', '🐝')], [4.4, table('We decided', [['What', 2.4], ['Who', 1], ['🌼', 0.5]], 4, 1.4), L('Fun this week', '🐻')], [1.8, L('Next talk', '📅')]], { date: 'Date' }],
  [LOVE, 'rocket', 'little-astronaut', 'Little Astronaut', 'Stars for brave helpers', 'A reward chart to the moon for kids', [
    [2, ask('Astronaut', ['Name'], 0.24), L('Prize on the moon', '🎁')], [5, track('Jobs', [['🦷', 'Brush teeth'], ['🧸', 'Tidy toys'], ['🥦', 'Eat greens'], ['📖', 'Read'], ['🛏️', 'Bed on time']])], [6, [1, 'path', 'Fly to the moon', { n: 15, per: 5, c: '🚀', ends: ['Earth', 'Moon'], every: 5, prize: '🌟' }]]], { date: 'Week of' }],
  [LOVE, 'memphis', 'best-friends', 'Best Friends File', 'Signed, sealed, silly', 'A page for you and your favourite person', [
    [4.6, pic('Us', '📸'), ask('Fast facts', ['Names', 'Met in', 'Our song'], 0.36, 1.2)], [4.4, L('Funniest day', '😄'), L('Only we understand', '🤪')], [4, todo('We still have to', 4, '🛼'), rate('Friend level', '💖')]], {}],
  [LOVE, 'damask', 'our-story', 'Our Story So Far', 'Chapter by chapter', 'A love story told as a timeline', [
    [10, [1, 'timeline', 'Our days', { when: 'Date', items: ['We met', 'First date', 'First trip', 'I knew it', 'We said yes', 'Now'] }]], [2.8, L('Best line', '🌹'), L('Next chapter', '🫖')]], {}],
  // ── Travel & Hobbies ──
  [FUN, 'koi', 'sudoku-easy', 'Sudoku: Easy', 'One to nine in every row, column and box', 'A real number puzzle to solve with your finger', [
    [12.4, [1, 'sudoku', '', { bare: true, puzzle: '32.1...6.1.92.6.8.86.7.3..1.975.24....368.5.75.83...2....467.1......194548...56..' }]], [1.8, rate('Hard?', '🎏'), L('My time', '⏱️')]], { date: null }],
  [FUN, 'zen', 'sudoku-middle', 'Sudoku: Medium', 'Slow and steady', 'A number puzzle for a quiet hour', [
    [12.4, [1, 'sudoku', '', { bare: true, puzzle: '.....6.73986..7.52..542.16....2.58393.86.15..5.7..861...45....687.....9...9...34.' }]], [1.8, rate('Difficult?', '🪨'), L('Finished in', '⏱️')]], { date: null }],
  [FUN, 'gears', 'sudoku-hard', 'Sudoku: Hard', 'For clockwork minds', 'A tough number puzzle in brass', [
    [12.4, [1, 'sudoku', '', { bare: true, puzzle: '.....73.53.1.28.76..2.361..5...9...1..47859..8.916.........3...28.6.9..4.4.8...9.' }]], [1.8, rate('Brain heat', '⚙️'), L('Time it took', '⏱️')]], { date: null }],
  [FUN, 'reef', 'word-search-sea', 'Sea Word Search', 'Ten words are hiding in the reef', 'Tap the letters to colour the hidden words', [
    [11, [1, 'search', '', { bare: true, words: ['dolphin', 'coral', 'turtle', 'whale', 'shell', 'anchor', 'octopus', 'wave', 'island', 'crab'] }]], [3.2, [1, 'todo', 'Found them', { cols: 5, items: ['Dolphin', 'Coral', 'Turtle', 'Whale', 'Shell', 'Anchor', 'Octopus', 'Wave', 'Island', 'Crab'] }]]], { date: null }],
  [FUN, 'rocket', 'word-search-space', 'Space Word Search', 'Ten words are lost in space', 'Tap the letters to light up the hidden words', [
    [11, [1, 'search', '', { bare: true, words: ['planet', 'comet', 'rocket', 'moon', 'galaxy', 'saturn', 'star', 'orbit', 'alien', 'eclipse'] }]], [3.2, [1, 'todo', 'Words spotted', { cols: 5, items: ['Planet', 'Comet', 'Rocket', 'Moon', 'Galaxy', 'Saturn', 'Star', 'Orbit', 'Alien', 'Eclipse'] }]]], { date: null }],
  [FUN, 'fiesta', 'road-trip', 'Road Trip!', 'Windows down, music up', 'Stops, snacks and songs for the road', [
    [5, table('Stops', [['Where', 2], ['Arrive', 1], ['Leave', 1], ['🌵', 0.5]], 5)], [5, todo('In the car', ['Licence and papers', 'Water', 'Charger', 'Snacks', 'Sunglasses'], '🚗'), L('Playlist', '🎵')], [2.8, pic('Best view', '🌅', 0.8), L('Fuel and tolls', '💵')]], {}],
  [FUN, 'safari', 'animal-spotting', 'Animals I Have Seen', 'Stay quiet, look closely', 'Stamp every wild animal you meet', [
    [9.4, [1, 'stamps', 'Seen', { per: 3, items: [['🦁', 'Lion'], ['🐘', 'Elephant'], ['🦒', 'Giraffe'], ['🦓', 'Zebra'], ['🐆', 'Leopard'], ['🦏', 'Rhino'], ['🐊', 'Crocodile'], ['🐒', 'Monkey'], ['🦅', 'Eagle']] }]], [3.6, pic('Best photo', '📷', 0.8), L('Closest moment', '👀')]], {}],
  [FUN, 'pirate', 'fishing-log', 'Fishing Log', 'The one that got away', 'Write down spots, bait and big catches', [
    [2.4, ask('Spot', ['Where', 'Bait'], 0.3), mood('Water', [['🌊', 'Wavy'], ['☀️', 'Clear'], ['🌧️', 'Rainy']])], [6.4, table('Caught', [['Fish', 2], ['Weight', 1], ['Length', 1], ['Kept', 0.7], ['🎣', 0.5]], 7)], [4, pic('The big one', '🐟'), L('My fishing tale', '⚓', 1.2)]], { date: 'Date' }],
  [FUN, 'gears', 'coffee-notes', 'Coffee Notes', 'Bean by bean', 'Taste coffees and remember the best cup', [
    [3, ask('The bean', ['Name', 'From', 'Roast'], 0.3)], [5, [1, 'rates', 'Taste', { items: [['🍋', 'Fresh'], ['🍫', 'Dark'], ['🍯', 'Sweet'], ['🥜', 'Nutty'], ['🌸', 'Flowery']], n: 5 }], pic('The cup', '☕', 0.7)], [4.6, table('How I made it', [['Coffee', 1], ['Water', 1], ['Time', 1], ['⚙️', 0.5]], 3, 1.3), L('Buy it again?', '🗝️')]], { date: 'Date' }],
  // ── Work & Business ──
  [WORK, 'gears', 'root-of-it', 'The Root of It', 'Take the machine apart', 'A problem solver for teams', [
    [8, [1, 'fish', '', { bare: true, head: 'The problem', items: ['People', 'Machines', 'Method', 'Material', 'Numbers', 'Room'] }]], [4.6, table('Fixes', [['What we try', 2.4], ['Who', 1], ['By', 1], ['⚙️', 0.5]], 4)]], { date: 'Date' }],
  [WORK, 'memphis', 'perfect-customer', 'My Perfect Customer', 'Know who you talk to', 'Draw a picture of the person you sell to', [
    [4.8, pic('This is', '👩'), ask('Who', ['Name', 'Age', 'Job'], 0.3, 1.2)], [4.2, L('Dreams of', '🌈'), L('Is annoyed by', '😤')], [4, L('Finds us on', '📱'), L('Buys because', '💖'), L('Says no when', '✌️')]], {}],
  [WORK, 'zen', 'one-to-one', 'One to One', 'Listen more than you speak', 'A calm page for a talk with your team or boss', [
    [2.4, ask('Talk', ['With', 'Role'], 0.3), rate('How it is going', '🪷')], [6.4, L('Going well', '🎋'), L('Getting in the way', '🪨')], [4, table('We agreed', [['What', 2.4], ['Who', 1], ['🍵', 0.5]], 3, 1.4), L('Next time', '📅', 0.8)]], { date: 'Date' }],
  [WORK, 'honey', 'sales-funnel', 'From Hello to Sold', 'Sweet as honey', 'Follow buyers from the first hello', [
    [4.8, [1, 'arrows', 'The way to a sale', { items: [['👀', 'Saw us'], ['💬', 'Talked'], ['🧾', 'Got a price'], ['🍯', 'Bought']] }]], [5.6, table('People', [['Name', 1.8], ['Wants', 1.8], ['Next step', 1.6], ['🐝', 0.5]], 6)], [2.4, L('Ask again', '📱'), L('Say thank you to', '🌼')]], { date: 'Week of' }],
  [WORK, 'denim', 'shift-plan', 'Who Works When', 'Every shift covered', 'A shift plan for a small team', [
    [8, table('Shifts', [['Name', 1.5], ...WEEK.map((d) => [d, 0.8])], 8)], [4.4, table('Swaps and days off', [['Who', 1.2], ['What', 2], ['🧢', 0.5]], 3, 1.4), L('To know', '📌', 0.8)]], { date: 'Week of' }],
  [WORK, 'fiesta', 'market-stall', 'Market Stall Day', 'Colours out, smiles on', 'Prepare, sell and count at a market or fair', [
    [4.8, todo('Pack', ['Goods and price tags', 'Change and card reader', 'Table and cloth', 'Bags', 'Water'], '🪅'), pic('My stall', '🎪')], [5.2, table('Sold', [['Thing', 2.4], ['Taken', 1], ['Sold', 1], ['Money', 1]], 5)], [2.8, L('People asked for', '💃'), L('Next time', '🌮')]], { date: 'Date' }],
  [WORK, 'holo', 'brand-board', 'BRAND BOARD', 'Look like you mean it', 'Colours, words and feeling of your brand', [
    [2.4, L('Brand name', '💿'), L('In one sentence', '🔮', 1.4)], [4.4, pic('Logo', '🦋'), [1.3, 'colour', 'Our colours', { shape: 'circle', n: 8, per: 4 }]], [5.8, L('Words we use', '🫧'), L('Never', '❌'), L('People should feel', '💜')]], {}],
].map(([category, theme, id, title, sub, blurb, rows, head]) => ({ category, theme, id, title, sub, blurb, rows, head, few: true }));
