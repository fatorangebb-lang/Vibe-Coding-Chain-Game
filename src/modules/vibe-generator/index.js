import { VibeModule } from '../module-interface.js';

export default class VibeGenerator extends VibeModule {
  constructor() {
    super({
      id: 'vibe-generator',
      title: 'Vibe Generator',
      description: 'Customize your procedural background ambient soundscape, synthesized in real-time by your browser\'s Web Audio engine',
      icon: 'music'
    });

    this.isPlaying = false;
    
    // Audio Context and Nodes
    this.audioCtx = null;
    
    // Synth nodes
    this.chordsNode = null;
    this.rainNode = null;
    this.campfireNode = null;
    this.droneNode = null;
    
    // Volume Control Gain Nodes
    this.gains = {
      master: null,
      chords: null,
      rain: null,
      campfire: null,
      drone: null
    };

    // Chord progression index
    this.chordIndex = 0;
    this.chordInterval = null;
    
    // Jazz Chords in frequencies (Rhodes-like voicings)
    this.chords = [
      // Cmaj9: C3 (130.81), G3 (196.00), B3 (246.94), D4 (293.66), E4 (329.63)
      [130.81, 196.00, 246.94, 293.66, 329.63],
      // Am9: A2 (110.00), E3 (164.81), G3 (196.00), B3 (246.94), C4 (261.63)
      [110.00, 164.81, 196.00, 246.94, 261.63],
      // Fmaj9: F2 (87.31), C3 (130.81), E3 (164.81), A3 (220.00), G4 (392.00)
      [87.31, 130.81, 164.81, 220.00, 392.00],
      // G6/9: G2 (98.00), D3 (146.83), E3 (164.81), A3 (220.00), B3 (246.94)
      [98.00, 146.83, 164.81, 220.00, 246.94]
    ];
  }

  init(container, context) {
    this.globalContext = context;
    
    // Create UI Structure
    container.innerHTML = `
      <div class="vibe-wrapper fadeIn">
        
        <!-- Left: Interactive Canvas Playing Pad -->
        <div class="music-canvas-area glass-panel">
          <div class="music-grid-description">
            <h3 class="mixer-title"><i data-lucide="sparkles"></i> Interactive Audio Pad</h3>
            <p class="subtitle" style="margin-top: 4px;">Click or drag within the pad to play crystal bell chimes and trigger stardust ripples</p>
          </div>
          <div class="interactive-pad" id="synth-pad">
            <div class="interactive-pad-instruction">
              <i data-lucide="mouse-pointer-click" style="width: 32px; height: 32px; color: var(--primary); margin-bottom: 8px; animation: bounce 2s infinite;"></i>
              <p>Click Pad to Play Chimes</p>
              <p style="font-size: 0.75rem; color: var(--color-text-muted); margin-top: 4px;">(Requires Master Player active below)</p>
            </div>
          </div>
        </div>

        <!-- Right: Audio Mixer Controls -->
        <div class="mixer-panel glass-panel">
          <div class="mixer-header">
            <h3 class="mixer-title"><i data-lucide="sliders"></i> Vibe Console</h3>
            <span class="status-indicator" id="mixer-status" style="background: var(--color-text-muted); box-shadow: none;"></span>
          </div>

          <!-- Master Control Card -->
          <div class="master-card glass-panel" style="background: rgba(255,255,255,0.02)">
            <button class="play-button-large" id="master-play-btn">
              <i data-lucide="play" id="play-icon"></i>
            </button>
            <div>
              <h4 id="master-status-text" style="font-weight: 600; margin-bottom: 2px;">Station Standby</h4>
              <p class="subtitle">Click to boot lofi audio engine</p>
            </div>
          </div>

          <!-- Individual Track Sliders -->
          <div class="tracks-container">
            <!-- Track 1: Lofi Jazz Chords -->
            <div class="track-row">
              <div class="track-info">
                <span class="track-name"><i data-lucide="music-4"></i> Lofi Jazz Rhodes</span>
                <span class="track-value" id="val-chords">50%</span>
              </div>
              <div class="slider-wrapper">
                <input type="range" class="vibe-slider" id="slide-chords" min="0" max="100" value="50">
              </div>
            </div>

            <!-- Track 2: Cozy Rain Noise -->
            <div class="track-row">
              <div class="track-info">
                <span class="track-name"><i data-lucide="cloud-rain"></i> Cozy Ambient Rain</span>
                <span class="track-value" id="val-rain">40%</span>
              </div>
              <div class="slider-wrapper">
                <input type="range" class="vibe-slider" id="slide-rain" min="0" max="100" value="40">
              </div>
            </div>

            <!-- Track 3: Campfire Crackling -->
            <div class="track-row">
              <div class="track-info">
                <span class="track-name"><i data-lucide="flame"></i> Campfire Crackles</span>
                <span class="track-value" id="val-campfire">30%</span>
              </div>
              <div class="slider-wrapper">
                <input type="range" class="vibe-slider" id="slide-campfire" min="0" max="100" value="30">
              </div>
            </div>

            <!-- Track 4: Space Deep Drone -->
            <div class="track-row">
              <div class="track-info">
                <span class="track-name"><i data-lucide="globe"></i> Deep Space Drone</span>
                <span class="track-value" id="val-drone">20%</span>
              </div>
              <div class="slider-wrapper">
                <input type="range" class="vibe-slider" id="slide-drone" min="0" max="100" value="20">
              </div>
            </div>
          </div>

        </div>

      </div>
    `;

    // Render icons
    if (window.lucide) {
      window.lucide.createIcons();
    }

    // Setup event listeners
    this.setupEventListeners();
  }

  setupEventListeners() {
    const playBtn = document.getElementById('master-play-btn');
    const playIcon = document.getElementById('play-icon');
    const statusText = document.getElementById('master-status-text');
    const statusIndicator = document.getElementById('mixer-status');
    
    // Sliders
    const slideChords = document.getElementById('slide-chords');
    const slideRain = document.getElementById('slide-rain');
    const slideCampfire = document.getElementById('slide-campfire');
    const slideDrone = document.getElementById('slide-drone');
    
    // Active Pad
    const synthPad = document.getElementById('synth-pad');

    // Master play button toggle
    playBtn.addEventListener('click', () => {
      this.togglePlayState(playBtn, playIcon, statusText, statusIndicator);
    });

    // Volume Sliders listener
    const handleSliderChange = (slider, key, labelId) => {
      const val = slider.value;
      document.getElementById(labelId).innerText = `${val}%`;
      if (this.gains[key]) {
        // Logarithmic scale volume mapping
        const volume = Math.pow(val / 100, 2);
        this.gains[key].gain.setValueAtTime(volume * (key === 'chords' ? 0.35 : 0.65), this.audioCtx.currentTime);
      }
    };

    slideChords.addEventListener('input', () => handleSliderChange(slideChords, 'chords', 'val-chords'));
    slideRain.addEventListener('input', () => handleSliderChange(slideRain, 'rain', 'val-rain'));
    slideCampfire.addEventListener('input', () => handleSliderChange(slideCampfire, 'campfire', 'val-campfire'));
    slideDrone.addEventListener('input', () => handleSliderChange(slideDrone, 'drone', 'val-drone'));

    // Click interactive pad to trigger melodic bell note
    synthPad.addEventListener('mousedown', (e) => {
      if (!this.isPlaying) return;
      
      const rect = synthPad.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      
      this.playPadNote(x, y, synthPad, e.clientX - rect.left, e.clientY - rect.top);
    });
  }

  togglePlayState(btn, icon, label, indicator) {
    if (!this.isPlaying) {
      // Start Playing
      this.isPlaying = true;
      btn.classList.add('playing');
      btn.innerHTML = `<i data-lucide="pause"></i>`;
      label.innerText = 'Now Playing';
      label.parentElement.querySelector('p').innerText = 'Procedural audio synthesis active';
      indicator.style.background = 'var(--success)';
      indicator.style.boxShadow = '0 0 10px var(--success-glow)';
      
      // Initialize Audio Engines
      this.initAudioEngine();
      
      // Schedule periodic chords
      this.playNextChord();
      this.chordInterval = setInterval(() => this.playNextChord(), 6000);
    } else {
      // Pause
      this.isPlaying = false;
      btn.classList.remove('playing');
      btn.innerHTML = `<i data-lucide="play"></i>`;
      label.innerText = 'Station Standby';
      label.parentElement.querySelector('p').innerText = 'Click to boot lofi audio engine';
      indicator.style.background = 'var(--color-text-muted)';
      indicator.style.boxShadow = 'none';
      
      // Stop engines
      this.stopAudioEngine();
      clearInterval(this.chordInterval);
    }
    
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  // ==========================================================================
  // Web Audio Core Synthesizers
  // ==========================================================================

  initAudioEngine() {
    // Create AudioContext
    this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    
    // Create master gain
    this.gains.master = this.audioCtx.createGain();
    this.gains.master.gain.setValueAtTime(0.8, this.audioCtx.currentTime);
    this.gains.master.connect(this.audioCtx.destination);

    // 1. Initialize Chords Mixer Channel
    this.gains.chords = this.audioCtx.createGain();
    const chordsVal = document.getElementById('slide-chords').value;
    this.gains.chords.gain.setValueAtTime(Math.pow(chordsVal / 100, 2) * 0.35, this.audioCtx.currentTime);
    this.gains.chords.connect(this.gains.master);

    // 2. Initialize Rain Channel
    this.gains.rain = this.audioCtx.createGain();
    const rainVal = document.getElementById('slide-rain').value;
    this.gains.rain.gain.setValueAtTime(Math.pow(rainVal / 100, 2) * 0.5, this.audioCtx.currentTime);
    this.gains.rain.connect(this.gains.master);
    this.startRainSynth();

    // 3. Initialize Campfire Channel
    this.gains.campfire = this.audioCtx.createGain();
    const campVal = document.getElementById('slide-campfire').value;
    this.gains.campfire.gain.setValueAtTime(Math.pow(campVal / 100, 2) * 0.6, this.audioCtx.currentTime);
    this.gains.campfire.connect(this.gains.master);
    this.startCampfireSynth();

    // 4. Initialize Deep Space Drone Channel
    this.gains.drone = this.audioCtx.createGain();
    const droneVal = document.getElementById('slide-drone').value;
    this.gains.drone.gain.setValueAtTime(Math.pow(droneVal / 100, 2) * 0.4, this.audioCtx.currentTime);
    this.gains.drone.connect(this.gains.master);
    this.startSpaceDroneSynth();
  }

  stopAudioEngine() {
    if (this.audioCtx) {
      if (this.rainNode) this.rainNode.stop();
      if (this.droneNode) this.droneNode.stop();
      if (this.campfireInterval) clearInterval(this.campfireInterval);
      
      this.audioCtx.close();
      this.audioCtx = null;
    }
  }

  // --- Rain Synthesizer (White Noise Buffer + Lowpass/Bandpass modulation) ---
  startRainSynth() {
    const bufferSize = 2 * this.audioCtx.sampleRate;
    const noiseBuffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    
    // Fill buffer with random white noise
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.audioCtx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    // Filter rain to sound smooth & deep (Warm Rain)
    const filter = this.audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(800, this.audioCtx.currentTime);
    filter.Q.setValueAtTime(0.8, this.audioCtx.currentTime);

    // Modulation LFO to simulate rain gushes / wind dynamics
    const lfo = this.audioCtx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.08, this.audioCtx.currentTime); // very slow wave

    const lfoGain = this.audioCtx.createGain();
    lfoGain.gain.setValueAtTime(150, this.audioCtx.currentTime); // filter drift amount

    // Connect LFO to filter frequency
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    whiteNoise.connect(filter);
    filter.connect(this.gains.rain);

    lfo.start();
    whiteNoise.start();
    this.rainNode = whiteNoise;
  }

  // --- Campfire Crackling Synthesizer (Sporadic high frequency clicks) ---
  startCampfireSynth() {
    this.campfireInterval = setInterval(() => {
      if (!this.isPlaying || !this.audioCtx) return;
      
      // Crackle click
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      
      osc.type = 'triangle';
      // extremely high pitch click
      osc.frequency.setValueAtTime(1800 + Math.random() * 4000, this.audioCtx.currentTime);
      
      gain.gain.setValueAtTime(0, this.audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.05 + Math.random() * 0.15, this.audioCtx.currentTime + 0.001);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.audioCtx.currentTime + 0.015);
      
      osc.connect(gain);
      gain.connect(this.gains.campfire);
      
      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.02);
    }, 75); // fast rate of ticks
  }

  // --- Deep Space Drone Synthesizer (Warm, grounding 55Hz detuned sine oscillators) ---
  startSpaceDroneSynth() {
    const osc1 = this.audioCtx.createOscillator();
    const osc2 = this.audioCtx.createOscillator();
    
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(55.00, this.audioCtx.currentTime); // A1 bass node
    
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(55.30, this.audioCtx.currentTime); // detuned oscillator for chorus effect

    const filter = this.audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(120, this.audioCtx.currentTime);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(this.gains.drone);

    osc1.start();
    osc2.start();
    
    this.droneNode = osc1; // reference to stop later
  }

  // --- Periodic Lofi Jazz Chords Player ---
  playNextChord() {
    if (!this.isPlaying || !this.audioCtx) return;

    const activeChord = this.chords[this.chordIndex];
    const now = this.audioCtx.currentTime;
    
    // Create warm delay/reverb node via convolution emulation or feedback loop
    const filter = this.audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    // tape cassette effect: low cut filter
    filter.frequency.setValueAtTime(550, now);
    filter.Q.setValueAtTime(1, now);
    filter.connect(this.gains.chords);

    // Slowly open filter up for dreamy swelling feel
    filter.frequency.linearRampToValueAtTime(850, now + 2.5);
    filter.frequency.exponentialRampToValueAtTime(500, now + 5.5);

    // Play all notes in chord Voicing simultaneously
    activeChord.forEach((freq, i) => {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      
      // Warm Rhodes mix: 70% triangle, 30% sine
      osc.type = i % 2 === 0 ? 'triangle' : 'sine';
      
      // subtle detune for cassettes wobble
      const detune = (Math.random() * 2 - 1) * 3;
      osc.frequency.setValueAtTime(freq + detune, now);

      // Play soft arpeggio sweep by delaying notes slightly
      const stagger = i * 0.06;
      
      gain.gain.setValueAtTime(0, now + stagger);
      // Dreamy slow attack
      gain.gain.linearRampToValueAtTime(0.06, now + stagger + 0.8);
      // Warm sustain decay
      gain.gain.exponentialRampToValueAtTime(0.0001, now + stagger + 5.8);

      osc.connect(gain);
      gain.connect(filter);
      
      osc.start(now + stagger);
      osc.stop(now + stagger + 6.0);
    });

    // Send vibe pulse to global canvas visualizer
    if (this.globalContext && this.globalContext.triggerPulse) {
      this.globalContext.triggerPulse({
        type: 'chord',
        color: 'var(--primary)',
        strength: 1.5
      });
    }

    // Step next chord
    this.chordIndex = (this.chordIndex + 1) % this.chords.length;
  }

  // ==========================================================================
  // Custom Visual Bell trigger (Active Interactive Pad click)
  // ==========================================================================

  playPadNote(x, y, pad, px, py) {
    if (!this.audioCtx) return;

    const now = this.audioCtx.currentTime;
    
    // Create gorgeous ripples inside the pad
    const pulse = document.createElement('div');
    pulse.className = 'node-pulse';
    pulse.style.left = `${px - 5}px`;
    pulse.style.top = `${py - 5}px`;
    
    // Cycle colors based on click coordinates
    const hue = Math.floor(x * 360);
    pulse.style.background = `hsla(${hue}, 85%, 65%, 1)`;
    pulse.style.boxShadow = `0 0 15px 5px hsla(${hue}, 85%, 65%, 0.4)`;
    
    pad.appendChild(pulse);
    setTimeout(() => pulse.remove(), 1500);

    // Map X coordinate to Pentatonic high scale frequency (Wind-chime/Bell effect)
    // Pentatonic scale makes it impossible to play bad notes: C5, D5, E5, G5, A5, C6
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51];
    const scaleIndex = Math.floor(x * pentatonic.length);
    const freq = pentatonic[scaleIndex];

    // Map Y coordinate to tone brightness (Filter cutoff resonance)
    const brightness = 2000 - (y * 1600); // lower click = darker, higher click = brighter

    // Create high-resonance crystal bell sound
    const osc = this.audioCtx.createOscillator();
    const oscHarmonic = this.audioCtx.createOscillator(); // second harmonic for crystal bell tone
    const gain = this.audioCtx.createGain();
    const filter = this.audioCtx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    
    oscHarmonic.type = 'sine';
    oscHarmonic.frequency.setValueAtTime(freq * 2.002, now); // slightly detuned harmonic

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(brightness, now);
    filter.Q.setValueAtTime(2.5, now); // narrow peak for resonant bells

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.005); // sharp attack
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8); // long delay ring

    // Connect nodes
    osc.connect(filter);
    oscHarmonic.connect(filter);
    filter.connect(gain);
    gain.connect(this.gains.master);

    osc.start(now);
    oscHarmonic.start(now);
    osc.stop(now + 2.0);
    oscHarmonic.stop(now + 2.0);

    // Send impulse ripple to particle background
    if (this.globalContext && this.globalContext.triggerPulse) {
      this.globalContext.triggerPulse({
        type: 'bell',
        color: `hsla(${hue}, 85%, 65%, 1)`,
        strength: 2.0,
        x: x * window.innerWidth,
        y: (1 - y) * window.innerHeight // flip Y to align with screen
      });
    }
  }

  destroy() {
    this.stopAudioEngine();
    if (this.chordInterval) {
      clearInterval(this.chordInterval);
    }
  }
}
