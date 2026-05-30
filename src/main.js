import VibeGenerator from './modules/vibe-generator/index.js';
import ChainTimeline from './modules/chain-timeline/index.js';

// ==========================================================================
// Vibe Station core coordinator
// ==========================================================================

class VibeStationApp {
  constructor() {
    // Registered Modules
    this.modules = {
      'vibe-generator': new VibeGenerator(),
      'chain-timeline': new ChainTimeline()
    };
    
    this.activeModuleId = null;
    this.canvasParticles = null;
  }

  init() {
    // 1. Initialize Canvas Background Particles
    this.initCanvasBackground();
    
    // 2. Initialize Navigation and Route Switching
    this.initNavigation();

    // 3. Load default module (Vibe Generator)
    this.switchModule('vibe-generator');

    // 4. Update timeline count badge in sidebar
    this.updateBadgeCount();
  }

  // --- Dynamic Tab navigation router ---
  initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
      item.addEventListener('click', () => {
        const targetId = item.getAttribute('data-target');
        if (targetId && targetId !== this.activeModuleId) {
          // Deactivate current active nav element
          document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
          // Set active state on clicked element
          item.classList.add('active');
          // Switch Workspace
          this.switchModule(targetId);
        }
      });
    });
  }

  switchModule(moduleId) {
    const workspace = document.getElementById('module-workspace');
    if (!workspace) return;

    // Call destroy on active module to clean up Web Audio and Event Listeners
    if (this.activeModuleId && this.modules[this.activeModuleId]) {
      this.modules[this.activeModuleId].destroy();
    }

    // Set new active module ID
    this.activeModuleId = moduleId;
    const activeModule = this.modules[moduleId];

    if (activeModule) {
      // Fade transition effect
      workspace.style.opacity = 0;
      
      setTimeout(() => {
        // Clear Workspace
        workspace.innerHTML = '';
        
        // Update main workspace header title & description
        document.getElementById('active-module-title').innerText = activeModule.title;
        document.getElementById('active-module-desc').innerText = activeModule.description;


        // Context block to share helper hooks (e.g. particle pulse trigger)
        const context = {
          triggerPulse: (params) => this.triggerParticlePulse(params)
        };

        // Call Module Init
        activeModule.init(workspace, context);
        
        // Restore opacity
        workspace.style.opacity = 1;
      }, 150);
    }
  }

  async updateBadgeCount() {
    try {
      const res = await fetch('/src/data/contributors.json');
      if (res.ok) {
        const list = await res.json();
        const badge = document.getElementById('contributor-count');
        if (badge) badge.innerText = list.length;
      }
    } catch (e) {
      console.warn("Could not load initial badge count", e);
    }
  }

  // ==========================================================================
  // Premium Interactive Canvas Particle System
  // ==========================================================================

  initCanvasBackground() {
    const canvas = document.getElementById('vibe-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Particle Array
    const particles = [];
    const maxParticles = 65; // Balanced performance & high aesthetics
    
    // Mouse Interaction States
    const mouse = {
      x: null,
      y: null,
      radius: 130
    };

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    // Particle class
    class Particle {
      constructor() {
        this.reset();
        // start particles spread out
        this.x = Math.random() * width;
        this.y = Math.random() * height;
      }

      reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 2.5 + 0.8;
        this.speedX = (Math.random() * 0.3 - 0.15);
        this.speedY = (Math.random() * 0.3 - 0.15);
        
        // Random neon color: Cyan (secondary) or Violet (primary)
        this.baseColor = Math.random() > 0.55 ? '6, 182, 212' : '168, 85, 247'; 
        this.opacity = Math.random() * 0.5 + 0.2;
        this.glow = Math.random() > 0.8; // some extra shiny particles
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;

        // Wrap around boundaries
        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;

        // Mouse attraction/repel physics
        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < mouse.radius) {
            const force = (mouse.radius - distance) / mouse.radius;
            // Smoothly drift away from mouse cursor
            this.x -= dx / distance * force * 1.5;
            this.y -= dy / distance * force * 1.5;
          }
        }
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        
        if (this.glow) {
          ctx.shadowBlur = 10;
          ctx.shadowColor = `rgba(${this.baseColor}, 0.8)`;
        } else {
          ctx.shadowBlur = 0;
        }

        ctx.fillStyle = `rgba(${this.baseColor}, ${this.opacity})`;
        ctx.fill();
        ctx.shadowBlur = 0; // Reset shadow for efficiency
      }
    }

    // Populate particles
    for (let i = 0; i < maxParticles; i++) {
      particles.push(new Particle());
    }

    this.canvasParticles = particles; // save ref to manipulate via pulses

    // Render Animation Loop
    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      // Connect particles with faint glowing lines if close enough
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();

        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 110) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            
            // Faint network grid lines
            const lineOpacity = (110 - distance) / 110 * 0.08;
            ctx.strokeStyle = `rgba(168, 85, 247, ${lineOpacity})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(animate);
    };

    animate();
  }

  // --- Shockwave Ripple trigger when music plays or clicks pad ---
  triggerParticlePulse(params) {
    if (!this.canvasParticles) return;

    if (params.type === 'chord') {
      // Jazz chord pulse: Make all particles accelerate and glow heavily
      this.canvasParticles.forEach(p => {
        p.speedX *= 3.5;
        p.speedY *= 3.5;
        p.opacity = 1.0;
        
        // Slowly calm particles back down to normal drift speed
        setTimeout(() => {
          p.speedX /= 3.5;
          p.speedY /= 3.5;
          p.opacity = Math.random() * 0.5 + 0.2;
        }, 1500);
      });
    } else if (params.type === 'bell') {
      // Crystal chime click: explode 15 extra temporary glowing shooting star particles from click point!
      const canvas = document.getElementById('vibe-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      
      const px = params.x;
      const py = params.y;
      const col = params.color; // color of chime click

      for (let k = 0; k < 12; k++) {
        // Create random velocity burst
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 2.5;
        
        const burstParticle = {
          x: px,
          y: py,
          size: Math.random() * 3 + 1,
          speedX: Math.cos(angle) * speed,
          speedY: Math.sin(angle) * speed,
          color: col,
          opacity: 1.0,
          decay: Math.random() * 0.03 + 0.015
        };

        // Draw and fade temporary burst particle
        const renderBurst = () => {
          burstParticle.x += burstParticle.speedX;
          burstParticle.y += burstParticle.speedY;
          burstParticle.opacity -= burstParticle.decay;
          
          if (burstParticle.opacity > 0) {
            ctx.beginPath();
            ctx.arc(burstParticle.x, burstParticle.y, burstParticle.size, 0, Math.PI * 2);
            ctx.shadowBlur = 12;
            ctx.shadowColor = burstParticle.color;
            ctx.fillStyle = burstParticle.color.replace('1)', `${burstParticle.opacity})`);
            ctx.fill();
            ctx.shadowBlur = 0;
            requestAnimationFrame(renderBurst);
          }
        };
        renderBurst();
      }
    }
  }
}

// Instantiate and launch App on DOM load
window.addEventListener('DOMContentLoaded', () => {
  const app = new VibeStationApp();
  app.init();
});
