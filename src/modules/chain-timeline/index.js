import { VibeModule } from '../module-interface.js';

export default class ChainTimeline extends VibeModule {
  constructor() {
    super({
      id: 'chain-timeline',
      title: 'Chain Timeline',
      description: 'Witness the evolution of Vibe Station and the collective creativity of all Vibe Coders',
      icon: 'milestone'
    });
  }

  async init(container, context) {
    container.innerHTML = `
      <div class="timeline-wrapper fadeIn">
        
        <!-- Header Info Card -->
        <div class="timeline-header-card glass-panel">
          <h2>🌌 Chronicles of Vibe Station</h2>
          <p class="subtitle" style="margin-top: 6px; font-size: 0.9rem;">
            Each step unlocks a new client-side feature and expands our visual landscape. Every coder leaves their permanent mark here.
          </p>
        </div>

        <!-- Central Timeline Spine -->
        <div class="timeline-spine"></div>

        <!-- Nodes Container -->
        <div class="timeline-container" id="timeline-nodes-list">
          <div style="text-align: center; color: var(--color-text-muted); padding: 40px 0;">
            <i class="animate-spin" data-lucide="loader-2" style="width: 32px; height: 32px; margin-bottom: 8px;"></i>
            <p>Loading chain timeline...</p>
          </div>
        </div>

      </div>
    `;

    if (window.lucide) {
      window.lucide.createIcons();
    }

    // Fetch and render timeline records
    await this.loadTimelineData();
  }

  async loadTimelineData() {
    const listContainer = document.getElementById('timeline-nodes-list');
    if (!listContainer) return;

    try {
      // Fetch contributors.json
      const response = await fetch('/src/data/contributors.json');
      if (!response.ok) {
        throw new Error('Failed to fetch contributor registry');
      }

      const contributors = await response.json();
      
      // Update global sidebar badge count
      const badge = document.getElementById('contributor-count');
      if (badge) {
        badge.innerText = contributors.length;
      }

      if (contributors.length === 0) {
        listContainer.innerHTML = `
          <div style="text-align: center; color: var(--color-text-muted); padding: 40px 0;">
            <p>No contributors yet. Fork and claim the next step!</p>
          </div>
        `;
        return;
      }

      // Generate HTML for each item
      let html = '';
      contributors.forEach((contributor, index) => {
        // Extract GitHub username from URL to get avatar URL via GitHub's open avatar endpoint
        let gitUser = 'github';
        try {
          const urlParts = contributor.githubUrl.replace(/\/$/, '').split('/');
          gitUser = urlParts[urlParts.length - 1] || 'github';
        } catch (e) {
          // fallback
        }
        
        const avatarUrl = gitUser.toLowerCase() === 'github' 
          ? 'https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png'
          : `https://github.com/${gitUser}.png`;

        html += `
          <div class="timeline-item">
            <div class="timeline-marker"></div>
            <div class="timeline-content-wrapper">
              
              <!-- Contributor Card -->
              <div class="contributor-card glass-panel">
                
                <div class="card-header">
                  <div class="contributor-profile">
                    <img class="contributor-avatar" src="${avatarUrl}" alt="${contributor.name}" onerror="this.src='https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png'">
                    <div>
                      <div class="contributor-name">${contributor.name}</div>
                      <div class="contributor-date">${contributor.timestamp}</div>
                    </div>
                  </div>
                  <span class="step-badge">Step # ${contributor.id}</span>
                </div>

                <div class="feature-title">
                  <i data-lucide="layers" style="width: 18px; height: 18px; color: var(--secondary)"></i>
                  <span>${contributor.featureName}</span>
                </div>

                <p class="feature-desc">${contributor.description}</p>
                
                <a href="${contributor.githubUrl}" target="_blank" class="git-link">
                  <i data-lucide="github" style="width: 14px; height: 14px;"></i>
                  <span>@${gitUser}</span>
                </a>

                ${contributor.vibeMessage ? `
                  <div class="vibe-quote">
                    “ ${contributor.vibeMessage} ”
                  </div>
                ` : ''}

              </div>

            </div>
          </div>
        `;
      });

      listContainer.innerHTML = html;

      if (window.lucide) {
        window.lucide.createIcons();
      }

    } catch (error) {
      console.error(error);
      listContainer.innerHTML = `
        <div style="text-align: center; color: var(--accent); padding: 40px 0;">
          <i data-lucide="alert-triangle" style="width: 32px; height: 32px; margin-bottom: 8px;"></i>
          <p>Failed to load registry. Please verify the format of src/data/contributors.json.</p>
        </div>
      `;
      if (window.lucide) {
        window.lucide.createIcons();
      }
    }
  }

  destroy() {
    // No active timer in timeline
  }
}
