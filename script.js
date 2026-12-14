'use strict';

const C = window.WEDDING;
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const T = {
  ar: {
    honor: 'نتشرف',
    invite: 'بدعوتكم لحضور حفل خطوبتنا',
    and: 'و',
    wish: 'ونتمنى حضوركم ومشاركتكم فرحتنا',
    time: 'الساعة',
    place: 'المكان',
    date: 'التاريخ',
    scroll: 'اسحب للأسفل',
    countdown: 'العد التنازلي',
    days: 'يوم',
    hours: 'ساعة',
    minutes: 'دقيقة',
    seconds: 'ثانية',
    soon: 'نراكم قريبًا',
    hearts: 'بقلوب عامرة بالحب والفرح',
    calendar: 'أضف الموعد إلى التقويم',
    reminder: 'أضف الموعد كي لا يفوتك يومنا',
    rsvp: 'تأكيد الحضور',
    please: 'نرجو الرد',
    see: 'نتمنى أن نراكم',
    name: 'الاسم',
    fullName: 'الاسم بالكامل',
    attend: 'هل ستشاركوننا فرحتنا؟',
    yes: 'بكل سرور',
    no: 'للأسف، لن أتمكن',
    guestCount: 'عدد الحضور',
    persons: 'شخص / أشخاص',
    guestNote: 'يشمل العدد صاحب الدعوة',
    write: 'اكتبوا لنا شيئًا',
    wishPlaceholder: 'رسالتكم لنا…',
    send: 'إرسال',
    venueHeading: 'مكان الخطوبة',
    where: 'هنا نحتفل',
    welcome: 'يسعدنا أن تكونوا معنا.',
    map: 'موقع الحفل',
    thanks: 'شكرًا لمشاركتكم فرحتنا',
    sent: 'شكرًا لك، تم تسجيل ردك.',
    error: 'لم يتم إرسال الرد. حاول مرة أخرى.',
    demo: 'هذه نسخة تجريبية. لم يتم إرسال الرد؛ أضف رابط استقبال الردود في config.js.',
    sending: 'جارٍ الإرسال…',
    mapMissing: 'سيتم إضافة رابط الموقع قريبًا.',
    wa: 'سيتم فتح واتساب لإرسال الرسالة بنفسك.'
  },

  en: {
    honor: 'Together with all our joy',
    invite: 'Request the pleasure of your company at the engagement of',
    and: '&',
    wish: 'We look forward to celebrating with you',
    time: 'Time',
    place: 'Venue',
    date: 'Date',
    scroll: 'Scroll down',
    countdown: 'Counting down',
    days: 'Days',
    hours: 'Hours',
    minutes: 'Minutes',
    seconds: 'Seconds',
    soon: 'See you soon',
    hearts: 'With hearts full of love and joy',
    calendar: 'Add to calendar',
    reminder: 'Save the date so you don’t miss our day',
    rsvp: 'RSVP',
    please: 'Kindly reply',
    see: 'We hope to see you',
    name: 'Name',
    fullName: 'Full name',
    attend: 'Will you join us?',
    yes: 'With pleasure',
    no: 'Regretfully decline',
    guestCount: 'Number of guests',
    persons: 'Guest(s)',
    guestNote: 'Include yourself in the total',
    write: 'Leave us a message',
    wishPlaceholder: 'Your wishes for us...',
    send: 'Send',
    venueHeading: 'Engagement venue',
    where: 'Where we celebrate',
    welcome: 'We would love to have you with us.',
    map: 'View location',
    thanks: 'Thank you for sharing our joy',
    sent: 'Thank you! Your response was recorded.',
    error: 'Could not send your response. Please try again.',
    demo: 'Preview only. Nothing was sent. Configure a response endpoint in config.js.',
    sending: 'Sending…',
    mapMissing: 'Location link coming soon.',
    wa: 'WhatsApp will open; send the message yourself.'
  }
};

let lang = 'en';
let guests = 1;
let opened = false;
let completed = false;
let playing = false;
let statusKey = '';
let busy = false;

const start = new Date(C.start);
const end = new Date(C.end);
const max = Math.max(1, Number(C.maxGuests) || 1);

const locale = () => (lang === 'ar' ? 'ar-EG' : 'en-GB');
const fmt = (opts) =>
  new Intl.DateTimeFormat(locale(), { timeZone: C.timeZone, ...opts }).format(start);

const attendance = () => $('input[name=attendance]:checked')?.value;

function status(key) {
  statusKey = key;
  const statusEl = $('#status');
  if (statusEl) statusEl.textContent = T[lang][key] || '';
}

function setupMap() {
  const frame = $('#mapFrame');
  const wrap = document.querySelector('.map-preview');
  const mapButton = $('#map');
  const note = $('#mapNote');

  if (!frame || !wrap || !mapButton || !note) return;

  let embedUrl = '';
  if (C.mapsEmbed && C.mapsEmbed.trim()) {
    embedUrl = C.mapsEmbed.trim();
  }

  if (embedUrl) {
    frame.src = embedUrl;
    wrap.hidden = false;
    note.textContent = '';
  } else {
    frame.removeAttribute('src');
    wrap.hidden = true;
    note.textContent = T[lang].mapMissing;
  }

  if (C.mapsUrl && C.mapsUrl.trim()) {
    mapButton.href = C.mapsUrl.trim();
    mapButton.setAttribute('aria-disabled', 'false');
  } else if (embedUrl) {
    mapButton.href = embedUrl;
    mapButton.setAttribute('aria-disabled', 'false');
  } else {
    mapButton.removeAttribute('href');
    mapButton.setAttribute('aria-disabled', 'true');
  }
}

function render() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title =
    `${C[lang].groom} & ${C[lang].bride} | ${lang === 'ar' ? 'دعوة خطوبة' : 'Engagement Invitation'}`;

  $$('[data-t]').forEach((e) => {
    const key = e.dataset.t;
    e.textContent = T[lang][key] || '';
  });

  $$('[data-c]').forEach((e) => {
    const key = e.dataset.c;
    e.textContent = C[lang][key] || '';
  });

  $$('[data-ph]').forEach((e) => {
    const key = e.dataset.ph;
    e.placeholder = T[lang][key] || '';
  });

  const families = $('.families');
  if (families) {
    const groomFamily = (C[lang].groomFamily || '').trim();
    const brideFamily = (C[lang].brideFamily || '').trim();
    const hasFamilies = groomFamily || brideFamily;
    families.hidden = !hasFamilies;

    const connector = families.querySelector('i');
    if (connector) {
      connector.textContent = lang === 'ar' ? 'و' : '&';
    }
  }

  const languageButton = $('#language');
  if (languageButton) {
    languageButton.textContent = lang === 'ar' ? 'ENGLISH' : 'العربية';
  }

  const date = fmt({ day: 'numeric', month: 'numeric', year: 'numeric' });
  const time = fmt({ hour: 'numeric', minute: '2-digit' });

  if ($('#eventDate')) $('#eventDate').textContent = date;
  if ($('#eventTime')) $('#eventTime').textContent = time;
  if ($('#longDate')) {
    $('#longDate').textContent = fmt({
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }
  if ($('#longTime')) $('#longTime').textContent = time;
  if ($('#venueDate')) $('#venueDate').textContent = `${date} • ${time}`;

  const venueImage = $('#venueImage');
  if (venueImage) {
    venueImage.src = C.venueImage;
    venueImage.alt = C[lang].venue;
  }

  if ($('#send')) $('#send').disabled = busy;

  setupMap();
  status(statusKey);
}

function updateTimer() {
  let total = Math.max(0, Math.floor((start - Date.now()) / 1000));
  const parts = [
    Math.floor(total / 86400),
    Math.floor(total / 3600) % 24,
    Math.floor(total / 60) % 60,
    total % 60
  ];

  ['days', 'hours', 'minutes', 'seconds'].forEach((k, i) => {
    const el = $('#' + k);
    if (el) el.textContent = String(parts[i]).padStart(2, '0');
  });
}

function finish() {
  if (completed) return;
  completed = true;

  $('#intro').classList.add('finished');
  document.body.classList.remove('locked');
  document.body.classList.add('revealing');
  $('#invitation').inert = false;
  $('#musicButton').hidden = !C.music;
  $('#effectsButton').hidden = false;

  window.scrollTo(0, 0);

  setTimeout(() => {
    $('#intro').hidden = true;
    $('#language').focus({ preventScroll: true });
    syncEffects();
  }, 850);
}

function syncMusic() {
  $('#musicButton').textContent = playing ? '♫' : '♪';
  $('#musicButton').setAttribute('aria-pressed', String(playing));
}

async function play() {
  if (!C.music) return;
  try {
    await $('#audio').play();
    playing = true;
  } catch {
    playing = false;
  }
  syncMusic();
}

$('#open').addEventListener('click', () => {
  if (opened) return;
  opened = true;
  $('#intro').classList.add('opening');
  $('#skip').hidden = false;
  play();

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    finish();
    return;
  }

  setTimeout(() => $('#intro').classList.add('untying'), 3800);
  setTimeout(finish, 6600);
});

$('#skip').addEventListener('click', finish);

$('#musicButton').addEventListener('click', () => {
  if (playing) {
    $('#audio').pause();
    playing = false;
    syncMusic();
  } else {
    play();
  }
});

if (C.music) $('#audio').src = C.music;
$('#audio').volume = 0.65;

$('#language').addEventListener('click', () => {
  lang = lang === 'ar' ? 'en' : 'ar';
  render();
});

function guestUI() {
  $('#guestCount').textContent = guests;
  $('#minus').disabled = guests <= 1;
  $('#plus').disabled = guests >= max;
  $('#guestGroup').hidden = attendance() === 'no';
}

$('#minus').addEventListener('click', () => {
  guests = Math.max(1, guests - 1);
  guestUI();
});

$('#plus').addEventListener('click', () => {
  guests = Math.min(max, guests + 1);
  guestUI();
});

$$('input[name=attendance]').forEach((el) =>
  el.addEventListener('change', guestUI)
);

$('#wish').addEventListener('input', () => {
  $('#charCount').textContent = $('#wish').value.length + ' / 250';
});

$('#rsvpForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (busy) return;

  const data = {
    name: $('#guest').value.trim(),
    attendance: attendance(),
    guests: attendance() === 'yes' ? guests : 0,
    message: $('#wish').value.trim()
  };

  if (!data.name) {
    $('#guest').focus();
    return;
  }

  if (C.rsvpEndpoint) {
    busy = true;
    $('#send').disabled = true;
    status('sending');

    try {
      const res = await fetch(C.rsvpEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res.ok) throw new Error();

      status('sent');
      e.target.reset();
      guests = 1;
      guestUI();
      $('#charCount').textContent = '0 / 250';
    } catch {
      status('error');
    } finally {
      busy = false;
      $('#send').disabled = false;
    }
  } else if (C.whatsapp) {
    const msg =
      lang === 'ar'
        ? `تأكيد حضور حفل الخطوبة
الاسم: ${data.name}
الحضور: ${data.attendance === 'yes' ? 'نعم' : 'اعتذار'}
عدد الحضور: ${data.guests}
الرسالة: ${data.message}`
        : `Engagement RSVP
Name: ${data.name}
Attendance: ${data.attendance === 'yes' ? 'Yes' : 'Decline'}
Guests: ${data.guests}
Message: ${data.message}`;

    status('wa');
    window.open(
      'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(msg),
      '_blank',
      'noopener,noreferrer'
    );
  } else {
    status('demo');
  }
});

function esc(s) {
  return String(s)
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function utc(d) {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

$('#calendar').addEventListener('click', () => {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Engagement Invitation//EN',
    'BEGIN:VEVENT',
    'UID:' + utc(start) + '@engagement-invitation',
    'DTSTAMP:' + utc(new Date()),
    'DTSTART:' + utc(start),
    'DTEND:' + utc(end),
    'SUMMARY:' + esc(`${C[lang].groom} & ${C[lang].bride} — ${T[lang].invite}`),
    'LOCATION:' + esc(`${C[lang].venue}, ${C[lang].city}`),
    'DESCRIPTION:' + esc(C.mapsUrl || C[lang].message),
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n') + '\r\n';

  const url = URL.createObjectURL(
    new Blob([ics], { type: 'text/calendar;charset=utf-8' })
  );

  const a = document.createElement('a');
  a.href = url;
  a.download = 'engagement.ics';
  document.body.append(a);
  a.click();
  a.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

render();
guestUI();
updateTimer();
setInterval(updateTimer, 1000);

// ===== Falling flowers / hearts =====
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const layer = document.getElementById('floatingLayer');
const effectsButton = document.getElementById('effectsButton');
let effectsOn = !motion.matches;
let fallTimer = null;

const shapes = [
  '<svg viewBox="0 0 40 40"><path fill="#c58e91" d="M20 35C-8 17 5 0 20 14C35 0 48 17 20 35Z"/></svg>',
  '<svg viewBox="0 0 40 40"><g fill="#e2b5ad"><ellipse cx="20" cy="10" rx="7" ry="10"/><ellipse cx="30" cy="17" rx="7" ry="10" transform="rotate(72 30 17)"/><ellipse cx="26" cy="30" rx="7" ry="10" transform="rotate(144 26 30)"/><ellipse cx="14" cy="30" rx="7" ry="10" transform="rotate(216 14 30)"/><ellipse cx="10" cy="17" rx="7" ry="10" transform="rotate(288 10 17)"/></g><circle cx="20" cy="20" r="5" fill="#c4a06b"/></svg>',
  '<svg viewBox="0 0 40 40"><path fill="#e2c3a7" d="M20 37C3 27 3 10 21 3C37 14 35 28 20 37Z"/><path d="M20 34Q15 17 21 6" fill="none" stroke="#b99472" stroke-width="1"/></svg>'
];

function spawnFlower() {
  if (!effectsOn || !completed || document.hidden || layer.childElementCount >= 20) return;

  const el = document.createElement('div');
  el.className = 'falling';
  el.innerHTML = shapes[Math.floor(Math.random() * shapes.length)];
  el.style.left = (4 + Math.random() * 90) + '%';
  el.style.setProperty('--size', (12 + Math.random() * 17) + 'px');
  el.style.setProperty('--duration', (8 + Math.random() * 7) + 's');
  el.style.setProperty('--drift', (Math.random() * 100 - 50) + 'px');
  el.style.setProperty('--spin', (Math.random() * 480 - 240) + 'deg');

  el.addEventListener('animationend', () => el.remove(), { once: true });
  layer.append(el);

  setTimeout(() => el.remove(), 16000);
}

function syncEffects() {
  clearInterval(fallTimer);

  if (!effectsButton) return;
  effectsButton.setAttribute('aria-pressed', String(effectsOn));

  if (effectsOn && completed && !document.hidden) {
    spawnFlower();
    fallTimer = setInterval(spawnFlower, 750);
  } else if (layer) {
    layer.replaceChildren();
  }
}

if (effectsButton) {
  effectsButton.addEventListener('click', () => {
    effectsOn = !effectsOn;
    syncEffects();
  });
}

motion.addEventListener('change', (e) => {
  effectsOn = !e.matches;
  syncEffects();
});

document.addEventListener('visibilitychange', syncEffects);

if ('IntersectionObserver' in window && !motion.matches) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll('.section, .countdown, footer').forEach((el) => {
    el.classList.add('reveal');
    observer.observe(el);
  });
}

// Keep monogram initials synced with English names.
const initial = (s) => String(s || '').trim().charAt(0).toUpperCase();
document.querySelectorAll('.monogram').forEach((el) => {
  el.replaceChildren(
    document.createTextNode(initial(C.en.groom)),
    Object.assign(document.createElement('span'), { textContent: '&' }),
    document.createTextNode(initial(C.en.bride))
  );
});