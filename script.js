// Live ticking view counter, rendered as a rolling odometer.
// Anchored to a real timestamp so the count is accurate no matter when the page loads,
// and keeps climbing in real time rather than resetting on reload.
const EPOCH_MS = new Date('2026-12-27T10:16:00-05:00').getTime();
const BASE_VIEWS = 257000000;
const DAILY_RATE = 80000;
const RATE_PER_MS = DAILY_RATE / 86400000;

function getTargetViews() {
  return BASE_VIEWS + Math.max(0, Date.now() - EPOCH_MS) * RATE_PER_MS;
}

const viewCountEl = document.getElementById('viewCount');

function buildOdometer(container, value) {
  container.innerHTML = '';
  container.classList.add('odometer');
  const str = Math.floor(value).toLocaleString('en-US');
  for (const ch of str) {
    if (ch === ',') {
      const comma = document.createElement('span');
      comma.className = 'odometer-comma';
      comma.textContent = ',';
      container.appendChild(comma);
    } else {
      const slot = document.createElement('span');
      slot.className = 'odometer-digit';

      const strip = document.createElement('span');
      strip.className = 'odometer-strip';
      for (let d = 0; d <= 9; d++) {
        const digitEl = document.createElement('span');
        digitEl.className = 'odometer-num';
        digitEl.textContent = String(d);
        strip.appendChild(digitEl);
      }

      const windowEl = document.createElement('span');
      windowEl.className = 'odometer-window';
      windowEl.setAttribute('aria-hidden', 'true');
      windowEl.appendChild(strip);

      // Invisible in-flow digit: sizes the slot and anchors its text baseline.
      const ghost = document.createElement('span');
      ghost.className = 'odometer-ghost';
      ghost.textContent = '0';

      slot.appendChild(windowEl);
      slot.appendChild(ghost);
      container.appendChild(slot);
      setDigit(slot, Number(ch), false);
    }
  }
}

function setDigit(slot, digit, animate) {
  const strip = slot.querySelector('.odometer-strip');
  strip.style.transition = animate ? '' : 'none';
  // Ten equal rows, so each digit is exactly 10% of the strip's height.
  strip.style.transform = `translateY(-${digit * 10}%)`;
  if (!animate) {
    // force layout so the "no transition" jump is applied before re-enabling transitions
    strip.offsetHeight;
    strip.style.transition = '';
  }
}

function updateOdometer(container, value) {
  const str = Math.floor(value).toLocaleString('en-US');
  const digitChars = str.replace(/,/g, '');
  const slots = container.querySelectorAll('.odometer-digit');

  if (slots.length !== digitChars.length) {
    buildOdometer(container, value);
    return;
  }

  let i = 0;
  for (const ch of str) {
    if (ch !== ',') {
      setDigit(slots[i], Number(ch), true);
      i++;
    }
  }
}

buildOdometer(viewCountEl, getTargetViews());

function scheduleTick() {
  const delay = 1200 + Math.random() * 2200;
  setTimeout(tick, delay);
}

let displayed = Math.floor(getTargetViews());

function tick() {
  const target = getTargetViews();
  if (displayed < target) {
    const remaining = target - displayed;
    const jump = Math.min(Math.ceil(remaining), Math.floor(Math.random() * 4) + 1);
    displayed += jump;
    updateOdometer(viewCountEl, displayed);
  }
  scheduleTick();
}

scheduleTick();

// Reveal content as it scrolls into view.
// IntersectionObserver rather than a scroll listener, and each element is
// unobserved once shown, so nothing runs on every frame.
const revealEls = document.querySelectorAll('.reveal');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (reducedMotion || !('IntersectionObserver' in window)) {
  revealEls.forEach((el) => el.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  revealEls.forEach((el) => revealObserver.observe(el));
}

// Client detail modals
const LINK_ICONS = {
  tiktok: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.43 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>',
  youtube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor" stroke="none"/></svg>',
};

const CLIENTS = {
  raisingzion: {
    avatar: 'assets/raisingzion.png',
    handle: '@raisingzion',
    pillLabel: 'Active client',
    pillClass: 'pill',
    duration: 'Since May 2024 · 2 yrs',
    description: 'Working with an established TikTok creator with over 5,000,000 followers who pivoted to more family-friendly content — helping grow the account using short-form clips with a consistent posting strategy.',
    stats: [
      ['380,000+', 'followers'],
      ['130M+', 'views'],
      ['15.2M+', 'likes'],
      ['500,000+', 'watch hours'],
    ],
    highlight: 'Also grew his personal Twitch livestreaming account from 20,000 to over 65,000 followers.',
    link: 'https://www.tiktok.com/@broskifunny',
    linkPlatform: 'tiktok',
  },
  joebartolozzi: {
    avatar: 'assets/joebartolozzi.webp',
    handle: '@joebartolozzi',
    pillLabel: 'Active client',
    pillClass: 'pill',
    duration: 'Since August 2026',
    description: 'Working with an established content creator with over 25,000,000 followers on TikTok to expand his YouTube audience and drive more viewership to his alternative channels.',
    stats: [
      ['50,000+', 'followers'],
      ['50M+', 'views'],
      ['5M+', 'likes'],
      ['300,000+', 'watch hours'],
    ],
    highlight: null,
    link: 'https://www.tiktok.com/@myphilosophi',
    linkPlatform: 'tiktok',
  },
  sidemen: {
    avatar: 'assets/sidemen.png',
    handle: '@sidemen',
    pillLabel: 'Previous client',
    pillClass: 'pill pill-muted',
    duration: 'Sep 2023 – May 2024',
    description: 'Working with an established content creator with over 20,000,000 subscribers on YouTube to expand reach on short-form content platforms like TikTok through the use of clips.',
    stats: [
      ['40,000+', 'followers'],
      ['30M+', 'views'],
      ['3M+', 'likes'],
      ['100,000+', 'watch hours'],
    ],
    highlight: null,
    link: 'https://www.youtube.com/@Sidemen',
    linkPlatform: 'youtube',
  },
  georainbolt: {
    avatar: 'assets/georainbolt.webp',
    handle: '@georainbolt',
    pillLabel: 'Previous client',
    pillClass: 'pill pill-muted',
    duration: 'Jan 2025 – Mar 2025',
    description: 'Had a short stint posting YouTube videos — worked with him to drive more viewership to these videos and expand his audience.',
    stats: [
      ['10,000+', 'followers'],
      ['3.5M+', 'views'],
      ['400,000+', 'likes'],
      ['15,000+', 'watch hours'],
    ],
    highlight: null,
    link: 'https://www.youtube.com/@georainbolt',
    linkPlatform: 'youtube',
  },
};

const modalOverlay = document.getElementById('modalOverlay');
const modalClose = document.getElementById('modalClose');
const modalAvatar = document.getElementById('modalAvatar');
const modalHandle = document.getElementById('modalHandle');
const modalDuration = document.getElementById('modalDuration');
const modalPill = document.getElementById('modalPill');
const modalDescription = document.getElementById('modalDescription');
const modalStats = document.getElementById('modalStats');
const modalHighlight = document.getElementById('modalHighlight');
const modalLink = document.getElementById('modalLink');
const modalLinkIcon = document.getElementById('modalLinkIcon');

const aboutOverlay = document.getElementById('aboutOverlay');
const aboutClose = document.getElementById('aboutClose');
const learnMoreBtn = document.getElementById('learnMoreBtn');

let lastFocusedEl = null;

// Shared open/close so the client popups and the "What I Actually Do" popup behave identically.
function openOverlay(overlay, closeBtn) {
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  closeBtn.focus();
}

function closeOverlay(overlay) {
  overlay.classList.remove('open');
  document.body.style.overflow = '';
  if (lastFocusedEl) lastFocusedEl.focus();
}

function wireOverlay(overlay, closeBtn) {
  closeBtn.addEventListener('click', () => closeOverlay(overlay));
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeOverlay(overlay);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) closeOverlay(overlay);
  });
}

function openModal(clientId) {
  const data = CLIENTS[clientId];
  if (!data) return;

  modalAvatar.src = data.avatar;
  modalAvatar.alt = data.handle;
  modalHandle.textContent = data.handle;
  modalDuration.textContent = data.duration;
  modalPill.textContent = data.pillLabel;
  modalPill.className = data.pillClass;
  modalDescription.textContent = data.description;

  modalStats.innerHTML = '';
  data.stats.forEach(([value, label]) => {
    const block = document.createElement('div');
    block.innerHTML = `<strong>${value}</strong><span>${label}</span>`;
    modalStats.appendChild(block);
  });

  if (data.highlight) {
    modalHighlight.textContent = data.highlight;
    modalHighlight.hidden = false;
  } else {
    modalHighlight.hidden = true;
  }

  if (data.link) {
    modalLink.href = data.link;
    modalLinkIcon.innerHTML = LINK_ICONS[data.linkPlatform] || '';
    modalLink.hidden = false;
  } else {
    modalLink.hidden = true;
  }

  openOverlay(modalOverlay, modalClose);
}

document.querySelectorAll('.card.clickable[data-client]').forEach((card) => {
  card.addEventListener('click', () => {
    lastFocusedEl = card;
    openModal(card.dataset.client);
  });
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      lastFocusedEl = card;
      openModal(card.dataset.client);
    }
  });
});

learnMoreBtn.addEventListener('click', () => {
  lastFocusedEl = learnMoreBtn;
  openOverlay(aboutOverlay, aboutClose);
});

// Links inside a popup (e.g. "contact me") should dismiss it before jumping down the page.
document.querySelectorAll('[data-close-modal]').forEach((link) => {
  link.addEventListener('click', () => closeOverlay(aboutOverlay));
});

wireOverlay(modalOverlay, modalClose);
wireOverlay(aboutOverlay, aboutClose);

// Video carousel — a continuous ring of clips.
// One number, `position`, says where the ring is turned to. Every slide's place,
// size and blur is worked out from its distance to that number, so there is no
// start, end or hidden swap for a viewer to catch. Only the centre clip plays.
// Kept inside its own function so its helpers can't replace same-named ones
// elsewhere in this file (the view counter has a tick() too).
function initVideoCarousel(videoTrack) {
  const personalSection = document.getElementById('personal-work');
  const dots = Array.from(document.querySelectorAll('#videoDots .dot'));
  const originals = Array.from(videoTrack.querySelectorAll('.carousel-slide'));
  const clipCount = originals.length;

  // Four slides can be in view mid-move, so three clips need a second set.
  originals.forEach((slide) => videoTrack.appendChild(slide.cloneNode(true)));

  const slides = Array.from(videoTrack.querySelectorAll('.carousel-slide'));
  const videos = slides.map((slide) => slide.querySelector('video'));
  const ringSize = slides.length;

  // Autoplaying video is disorienting with reduced motion on, so those
  // visitors get normal playback controls instead.
  const autoplayAllowed = !reducedMotion;

  videos.forEach((video) => {
    video.muted = true;
    video.controls = !autoplayAllowed;
    // Asking for an early frame stops iPhones showing an empty box before playback.
    video.src = `${video.getAttribute('src')}#t=0.001`;
  });

  const GAP = 20;
  const SPRING = 9; // higher settles faster
  const AUTO_ADVANCE_MS = 15000;
  const phoneLayout = window.matchMedia('(max-width: 720px)');

  let position = 0; // where the ring is now
  let target = 0; // where it is heading, always a whole slide
  let velocity = 0;
  let stride = 1;
  let frame = null;
  let lastTime = null;
  let autoTimer = null;
  let drag = null;

  const mod = (n, size) => ((n % size) + size) % size;
  const activeSlide = () => mod(target, ringSize);
  // Shortest signed distance around a loop of the given size.
  const around = (distance, size) => mod(distance + size / 2, size) - size / 2;

  function render() {
    const phone = phoneLayout.matches;

    slides.forEach((slide, i) => {
      const offset = around(i - position, ringSize);
      const distance = Math.abs(offset);
      const near = Math.min(distance, 1);
      // Gone well before the point where a slide crosses to the other side.
      const edgeFade = Math.min(1, Math.max(0, 2.5 - distance) * 2);

      const scale = phone ? 1 : 1 - 0.1 * near;
      const opacity = (phone ? 1 : 1 - 0.6 * near) * edgeFade;
      const blur = phone ? 0 : 4 * near;

      slide.style.transform = `translate3d(${offset * stride}px, 0, 0) scale(${scale})`;
      slide.style.opacity = opacity;
      slide.style.filter = blur > 0.05 ? `blur(${blur}px)` : 'none';
      slide.style.visibility = opacity > 0 ? 'visible' : 'hidden';
      slide.style.zIndex = distance < 0.5 ? 1 : 0;
    });
  }

  // A critically damped spring: no overshoot, and because it carries its speed,
  // clicking again mid-move speeds it along instead of restarting it.
  function tick(now) {
    // Time only from frame to frame, and only forwards: a stale timestamp after
    // the page has been hidden would otherwise blow the spring up.
    const dt = Math.min(Math.max((now - (lastTime ?? now)) / 1000, 0), 0.05);
    lastTime = now;

    const distance = position - target;
    const pull = (velocity + SPRING * distance) * dt;
    const decay = Math.exp(-SPRING * dt);
    velocity = (velocity - SPRING * pull) * decay;
    position = target + (distance + pull) * decay;

    if (Math.abs(position - target) < 0.0005 && Math.abs(velocity) < 0.005) {
      position = target;
      velocity = 0;
      frame = null;
    } else {
      frame = requestAnimationFrame(tick);
    }
    render();
  }

  function animate() {
    if (reducedMotion) {
      position = target;
      render();
    } else if (!frame) {
      lastTime = null;
      frame = requestAnimationFrame(tick);
    }
  }

  function measure() {
    const slideWidth = slides[0].offsetWidth;
    // On a phone, neighbours wait fully off screen so one clip shows at a time.
    stride = (phoneLayout.matches ? videoTrack.clientWidth : slideWidth) + GAP;
    render();
  }

  function sectionInView() {
    const rect = personalSection.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < window.innerHeight;
  }

  function syncPlayback() {
    const active = activeSlide();
    const canPlay = autoplayAllowed && sectionInView();

    videos.forEach((video, i) => {
      if (canPlay && i === active) {
        const played = video.play();
        // Browsers reject autoplay in some contexts; failing quietly is fine.
        if (played) played.catch(() => {});
      } else {
        video.pause();
      }
    });

    // Buffer the next clip so it is already moving when it arrives.
    if (canPlay) videos[mod(target + 1, ringSize)].preload = 'auto';
  }

  function stopAuto() {
    clearTimeout(autoTimer);
    autoTimer = null;
  }

  function startAuto() {
    stopAuto();
    if (!autoplayAllowed || drag || document.hidden || !sectionInView()) return;
    autoTimer = setTimeout(() => goTo(target + 1), AUTO_ADVANCE_MS);
  }

  function goTo(next) {
    target = next;
    const clip = mod(target, clipCount);
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === clip);
      if (i === clip) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    slides.forEach((slide, i) => { slide.inert = i !== activeSlide(); });

    syncPlayback();
    animate();
    startAuto();
  }

  document.getElementById('videoPrev').addEventListener('click', () => goTo(target - 1));
  document.getElementById('videoNext').addEventListener('click', () => goTo(target + 1));
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => goTo(target + around(i - target, clipCount)));
  });

  // Swipe or drag. Skipped alongside playback controls, whose scrubber needs
  // the same gesture.
  if (autoplayAllowed) {
    videoTrack.addEventListener('pointerdown', (e) => {
      if (drag || e.button !== 0) return;
      drag = { id: e.pointerId, startX: e.clientX, x: e.clientX, time: e.timeStamp, from: position, speed: 0 };
      cancelAnimationFrame(frame);
      frame = null;
      stopAuto();
      videoTrack.setPointerCapture(e.pointerId);
      videoTrack.classList.add('is-dragging');
    });

    videoTrack.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const elapsed = Math.max(e.timeStamp - drag.time, 1);
      const speed = (-(e.clientX - drag.x) / stride / elapsed) * 1000;
      drag.speed = drag.speed * 0.6 + speed * 0.4;
      drag.x = e.clientX;
      drag.time = e.timeStamp;
      position = drag.from - (e.clientX - drag.startX) / stride;
      render();
    });

    const endDrag = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      // A finger that paused before lifting isn't a flick.
      velocity = e.type === 'pointerup' && e.timeStamp - drag.time < 80 ? drag.speed : 0;
      const start = Math.round(drag.from);
      const landing = Math.round(position + velocity * 0.15);
      drag = null;
      videoTrack.classList.remove('is-dragging');
      goTo(Math.max(start - 1, Math.min(start + 1, landing)));
    };
    videoTrack.addEventListener('pointerup', endDrag);
    videoTrack.addEventListener('pointercancel', endDrag);
  }

  new ResizeObserver(measure).observe(videoTrack);

  new IntersectionObserver(() => {
    syncPlayback();
    startAuto();
  }, { threshold: [0, 0.25] }).observe(personalSection);

  // Browsers pause video when a tab is hidden; pick playback back up on return.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) syncPlayback();
    startAuto();
  });

  measure();
  goTo(0);
}

const videoTrack = document.getElementById('videoTrack');
if (videoTrack) initVideoCarousel(videoTrack);

// Picture carousels (Strike screenshots, Stock The Block photos) — each one
// crossfades between stacked images. Its dots are the element right after it.
function initShots(shots) {
  const images = Array.from(shots.querySelectorAll('img'));
  const dots = Array.from(shots.nextElementSibling.querySelectorAll('.dot'));

  // Slow enough that a picture can actually be looked at before it changes.
  const INTERVAL_MS = 6000;
  let current = 0;
  let timer = null;

  function show(index) {
    current = (index + images.length) % images.length;
    images.forEach((img, i) => img.classList.toggle('is-active', i === current));
    dots.forEach((dot, i) => dot.classList.toggle('active', i === current));
  }

  function stop() {
    clearInterval(timer);
    timer = null;
  }

  function start() {
    stop();
    if (reducedMotion) return;
    timer = setInterval(() => show(current + 1), INTERVAL_MS);
  }

  // Manual navigation restarts the countdown so it doesn't advance right after.
  function goTo(index) {
    show(index);
    start();
  }

  shots.querySelector('.prev').addEventListener('click', () => goTo(current - 1));
  shots.querySelector('.next').addEventListener('click', () => goTo(current + 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => goTo(i)));

  // Hold still while someone is looking closely.
  shots.addEventListener('mouseenter', stop);
  shots.addEventListener('mouseleave', start);

  // A fade has no native swipe, so a light touch handler covers phones.
  let touchStartX = null;
  shots.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  shots.addEventListener('touchend', (e) => {
    if (touchStartX === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(delta) > 40) goTo(delta < 0 ? current + 1 : current - 1);
  }, { passive: true });

  // Only cycle while on screen.
  new IntersectionObserver(() => {
    const rect = shots.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight) start();
    else stop();
  }, { threshold: [0, 0.25] }).observe(shots);

  show(0);
}

document.querySelectorAll('.shots').forEach(initShots);

// Stock The Block totals, read from its public delivery log so the card keeps up
// on its own. If the log can't be reached, the figures in the page stay put.
async function refreshStockTheBlock() {
  const LOG = 'https://firestore.googleapis.com/v1/projects/stock-the-block/databases/(default)/documents';
  const from = [{ collectionId: 'publicLog' }];
  const ask = async (method, body) => {
    const response = await fetch(`${LOG}:${method}`, { method: 'POST', body: JSON.stringify(body) });
    if (!response.ok) throw new Error(`Delivery log: ${response.status}`);
    return response.json();
  };
  const number = (value) => Number(value?.integerValue ?? value?.doubleValue ?? 0);

  // Adding up only the verified rows would need an index on their database, so
  // total the whole log and take off anything still waiting to be verified.
  const [[totals], waiting] = await Promise.all([
    ask('runAggregationQuery', {
      structuredAggregationQuery: {
        structuredQuery: { from },
        aggregations: [
          { alias: 'deliveries', count: {} },
          { alias: 'pounds', sum: { field: { fieldPath: 'weightLbs' } } },
        ],
      },
    }),
    ask('runQuery', {
      structuredQuery: {
        from,
        select: { fields: [{ fieldPath: 'weightLbs' }] },
        where: {
          fieldFilter: { field: { fieldPath: 'status' }, op: 'NOT_EQUAL', value: { stringValue: 'accepted' } },
        },
      },
    }),
  ]);

  const unverified = waiting.filter((row) => row.document);
  const { deliveries, pounds } = totals.result.aggregateFields;
  const verifiedDeliveries = number(deliveries) - unverified.length;
  const verifiedPounds = number(pounds)
    - unverified.reduce((sum, row) => sum + number(row.document.fields?.weightLbs), 0);

  // Rounded down, so the "+" is always true.
  const showFloor = (id, value, step) => {
    if (value >= step) {
      document.getElementById(id).textContent = `${(Math.floor(value / step) * step).toLocaleString('en-US')}+`;
    }
  };
  showFloor('stbPounds', verifiedPounds, 100);
  showFloor('stbDeliveries', verifiedDeliveries, 10);
}

const stockTheBlock = document.getElementById('stockTheBlock');
if (stockTheBlock) {
  // Ask only once a visitor is getting close to the card.
  new IntersectionObserver((entries, observer) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    refreshStockTheBlock().catch(() => {});
  }, { rootMargin: '600px' }).observe(stockTheBlock);
}
