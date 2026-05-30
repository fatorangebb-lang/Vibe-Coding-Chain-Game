# 🌌 Vibe Station | Collaborative Open-Source Chain Game

> **"Weave code and vibes to build the ultimate collaborative digital oasis. Welcome to Vibe Station!"**

Vibe Station is a collaborative **open-source vibe coding chain game** initiated on GitHub. Our goal is to create a high-fidelity, interactive, and music-driven web playground. Anyone can fork this repository to unlock a brand-new feature widget, refine the aesthetic, or customize the global styling.

This is a zero-friction, client-side, community-driven coding chain. Are you ready to claim the next step in the sequence?

---

## 🌍 Internationalization (i18n) & Localized READMEs

To ensure creators from all over the world can collaborate, **the primary language of this project is English**. 

However, we deeply encourage and welcome localized versions of this guide! If you want to contribute translations:
* You are extremely welcome to add files like `README.zh-TW.md`, `README.ja.md`, or `README.es.md` to the root directory.
* Simply link them at the top of your PR and join the global chain!

---

## 🔮 Game Rules & Playbook

To keep the project clean, secure, and running seamlessly out-of-the-box for everyone, please follow these rules:

1. **Exactly One Feature per PR (Module)**
   - Each contributor can add exactly **one** new module folder inside `src/modules/` (e.g., a sketchpad, a countdown timer, a weather card, an AI prompt helper, etc.).
2. **Freedom of Interface Customization**
   - You are highly encouraged to customize the UI layouts, color systems, glassmorphism intensities, or canvas particle physics to let Vibe Station evolve visually as the chain grows!
3. **🚫 Platform Restrictions (Strictly Client-side)**
   - **No proprietary API keys or cloud-locked credentials** (e.g., paid APIs, Supabase/Firebase backend configurations that require secret environment keys).
   - Everything must run 100% locally on standard client browsers. Any cloned copy must boot instantly with `npm run dev` without registering for external cloud platforms.
4. **📝 Register on the Chronicles Timeline**
   - Every Pull Request must append a new contributor record in `src/data/contributors.json`. The web app will automatically render your GitHub avatar and your dedicated vibe message on the Chronicles Timeline!

---

## 🚀 Quick Start (Local Setup)

The project is built on **Vite** and **Vanilla JS (HTML/CSS/JS)**. No complex framework state hooks or lock-ins are required.

1. **Fork & Clone the Repository**:
   ```bash
   git clone https://github.com/your-username/vibe-code-chain.git
   cd vibe-code-chain
   ```
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Launch the Local Dev Server**:
   ```bash
   npm run dev
   ```
   *Your local app will start running instantly at `http://localhost:3000/`.*

---

## 🛠️ How to Add Your Code to the Chain

### Step 1: Create Your Module Folder
Add a new directory inside `src/modules/` named after your tool, e.g., `my-awesome-tool/`:
```
src/modules/my-awesome-tool/
├── index.js     <-- Your main module script
└── index.css    <-- Your module styles (optional)
```

### Step 2: Extend the `VibeModule` Class
Open your `index.js` and structure your code using our simplified **lifecycle hooks**:

```javascript
import { VibeModule } from '../module-interface.js';

export default class MyAwesomeTool extends VibeModule {
  constructor() {
    super({
      id: 'my-awesome-tool', // Unique ID
      title: 'My Awesome Tool', // Display name in the sidebar navigation
      description: 'A beautiful interactive widget description', // Header subtitle
      icon: 'sparkles'       // Lucide Icon name (Find icons at https://lucide.dev/icons)
    });
  }

  /**
   * Enter Tab Lifecycle: Renders your HTML inside the container and binds event listeners.
   */
  init(container, context) {
    // Optionally load your custom CSS stylesheet
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/src/modules/my-awesome-tool/index.css';
    document.head.appendChild(link);

    // 1. Render your UI
    container.innerHTML = `
      <div class="my-tool-container glass-panel fadeIn">
        <h3>✨ Welcome to My Space</h3>
        <button id="click-me" class="glass-button">Click Me</button>
      </div>
    `;

    // 2. Attach Event Listeners
    const btn = document.getElementById('click-me');
    btn.addEventListener('click', () => {
      // You can trigger shockwave particle bursts on the main Canvas background!
      context.triggerPulse({
        type: 'bell',
        color: '#ec4899', // Ripple pulse color
        x: window.innerWidth / 2,
        y: window.innerHeight / 2
      });
      alert('Vibe shockwave triggered!');
    });
  }

  /**
   * Leave Tab Lifecycle: Clean up intervals, timeouts, or global listeners to avoid memory leaks.
   */
  destroy() {
    console.log('Cleaned up resources of MyAwesomeTool successfully.');
  }
}
```

### Step 3: Register Your Module in the App Core
Open `src/main.js` and register your new module in the list:
```javascript
import MyAwesomeTool from './modules/my-awesome-tool/index.js'; // 1. Import your class

class VibeStationApp {
  constructor() {
    this.modules = {
      'vibe-generator': new VibeGenerator(),
      'chain-timeline': new ChainTimeline(),
      'my-awesome-tool': new MyAwesomeTool() // 2. Register your instance
    };
    ...
  }
}
```
Then open `index.html` and add your button to the `<nav class="nav-menu">` in the sidebar:
```html
<button class="nav-item" data-target="my-awesome-tool">
  <i data-lucide="sparkles"></i>
  <span>My Awesome Tool</span>
</button>
```

### Step 4: Register on the Chronological Timeline
Open `src/data/contributors.json` and append your record at the end of the array (your avatar is dynamically loaded using your `githubUrl` username):
```json
  {
    "id": 2,
    "name": "Your Nickname",
    "githubUrl": "https://github.com/your-github-username",
    "featureName": "My Awesome Tool",
    "description": "Describe in a few sentences what feature you built, or any UI styling updates you contributed!",
    "timestamp": "2026-05-31",
    "vibeMessage": "Write an inspiring quote or vibe message to the next coder in the chain! ✨"
  }
```

---

## ⚠️ Handling Concurrent Steps & Merge Conflicts

Since this is a chronological chain game, **multiple developers might be coding their features at the same time** based on the same parent step (e.g., two developers working on Step #3 simultaneously). 

If another developer's PR gets merged before yours, your PR will show a **Merge Conflict** because your local ID in `contributors.json` or entries in `src/main.js` clash. 

Don't worry! Here is how you can resolve it in 3 simple steps:

1. **Sync Your Fork**:
   Go to your fork's GitHub repository page and click **"Sync Fork"** -> **"Update Branch"** (or run `git pull origin main --rebase` locally in your terminal).
2. **Shift Your Step ID & Resolve Conflicts**:
   - Open `src/data/contributors.json`. You will see the new contributor's entry has taken your original ID.
   - Simply change your entry's `"id"` to the next available chronological integer (e.g. shift from `3` to `4`).
   - If there are conflicts in `src/main.js` or `index.html`, ensure both your module and the newly merged module are registered in the list so both features coexist beautifully!
3. **Commit & Push**:
   Add the resolved files, commit, and push back to your fork. Your PR on the main repository will automatically update and be ready for review!

---

## 🎨 Premium Styling Presets


You can directly reuse our pre-configured global **Dark Glassmorphic utility classes** to instantly match the high-end retro-sci-fi aesthetic:

* **Frosted Glass Panel**: `.glass-panel`
* **Glowing Glass Button**: `.glass-button`
* **Smooth Page Fade-In**: `.fadeIn`
* **Breathing Neon Glow**: `.animate-pulse-glow`

---

## 📬 Submit Your PR!
Once everything runs flawlessly on your local machine, push your branch and open a Pull Request back to the master repository. Once merged, your name, feature, and vibe statement will be carved permanently onto the chronicles of **Vibe Station**!

Let's elevate the vibe. Happy Vibe Coding! 🌊🎹🚀
