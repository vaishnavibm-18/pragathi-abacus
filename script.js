// ===== Interactive Abacus Logic =====
const PLACES = ['100,000','10,000','1,000','100','10','1'];
const NUM_RODS = PLACES.length;
const rodsEl = document.getElementById('rods');
const readoutEl = document.getElementById('readout');

// state[i] = { heaven: bool, earth: 0-4 }
const state = Array.from({length: NUM_RODS}, () => ({ heaven:false, earth:0 }));

// geometry (px) inside the track
const TRACK_H = 260, BAR_TOP = 80;
const HEAVEN_REST_TOP = 4;
const HEAVEN_ACTIVE_TOP = BAR_TOP - 27;
const EARTH_REST_BOTTOM_TOP = 232;
const EARTH_GAP = 30;

function buildRod(index){
  const col = document.createElement('div');
  col.className = 'rod-col';

  const track = document.createElement('div');
  track.className = 'rod-track';

  const bar = document.createElement('div');
  bar.className = 'bar-line';
  track.appendChild(bar);

  const heaven = document.createElement('div');
  heaven.className = 'bead heaven-bead';
  heaven.addEventListener('click', () => {
    state[index].heaven = !state[index].heaven;
    render();
  });
  track.appendChild(heaven);

  const earthBeads = [];
  for(let s=1; s<=4; s++){
    const eb = document.createElement('div');
    eb.className = 'bead earth-bead';
    eb.addEventListener('click', () => {
      const cur = state[index].earth;
      state[index].earth = (cur >= s) ? s-1 : s;
      render();
    });
    track.appendChild(eb);
    earthBeads.push(eb);
  }

  col.appendChild(track);

  const label = document.createElement('div');
  label.className = 'place-label';
  label.textContent = PLACES[index];
  col.appendChild(label);

  rodsEl.appendChild(col);
  return { heaven, earthBeads };
}

const rodEls = Array.from({length: NUM_RODS}, (_, i) => buildRod(i));

function render(){
  let total = 0;
  for(let i=0;i<NUM_RODS;i++){
    const s = state[i];
    const placeValue = Math.pow(10, NUM_RODS-1-i);
    total += (s.heaven ? 5:0) * placeValue + s.earth * placeValue;

    rodEls[i].heaven.style.top = (s.heaven ? HEAVEN_ACTIVE_TOP : HEAVEN_REST_TOP) + 'px';

    const activeCount = s.earth;
    const BAR_BOTTOM = BAR_TOP + 22;
    for(let slot=1; slot<=4; slot++){
      const bead = rodEls[i].earthBeads[slot-1];
      let top;
      if(slot <= activeCount){
        top = BAR_BOTTOM + (slot-1)*EARTH_GAP;
      } else {
        const inactiveIndexFromBottom = 4 - slot;
        top = EARTH_REST_BOTTOM_TOP - inactiveIndexFromBottom*EARTH_GAP;
      }
      bead.style.top = top + 'px';
    }
  }
  readoutEl.textContent = String(total).padStart(NUM_RODS,'0');
}

document.getElementById('resetBtn').addEventListener('click', () => {
  state.forEach(s => { s.heaven=false; s.earth=0; });
  render();
});

document.getElementById('jumpBtn').addEventListener('click', () => {
  let n = parseInt(document.getElementById('jumpInput').value, 10);
  if(isNaN(n) || n<0) n=0;
  if(n > 999999) n = 999999;
  const digits = String(n).padStart(NUM_RODS,'0').split('').map(Number);
  digits.forEach((d, i) => {
    state[i].heaven = d >= 5;
    state[i].earth = d % 5;
  });
  render();
});

render();

// ===== Registration form -> Google Sheet =====
// ⚠️ REPLACE this with YOUR Apps Script Web App URL from Step 3 (ends in /exec)
const REGISTRATION_ENDPOINT = "https://script.google.com/macros/s/AKfycbx84yU_LRY1mPWfIVSmH5YfW4Xrn-mN2kDmOrZxFNMrwcOBIERI1k_9vFc0h7YBjQKh/exec";

const registerForm = document.getElementById('registerForm');
const formStatus = document.getElementById('formStatus');

if (registerForm) {
  registerForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const formData = new FormData(registerForm);

    fetch(REGISTRATION_ENDPOINT, {
      method: 'POST',
      body: formData,
      mode: 'no-cors' // Apps Script doesn't return CORS headers; we can't read the response, but the write still happens
    })
    .then(() => {
      formStatus.style.display = 'block';
      formStatus.style.color = '#2e7d32';
      formStatus.textContent = "✅ Registration submitted! We'll contact you soon.";
      registerForm.reset();
    })
    .catch(() => {
      formStatus.style.display = 'block';
      formStatus.style.color = '#c62828';
      formStatus.textContent = "❌ Something went wrong. Please try again or contact us directly.";
    });
  });
}