/* ==========================================================================
   DATE PROPOSAL APPLICATION - MAIN LOGIC
   Handles button dodging physics, YES celebration, form interaction, 
   sound FX, and ticket generation.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const proposalCard = document.getElementById('proposal-card');
  const plannerCard = document.getElementById('planner-card');
  const btnYes = document.getElementById('btn-yes');
  const btnNo = document.getElementById('btn-no');
  const buttonsContainer = document.querySelector('.buttons-container');
  
  const plannerForm = document.getElementById('planner-form');
  const ticketModal = document.getElementById('ticket-modal');
  const btnShareTicket = document.getElementById('btn-share-ticket');
  const btnCloseTicket = document.getElementById('btn-close-ticket');

  // State Variables
  let dodgeCount = 0;
  let yesScale = 1.0;
  let isDodgingActive = false;

  const dodgeTexts = [
    "Are you sure? 🥺",
    "Nice try! 😜",
    "Wrong button! 💖",
    "Think again! 🌸",
    "You can't catch me! 🏃‍♂️",
    "Click YES instead! ✨",
    "Pretty please? 🎀",
    "No isn't an option! 🐶",
    "Nice dodge! 💨",
    "Just click YES! 💕"
  ];

  /* --------------------------------------------------------------------------
     1. SOUND EFFECTS (Web Audio API - No External Files Required)
     -------------------------------------------------------------------------- */
  function playHappyChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.08);
        
        gain.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.08 + 0.4);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(ctx.currentTime + i * 0.08);
        osc.stop(ctx.currentTime + i * 0.08 + 0.45);
      });
    } catch (e) {
      console.log('Audio playback prevented or unsupported', e);
    }
  }

  function playPopSound() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.08);
      
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch (e) {}
  }

  /* --------------------------------------------------------------------------
     2. DODGING "NO" BUTTON ALGORITHM
     -------------------------------------------------------------------------- */
  function moveNoButton(e) {
    if (!isDodgingActive) {
      // First dodge: switch to fixed positioning
      const rect = btnNo.getBoundingClientRect();
      btnNo.classList.add('btn-no-dodging');
      btnNo.style.top = `${rect.top}px`;
      btnNo.style.left = `${rect.left}px`;
      isDodgingActive = true;
    }

    const padding = 40;
    const btnWidth = btnNo.offsetWidth || 100;
    const btnHeight = btnNo.offsetHeight || 44;

    const maxLeft = window.innerWidth - btnWidth - padding;
    const maxTop = window.innerHeight - btnHeight - padding;

    let newLeft = Math.max(padding, Math.random() * maxLeft);
    let newTop = Math.max(padding, Math.random() * maxTop);

    // Prevent placing button directly under cursor
    if (e && e.clientX && e.clientY) {
      const dist = Math.hypot(newLeft + btnWidth / 2 - e.clientX, newTop + btnHeight / 2 - e.clientY);
      if (dist < 150) {
        newLeft = (newLeft + 200) % maxLeft;
        newTop = (newTop + 200) % maxTop;
      }
    }

    btnNo.style.left = `${newLeft}px`;
    btnNo.style.top = `${newTop}px`;

    // Change text randomly
    dodgeCount++;
    const textIndex = dodgeCount % dodgeTexts.length;
    btnNo.textContent = dodgeTexts[textIndex];

    // Scale up YES button gradually
    yesScale = Math.min(yesScale + 0.08, 2.2);
    btnYes.style.transform = `scale(${yesScale})`;

    playPopSound();
  }

  // Mouse / Touch Event Listeners for Dodging
  btnNo.addEventListener('mouseover', moveNoButton);
  btnNo.addEventListener('mouseenter', moveNoButton);
  btnNo.addEventListener('touchstart', (e) => {
    e.preventDefault();
    moveNoButton(e.touches[0]);
  });

  // Distance-based Proximity Evasion on Mousemove
  document.addEventListener('mousemove', (e) => {
    if (!proposalCard.classList.contains('card-visible')) return;
    const rect = btnNo.getBoundingClientRect();
    const btnCenterX = rect.left + rect.width / 2;
    const btnCenterY = rect.top + rect.height / 2;
    
    const distance = Math.hypot(e.clientX - btnCenterX, e.clientY - btnCenterY);
    if (distance < 90) {
      moveNoButton(e);
    }
  });

  /* --------------------------------------------------------------------------
     3. YES BUTTON CLICK & SCREEN TRANSITION
     -------------------------------------------------------------------------- */
  btnYes.addEventListener('click', () => {
    playHappyChime();

    // Fire Multiple Confetti Bursts
    if (window.globalParticles) {
      const rect = btnYes.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      window.globalParticles.burst(centerX, centerY, 140);
      setTimeout(() => window.globalParticles.burst(window.innerWidth * 0.25, window.innerHeight * 0.3, 100), 200);
      setTimeout(() => window.globalParticles.burst(window.innerWidth * 0.75, window.innerHeight * 0.3, 100), 400);
      setTimeout(() => window.globalParticles.burst(window.innerWidth * 0.5, window.innerHeight * 0.5, 160), 600);
    }

    // Hide dodging No button if floating
    btnNo.style.display = 'none';

    // Transition Screen 1 -> Screen 2
    proposalCard.classList.remove('card-visible');
    proposalCard.classList.add('card-hidden');

    setTimeout(() => {
      plannerCard.classList.remove('card-hidden');
      plannerCard.classList.add('card-visible');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 400);
  });

  /* --------------------------------------------------------------------------
     4. DATE PLANNER FORM SELECTION CHIPS & CARDS
     -------------------------------------------------------------------------- */
  // Date Quick Chips
  const dateChips = document.querySelectorAll('#date-chips .chip');
  const dateInput = document.getElementById('date-input');

  // Set default min date to today
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  dateInput.min = `${yyyy}-${mm}-${dd}`;
  dateInput.value = `${yyyy}-${mm}-${dd}`;

  dateChips.forEach(chip => {
    chip.addEventListener('click', () => {
      dateChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');

      const target = chip.getAttribute('data-value');
      const d = new Date();
      if (target === 'friday') {
        d.setDate(d.getDate() + ((5 + 7 - d.getDay()) % 7 || 7));
      } else if (target === 'saturday') {
        d.setDate(d.getDate() + ((6 + 7 - d.getDay()) % 7 || 7));
      } else if (target === 'next-week') {
        d.setDate(d.getDate() + 7);
      }
      
      const resY = d.getFullYear();
      const resM = String(d.getMonth() + 1).padStart(2, '0');
      const resD = String(d.getDate()).padStart(2, '0');
      dateInput.value = `${resY}-${resM}-${resD}`;
    });
  });

  // Time Quick Chips
  const timeChips = document.querySelectorAll('#time-chips .chip');
  const timeInput = document.getElementById('time-input');

  timeChips.forEach(chip => {
    chip.addEventListener('click', () => {
      timeChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      timeInput.value = chip.getAttribute('data-value');
    });
  });

  // Cuisine Option Cards Selection
  const cuisineCards = document.querySelectorAll('#cuisine-grid .option-card');
  let selectedCuisine = "🍝 Italian & Pasta";

  cuisineCards.forEach(card => {
    card.addEventListener('click', () => {
      cuisineCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      selectedCuisine = card.getAttribute('data-title');
    });
  });

  // Activity Option Cards Selection
  const activityCards = document.querySelectorAll('#activity-grid .option-card');
  let selectedActivity = "🎬 Romantic Movie Night";

  activityCards.forEach(card => {
    card.addEventListener('click', () => {
      activityCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      selectedActivity = card.getAttribute('data-title');
    });
  });

  /* --------------------------------------------------------------------------
     5. FORM SUBMISSION & TICKET GENERATION
     -------------------------------------------------------------------------- */
  plannerForm.addEventListener('submit', (e) => {
    e.preventDefault();

    playHappyChime();
    if (window.globalParticles) {
      window.globalParticles.burst(window.innerWidth / 2, window.innerHeight / 2, 160);
    }

    // Read values
    const rawDate = dateInput.value;
    let formattedDate = rawDate;
    if (rawDate) {
      const parts = rawDate.split('-');
      const dObj = new Date(parts[0], parts[1] - 1, parts[2]);
      formattedDate = dObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    }

    const timeVal = timeInput.value || "7:00 PM";
    const notesVal = document.getElementById('notes-input').value.trim() || "Lots of hugs & smiles! 💕";

    // Populate Ticket Details
    document.getElementById('ticket-date').textContent = formattedDate;
    document.getElementById('ticket-time').textContent = timeVal;
    document.getElementById('ticket-cuisine').textContent = selectedCuisine;
    document.getElementById('ticket-activity').textContent = selectedActivity;
    document.getElementById('ticket-notes').textContent = notesVal;

    // Show Ticket Modal
    ticketModal.classList.add('active');
  });

  // Close Ticket Modal
  btnCloseTicket.addEventListener('click', () => {
    ticketModal.classList.remove('active');
  });

  /* --------------------------------------------------------------------------
     6. SHARE / COPY TO CLIPBOARD
     -------------------------------------------------------------------------- */
  btnShareTicket.addEventListener('click', () => {
    const date = document.getElementById('ticket-date').textContent;
    const time = document.getElementById('ticket-time').textContent;
    const spot = document.getElementById('ticket-cuisine').textContent;
    const vibe = document.getElementById('ticket-activity').textContent;
    const note = document.getElementById('ticket-notes').textContent;

    const message = 
`🌸 OFFICIAL DATE TICKET 🌸
---------------------------
📅 Date: ${date}
⏰ Time: ${time}
🍽️ Spot: ${spot}
✨ Vibe: ${vibe}
💌 Note: ${note}

Can't wait for our date! 💕🐶`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(message).then(() => {
        const originalText = btnShareTicket.innerHTML;
        btnShareTicket.innerHTML = `<span>Copied to Clipboard! 📋✨</span>`;
        btnShareTicket.style.background = '#1EBE5D';
        setTimeout(() => {
          btnShareTicket.innerHTML = originalText;
          btnShareTicket.style.background = '#25D366';
        }, 2500);
      }).catch(err => {
        fallbackCopy(message);
      });
    } else {
      fallbackCopy(message);
    }
  });

  function fallbackCopy(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      alert('Date Ticket copied to clipboard! 📋');
    } catch (err) {
      alert(text);
    }
    document.body.removeChild(textArea);
  }
});
