// To add an app: add an entry here, icons/<id>.webp (256 px square) and
// img/<id>-1.webp to -3.webp (640 x 1385), then run: node scripts/check_site.mjs
const DARK = '#111113', LIGHT = '#ffffff';
const CHAPTERS = [
  { id: 'faith', title: 'Faith', text: 'Prayer, Quran and remembrance, built to work without a connection.', apps: [
    { id: 'muslim360', name: 'Muslim 360', on: 'Android, iOS', bg: '#12357e', ink: LIGHT, text: 'A daily companion for the whole deen, from Fajr to the last dhikr of the night.',
      has: ['Prayer times, adhan and Qibla', 'Quran, hadith, azkar and 99 Names', 'Ramadan, Hajj, Umrah and zakat guides'], link: 'https://play.google.com/store/apps/details?id=com.muslim360.myapp' },
    { id: 'quran', name: 'Quran & Azan', on: 'Android, iOS', bg: '#0c6b40', ink: LIGHT, text: 'A focused Quran reader with prayer times that ring even when the app is closed.',
      has: ['Uthmani and IndoPak scripts with colour tajweed', 'Full adhans from Makkah, Madinah and Al-Aqsa', 'Khatm planner and memorisation tracker'], link: 'https://play.google.com/store/apps/details?id=com.quranandazan.app' },
  ] },
  { id: 'habits', title: 'Habits', text: 'Wake up, move, focus, put the phone down, sleep, write about it.', apps: [
    { id: 'discipline', name: 'Discipline 360', on: 'Android', bg: '#d90b0b', ink: LIGHT, text: 'You against your lazy self, scored every day. Miss one of the three and the lazy self wins.',
      has: ['Alarms you can only stop by finishing a mission', 'Step goal, focus timer and journal', 'Blocks the apps that waste your time'], link: 'https://play.google.com/store/apps/details?id=com.discipline360.app' },
    { id: 'wealth', name: 'Wealth Discipline 360', on: 'Android, iOS', bg: '#bfe8d4', ink: DARK, text: 'Wake on time, do the One Thing, make one money move, close the day.',
      has: ['Daily score and a 66-day path', 'Pay yourself first, with a savings record', 'Private: no account and no internet permission'] },
    { id: 'doomscroll', name: 'Stop Doomscroll', on: 'Android', bg: '#2450f5', ink: LIGHT, text: 'Set a daily attention budget. Reach for a feed and the app makes you pause first.',
      has: ['A breathing gate before every watched app', 'Limits and block schedules for each app', 'Shows the hours you took back'] },
    { id: 'sleep', name: 'Sleep Curfew', on: 'Android', bg: '#1b2152', ink: LIGHT, text: 'Locks distracting apps at bedtime, winds you down, then wakes you gently.',
      has: ['Nightly curfew on the apps you choose', 'Breathing routine and a soundscape mixer', 'Sleep score, trends and journal'] },
    { id: 'pedometer', name: 'Pedometer 360', on: 'Android, iOS', bg: '#ff7a1a', ink: DARK, text: 'Counts your steps with the app closed, and turns them into a plan.',
      has: ['Walking plans from 7 to 30 days', 'Weight, BMI and water tracking', 'Quick workouts with voice cues'] },
    { id: 'diary', name: 'My Diary 360', on: 'Web, Android', bg: '#cdb8ff', ink: DARK, text: 'A quiet place to write, with a calendar and streak to bring you back tomorrow.',
      has: ['Tags, folders, photos and voice notes', 'Calendar and writing insights', 'PIN lock, light and dark themes'] },
  ] },
  { id: 'create', title: 'Create', text: 'Cut video, build posters, clean up sound, and play it all back.', apps: [
    { id: 'catcut', name: 'Catcut', on: 'Android, iOS in progress', bg: '#df150b', ink: LIGHT, text: 'A full timeline editor for video on your phone, exporting up to 4K.',
      has: ['50 built-in transitions and 42 filters', 'Text, captions, stickers and keyframes', 'Green screen, stabilisation and speed ramps'], link: 'https://play.google.com/store/apps/details?id=com.catcut.videoeditor' },
    { id: 'video', name: 'Video Editor', on: 'Android, iOS', bg: '#f7c4d8', ink: DARK, text: 'Layered editing that stays on the device, with no account and no watermark.',
      has: ['Auto captions made on the phone', 'Music Match writes a track to fit your cuts', 'Masks, blending and chroma key'] },
    { id: 'photo', name: 'Photo Editor 360', on: 'Android, iOS', bg: '#19c3d3', ink: DARK, text: 'Posters and photo edits with type you can bend, tilt and light.',
      has: ['3D, curved and reflected text', 'Layers, shapes, stickers and drawing', 'Filters, perspective and background removal'] },
    { id: 'eraser', name: 'Background Eraser 360', on: 'Android, iOS', bg: '#6535e8', ink: LIGHT, text: 'Lift anything out of its photo and save it with a clear background.',
      has: ['One-tap magic and colour erase', 'Manual brush, plus repair for slips', 'Edge smoothing before you save'] },
    { id: 'audio', name: 'Audio Editor 360', on: 'Android, iOS', bg: '#ffb02e', ink: DARK, text: 'A sound studio with a waveform you can zoom into and cut precisely.',
      has: ['Trim, merge, mix and convert', '10-band equaliser, reverb and 8D audio', 'Voice changer and text to speech'] },
    { id: 'player', name: 'AV Player', on: 'Android, iOS', bg: '#26262b', ink: LIGHT, text: 'Your own videos and music, sorted properly and played without fuss.',
      has: ['Picture-in-picture and subtitles', 'Background play with lock screen controls', 'Playlists, history and resume'] },
    { id: 'downloader', name: 'Video Downloader 360', on: 'Android, iOS', bg: '#5142e6', ink: LIGHT, text: 'Copy a link, tap Paste, and keep videos you have permission to save.',
      has: ['Built-in browser with 20 sites', 'Live progress, retry and Wi-Fi only mode', 'Library and player included'] },
  ] },
  { id: 'work', title: 'Work', text: 'Drawings, documents and calculations, on site or on the move.', apps: [
    { id: 'engineer', name: 'Engineer 360', on: 'Android', bg: '#ffc400', ink: DARK, text: 'Civil, electrical and mechanical calculations that work with no signal on site.',
      has: ['More than 450 calculators with diagrams', 'Bill of quantities and site diary', 'DWG viewer and PDF tools inside'], link: 'https://play.google.com/store/apps/details?id=com.civilconstruction.estimator' },
    { id: 'dwg', name: 'DWG Free View', on: 'Android', bg: '#bb0f2a', ink: LIGHT, text: 'Open a CAD drawing on your phone, measure it and mark it up.',
      has: ['Reads DWG and DXF files', 'Snapped distance, area and angle', 'Layers, notes and revision clouds'] },
    { id: 'pdf', name: 'PDF Desk', on: 'Android', bg: '#d9d6ff', ink: DARK, text: 'PDF, Word, Excel, PowerPoint and text files, all opened in one offline app.',
      has: ['Edit, annotate and sign PDFs', 'Merge, split, compress and lock', 'Read text from images on the device'] },
    { id: 'scanner', name: 'Camera Scanner', on: 'Android, iOS', bg: '#7fe0c6', ink: DARK, text: 'Turn paper into clean PDFs. Every scan stays on the phone.',
      has: ['Finds the page edges for you', 'ID card, book and batch modes', 'Password-locked PDF export'] },
  ] },
];
if (typeof module !== 'undefined') module.exports = CHAPTERS;
