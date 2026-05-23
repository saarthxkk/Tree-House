/* =============================================
   Tree House Builder — Puzzle Game Engine
   Pastel Watercolor Aesthetic
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {

  // ===== Loader =====
  const loader = document.getElementById('loader');
  const hideLoader = () => setTimeout(() => loader.classList.add('hidden'), 900);
  window.addEventListener('load', hideLoader);
  if (document.readyState === 'complete') hideLoader();

  // ===== State Variables =====
  let selectedTree = 'oak';
  let collectedMaterials = new Set();
  let currentLevel = 1;
  let levelStars = [0, 0, 0, 0, 0, 0]; // Index 1-5 for levels
  let hintCounter = 0; // Tracks hints shown for the current level

  // Screen Elements
  const screens = {
    title: document.getElementById('screen-title'),
    treeSelect: document.getElementById('screen-tree-select'),
    materials: document.getElementById('screen-materials'),
    blueprint: document.getElementById('screen-blueprint'),
    build: document.getElementById('screen-build'),
    ending: document.getElementById('screen-ending')
  };

  function showScreen(screenKey) {
    Object.keys(screens).forEach(key => {
      if (key === screenKey) {
        screens[key].classList.add('active');
      } else {
        screens[key].classList.remove('active');
      }
    });
  }

  // ===== Sparkle Particles (Completion Effects) =====
  function spawnSparkles(x, y) {
    const container = document.getElementById('game');
    if (!container) return;
    const colors = ['#f0b8c8', '#b8d8c8', '#c8b8e0', '#f0d8a8', '#f8e8a0'];
    
    for (let i = 0; i < 30; i++) {
      const s = document.createElement('div');
      s.classList.add('sparkle');
      const color = colors[Math.floor(Math.random() * colors.length)];
      const size = 4 + Math.random() * 6;
      const tx = (Math.random() - 0.5) * 160;
      const ty = (Math.random() - 0.5) * 160;
      
      s.style.backgroundColor = color;
      s.style.width = `${size}px`;
      s.style.height = `${size}px`;
      s.style.left = `${x}px`;
      s.style.top = `${y}px`;
      s.style.setProperty('--tx', `${tx}px`);
      s.style.setProperty('--ty', `${ty}px`);
      s.style.animation = 'sparkleAnim 1.2s cubic-bezier(.22,1,.36,1) forwards';
      
      container.appendChild(s);
      setTimeout(() => s.remove(), 1200);
    }
  }

  // Inject sparkle CSS keyframes dynamically
  const sparkleStyle = document.createElement('style');
  sparkleStyle.textContent = `
    .sparkle {
      position: absolute;
      pointer-events: none;
      border-radius: 50%;
      z-index: 999;
    }
    @keyframes sparkleAnim {
      0% { transform: scale(0) translate(0, 0); opacity: 1; }
      100% { transform: scale(1.2) translate(var(--tx), var(--ty)); opacity: 0; }
    }
  `;
  document.head.appendChild(sparkleStyle);

  // ===== Screen 1: Welcome/Title Screen =====
  const startBtn = document.getElementById('start-btn');
  if (startBtn) {
    startBtn.addEventListener('click', () => {
      showScreen('treeSelect');
    });
  }

  // ===== Screen 2: Tree Selection Screen =====
  const treeOptions = document.querySelectorAll('.tree-option');
  const confirmTreeBtn = document.getElementById('confirm-tree-btn');
  const treeGroup = document.getElementById('tree-group');

  treeOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      treeOptions.forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      selectedTree = opt.dataset.tree;
    });
  });

  if (confirmTreeBtn) {
    confirmTreeBtn.addEventListener('click', () => {
      // Apply tree canopy class
      if (treeGroup) {
        treeGroup.setAttribute('class', `build-group built tree-${selectedTree}`);
      }
      showScreen('materials');
    });
  }

  // ===== Screen 3: Material Gathering Screen =====
  const materialItems = document.querySelectorAll('.material-item');
  const progressBar = document.getElementById('materials-progress-bar');
  const materialsNextBtn = document.getElementById('materials-next-btn');

  materialItems.forEach(item => {
    item.addEventListener('click', () => {
      const type = item.dataset.item;
      if (!collectedMaterials.has(type)) {
        collectedMaterials.add(type);
        item.classList.add('collected');
        
        // Spawn sparks over item
        const rect = item.getBoundingClientRect();
        spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2);

        // Update Progress
        const percent = (collectedMaterials.size / 6) * 100;
        if (progressBar) progressBar.style.width = `${percent}%`;

        if (collectedMaterials.size === 6 && materialsNextBtn) {
          materialsNextBtn.removeAttribute('disabled');
          materialsNextBtn.classList.remove('btn-outline');
          materialsNextBtn.classList.add('btn-primary');
          materialsNextBtn.innerText = 'Review Blueprint 📜';
        }
      }
    });
  });

  if (materialsNextBtn) {
    materialsNextBtn.addEventListener('click', () => {
      if (collectedMaterials.size === 6) {
        showScreen('blueprint');
      }
    });
  }

  // ===== Screen 4: Blueprint Map Screen =====
  const startBuildBtn = document.getElementById('start-build-btn');
  if (startBuildBtn) {
    startBuildBtn.addEventListener('click', () => {
      // Hide all build structures initially to start fresh
      const resetGroups = [
        'platform-group', 'walls-group', 'roof-group',
        'details-group', 'decor-group', 'stars-group', 'lantern-glow-group', 'girl-group'
      ];
      resetGroups.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.remove('built');
      });

      // Clear night overlay
      const nightOverlay = document.getElementById('night-overlay');
      if (nightOverlay) nightOverlay.classList.remove('active');
      const sun = document.getElementById('sun-group');
      if (sun) sun.style.opacity = '1';
      const clouds = document.getElementById('clouds-group');
      if (clouds) clouds.style.opacity = '0.6';

      currentLevel = 1;
      loadLevel(currentLevel);
      showScreen('build');
    });
  }

  // ===== Screen 5: Build Level / Puzzles Setup =====
  const levelTitleBadge = document.getElementById('level-title-badge');
  const puzzleTitle = document.getElementById('puzzle-title');
  const puzzleDesc = document.getElementById('puzzle-desc');
  const workspace = document.getElementById('puzzle-workspace');

  const levels = {
    1: {
      title: "Level 1: The Platform",
      puzzleTitle: "Plank Arrangement",
      puzzleDesc: "Order the planks by size from shortest (top) to longest (bottom) to lay a solid foundation. Click a plank, then click another to swap them.",
      hints: [
        "Select a plank and then click another one to swap their positions.",
        "Look at the width of each plank: they should increase from top to bottom.",
        "The correct order is Plank I (Shortest) down to Plank V (Longest)."
      ]
    },
    2: {
      title: "Level 2: The Walls",
      puzzleTitle: "Memory Bracing",
      puzzleDesc: "Match identical woodworking joint and building pairs to stand the wall frame.",
      hints: [
        "Flip two cards to find matching pairs of building symbols.",
        "Symbols include tools, logs, lanterns, birds, and leaves.",
        "Take it slow and visualize the card grid."
      ]
    },
    3: {
      title: "Level 3: The Roof",
      puzzleTitle: "Rafter Carving Patterns",
      puzzleDesc: "Decipher the wood-carving pattern sequence below and select the shape that fills the missing rafter joint.",
      hints: [
        "Read the row: Flower, Leaf, Star... Flower, Leaf... What comes next?",
        "What shape follows the Leaf (🍃) in the sequence?",
        "Select the Star (🌟) symbol."
      ]
    },
    4: {
      title: "Level 4: Cozy Details",
      puzzleTitle: "Canopy Skylight Riddle",
      puzzleDesc: "Solve the riddle of the frame to align the ladder and round window.",
      hints: [
        "It lets the golden sun in, captures the stars, yet keeps the rain out.",
        "It is round like a clock and framed in cozy wood.",
        "The correct answer is 'A Window'."
      ]
    },
    5: {
      title: "Level 5: Hanging Decorations",
      puzzleTitle: "Completing Banner",
      puzzleDesc: "Arrange the letter tiles in the correct sequence to spell the completions banner welcoming dreamers.",
      hints: [
        "It's a warm word of hospitality that greets people when they arrive.",
        "It begins with the letter 'W' and ends with 'E'.",
        "Unscramble the letters to spell: 'WELCOME'."
      ]
    }
  };

  function loadLevel(level) {
    hintCounter = 0;
    if (levelTitleBadge) levelTitleBadge.innerText = levels[level].title;
    if (puzzleTitle) puzzleTitle.innerText = levels[level].puzzleTitle;
    if (puzzleDesc) puzzleDesc.innerText = levels[level].puzzleDesc;
    
    if (workspace) {
      workspace.innerHTML = '';
      if (level === 1) {
        initPlankSort();
      } else if (level === 2) {
        initMemoryMatch();
      } else if (level === 3) {
        initPatternMatch();
      } else if (level === 4) {
        initRiddle();
      } else if (level === 5) {
        initWordUnscramble();
      }
    }
  }

  // --- Puzzle 1: Plank Sort ---
  function initPlankSort() {
    const container = document.createElement('div');
    container.classList.add('plank-container');

    const originalPlanks = [
      { id: 1, text: "🪵 Plank I (Shortest)", width: "100px" },
      { id: 2, text: "🪵 Plank II (Short)", width: "140px" },
      { id: 3, text: "🪵 Plank III (Medium)", width: "180px" },
      { id: 4, text: "🪵 Plank IV (Long)", width: "220px" },
      { id: 5, text: "🪵 Plank V (Longest)", width: "260px" }
    ];

    let shuffled = [...originalPlanks].sort(() => Math.random() - 0.5);
    while (JSON.stringify(shuffled.map(p => p.id)) === "[1,2,3,4,5]") {
      shuffled = [...originalPlanks].sort(() => Math.random() - 0.5);
    }

    let selectedIndex = null;

    function render() {
      container.innerHTML = '';
      shuffled.forEach((plank, index) => {
        const div = document.createElement('div');
        div.classList.add('plank');
        div.innerText = plank.text;
        div.style.width = plank.width;
        
        if (selectedIndex === index) {
          div.style.borderColor = 'var(--accent)';
          div.style.backgroundColor = 'rgba(212,152,136,0.18)';
        }

        div.addEventListener('click', () => {
          if (selectedIndex === null) {
            selectedIndex = index;
            render();
          } else {
            // Swap
            const temp = shuffled[selectedIndex];
            shuffled[selectedIndex] = shuffled[index];
            shuffled[index] = temp;
            
            selectedIndex = null;
            render();
            check();
          }
        });
        container.appendChild(div);
      });
    }

    function check() {
      const ids = shuffled.map(p => p.id);
      if (JSON.stringify(ids) === "[1,2,3,4,5]") {
        const planks = container.querySelectorAll('.plank');
        planks.forEach(p => {
          p.classList.add('locked');
          p.style.backgroundColor = 'var(--accent2)';
          p.style.color = '#fff';
          p.style.borderColor = 'transparent';
        });
        setTimeout(() => triggerLevelComplete("Platform Laid!", "🎉", "You've sorted the foundation planks perfectly!"), 600);
      }
    }

    workspace.appendChild(container);
    render();
  }

  // --- Puzzle 2: Memory Match ---
  function initMemoryMatch() {
    const grid = document.createElement('div');
    grid.classList.add('memory-grid');

    const icons = ['🔨', '🪵', '🪢', '🏮', '🍃', '🐦', '🐿️', '🌟'];
    let cards = [...icons, ...icons].map((icon, idx) => ({
      id: idx,
      icon: icon,
      matched: false
    }));

    cards.sort(() => Math.random() - 0.5);
    let flipped = [];

    function render() {
      grid.innerHTML = '';
      cards.forEach((card, index) => {
        const div = document.createElement('div');
        div.classList.add('memory-cell');
        
        if (card.matched) {
          div.classList.add('matched');
          div.innerText = card.icon;
        } else if (flipped.includes(index)) {
          div.classList.add('face-up');
          div.innerText = card.icon;
        } else {
          div.classList.add('face-down');
          div.innerText = '❓';
        }

        div.addEventListener('click', () => {
          if (card.matched || flipped.includes(index) || flipped.length >= 2) return;
          
          flipped.push(index);
          render();

          if (flipped.length === 2) {
            const first = flipped[0];
            const second = flipped[1];
            
            if (cards[first].icon === cards[second].icon) {
              cards[first].matched = true;
              cards[second].matched = true;
              flipped = [];
              
              // Sparkle matching item
              const rect = div.getBoundingClientRect();
              spawnSparkles(rect.left + rect.width/2, rect.top + rect.height/2);

              setTimeout(render, 300);
              check();
            } else {
              setTimeout(() => {
                flipped = [];
                render();
              }, 700);
            }
          }
        });
        grid.appendChild(div);
      });
    }

    function check() {
      if (cards.every(c => c.matched)) {
        setTimeout(() => triggerLevelComplete("Walls Raised!", "🧱", "All joint pairs matched. The walls stand firm."), 600);
      }
    }

    workspace.appendChild(grid);
    render();
  }

  // --- Puzzle 3: Pattern Match ---
  function initPatternMatch() {
    const container = document.createElement('div');
    
    const row = document.createElement('div');
    row.classList.add('pattern-row');

    const sequence = ['🌸', '🍃', '🌟', '🌸', '🍃'];
    sequence.forEach(sym => {
      const el = document.createElement('div');
      el.classList.add('pattern-shape');
      el.innerText = sym;
      row.appendChild(el);
    });

    const blank = document.createElement('div');
    blank.classList.add('pattern-shape', 'pattern-blank');
    blank.innerText = '?';
    row.appendChild(blank);
    container.appendChild(row);

    const choicesDiv = document.createElement('div');
    choicesDiv.classList.add('pattern-choices');

    const choices = ['🌟', '🌸', '🪵', '🪢'];
    choices.forEach(sym => {
      const btn = document.createElement('div');
      btn.classList.add('pattern-choice');
      btn.innerText = sym;

      btn.addEventListener('click', () => {
        if (sym === '🌟') {
          btn.classList.add('correct');
          blank.innerText = '🌟';
          blank.classList.remove('pattern-blank');
          blank.style.borderColor = 'var(--accent2)';
          blank.style.backgroundColor = 'rgba(138,186,120,.1)';

          const rect = btn.getBoundingClientRect();
          spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2);

          setTimeout(() => triggerLevelComplete("Roof Framed!", "🏠", "Pattern solved! Rafters aligned and roof secure."), 800);
        } else {
          btn.classList.add('wrong');
          setTimeout(() => btn.classList.remove('wrong'), 400);
        }
      });
      choicesDiv.appendChild(btn);
    });

    container.appendChild(choicesDiv);
    workspace.appendChild(container);
  }

  // --- Puzzle 4: Riddle ---
  function initRiddle() {
    const container = document.createElement('div');
    
    const riddle = document.createElement('div');
    riddle.classList.add('riddle-text');
    riddle.innerText = `"I have no voice, yet I speak for the tree.\nI let the wind in, but keep the rain free.\nI frame the sunrise and capture the moon.\nWhat am I in your treehouse room?"`;
    container.appendChild(riddle);

    const optionsDiv = document.createElement('div');
    optionsDiv.classList.add('riddle-options');

    const options = [
      { key: 'A', text: "A Solid Door", correct: false },
      { key: 'B', text: "A Glass Window", correct: true },
      { key: 'C', text: "A Hanging Lantern", correct: false },
      { key: 'D', text: "A Wooden Ladder", correct: false }
    ];

    options.forEach(opt => {
      const btn = document.createElement('button');
      btn.classList.add('riddle-opt');
      btn.innerText = `${opt.key}) ${opt.text}`;

      btn.addEventListener('click', () => {
        if (opt.correct) {
          btn.classList.add('correct');
          const rect = btn.getBoundingClientRect();
          spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2);
          setTimeout(() => triggerLevelComplete("Details Complete!", "🚪", "Window solved! Cozy door and ladder built."), 800);
        } else {
          btn.classList.add('wrong');
          setTimeout(() => btn.classList.remove('wrong'), 400);
        }
      });
      optionsDiv.appendChild(btn);
    });

    container.appendChild(optionsDiv);
    workspace.appendChild(container);
  }

  // --- Puzzle 5: Word Unscramble ---
  function initWordUnscramble() {
    const container = document.createElement('div');
    const scrambled = ['E', 'M', 'C', 'L', 'O', 'W', 'E'];
    const answer = 'WELCOME';
    let selectedIdxs = [];

    const slotRow = document.createElement('div');
    slotRow.classList.add('answer-slots');
    for (let i = 0; i < answer.length; i++) {
      const slot = document.createElement('div');
      slot.classList.add('answer-slot');
      slotRow.appendChild(slot);
    }
    container.appendChild(slotRow);

    const tileRow = document.createElement('div');
    tileRow.classList.add('scramble-letters');

    function draw() {
      tileRow.innerHTML = '';
      scrambled.forEach((char, idx) => {
        const tile = document.createElement('div');
        tile.classList.add('scramble-tile');
        tile.innerText = char;
        
        if (selectedIdxs.includes(idx)) {
          tile.classList.add('used');
        } else {
          tile.addEventListener('click', () => {
            if (selectedIdxs.length < answer.length) {
              selectedIdxs.push(idx);
              update();
            }
          });
        }
        tileRow.appendChild(tile);
      });
    }

    function update() {
      const slots = slotRow.querySelectorAll('.answer-slot');
      slots.forEach((s, idx) => {
        if (idx < selectedIdxs.length) {
          s.innerText = scrambled[selectedIdxs[idx]];
          s.classList.add('filled');
        } else {
          s.innerText = '';
          s.classList.remove('filled');
        }
      });

      draw();

      if (selectedIdxs.length === answer.length) {
        const word = selectedIdxs.map(i => scrambled[i]).join('');
        if (word === answer) {
          slots.forEach(s => {
            s.style.backgroundColor = 'var(--accent2)';
            s.style.color = '#fff';
            s.style.borderColor = 'transparent';
          });
          const rect = slotRow.getBoundingClientRect();
          spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2);
          setTimeout(() => triggerLevelComplete("Decor Completed!", "🌸", "Lantern light completed! Buntings, flowers, and flags hung."), 800);
        } else {
          slots.forEach(s => s.classList.add('wrong'));
          setTimeout(() => {
            selectedIdxs = [];
            update();
          }, 800);
        }
      }
    }

    container.appendChild(tileRow);

    const resetBtn = document.createElement('button');
    resetBtn.classList.add('clear-btn');
    resetBtn.innerText = 'Reset Banner';
    resetBtn.addEventListener('click', () => {
      selectedIdxs = [];
      update();
    });
    container.appendChild(resetBtn);

    workspace.appendChild(container);
    draw();
  }

  // ===== Level Completion and Navigation =====
  const levelCompleteModal = document.getElementById('level-complete-modal');
  const completeEmoji = document.getElementById('complete-emoji');
  const completeTitle = document.getElementById('complete-title');
  const completeStars = document.getElementById('complete-stars');
  const completeMsg = document.getElementById('complete-msg');
  const nextLevelBtn = document.getElementById('next-level-btn');

  function triggerLevelComplete(title, emoji, msg) {
    if (completeEmoji) completeEmoji.innerText = emoji;
    if (completeTitle) completeTitle.innerText = title;
    if (completeMsg) completeMsg.innerText = msg;

    // Calculate stars: start with 3, subtract 1 per hint clicked (minimum 1 star)
    const starsEarned = Math.max(1, 3 - hintCounter);
    levelStars[currentLevel] = starsEarned;

    let starRepresentation = '';
    for (let i = 0; i < starsEarned; i++) starRepresentation += '⭐';
    for (let i = starsEarned; i < 3; i++) starRepresentation += '☆';
    if (completeStars) completeStars.innerText = starRepresentation;

    if (levelCompleteModal) levelCompleteModal.classList.add('show');
  }

  if (nextLevelBtn) {
    nextLevelBtn.addEventListener('click', () => {
      if (levelCompleteModal) levelCompleteModal.classList.remove('show');
      
      // Animate built SVG group
      revealSvgGroup(currentLevel);

      if (currentLevel < 5) {
        currentLevel++;
        loadLevel(currentLevel);
      } else {
        endGame();
      }
    });
  }

  function revealSvgGroup(level) {
    const levelGroupIds = {
      1: 'platform-group',
      2: 'walls-group',
      3: 'roof-group',
      4: 'details-group',
      5: 'decor-group'
    };
    const id = levelGroupIds[level];
    if (id) {
      const g = document.getElementById(id);
      if (g) {
        g.classList.add('built');
        // Sparkle the newly constructed element
        const bbox = g.getBoundingClientRect();
        spawnSparkles(bbox.left + bbox.width / 2, bbox.top + bbox.height / 2);
      }
    }
  }

  // ===== Hint Toast System =====
  const hintBtn = document.getElementById('hint-btn');
  const hintToast = document.getElementById('hint-toast');

  if (hintBtn && hintToast) {
    hintBtn.addEventListener('click', () => {
      const data = levels[currentLevel];
      if (!data) return;

      const text = data.hints[Math.min(hintCounter, data.hints.length - 1)];
      hintToast.innerText = `💡 Tip: ${text}`;
      hintToast.classList.add('show');
      
      hintCounter++;

      setTimeout(() => {
        hintToast.classList.remove('show');
      }, 4000);
    });
  }

  // ===== Ending Screen & Stargazing Sequence =====
  const bgMusic = document.getElementById('bg-music');
  let musicPlaying = false;

  function playMusic() {
    if (bgMusic && !musicPlaying) {
      bgMusic.play()
        .then(() => {
          musicPlaying = true;
          updateMusicButton();
        })
        .catch(err => {
          console.log("Audio autoplay blocked by browser, waiting for user click.", err);
        });
    }
  }

  function toggleMusic() {
    if (!bgMusic) return;
    if (musicPlaying) {
      bgMusic.pause();
      musicPlaying = false;
    } else {
      bgMusic.play()
        .then(() => {
          musicPlaying = true;
        })
        .catch(err => console.log(err));
    }
    updateMusicButton();
  }

  function updateMusicButton() {
    const btn = document.getElementById('music-toggle-btn');
    if (btn) {
      btn.innerText = musicPlaying ? "🔊 Mute Music" : "🔇 Play Music";
    }
  }

  // Bind music button
  document.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'music-toggle-btn') {
      toggleMusic();
    }
  });

  // Track scroll position on ending screen to pan the background treehouse
  const endingScreen = document.getElementById('screen-ending');
  const scene = document.getElementById('scene');
  let lanternsInterval = null;

  if (endingScreen && scene) {
    endingScreen.addEventListener('scroll', () => {
      const scrollTop = endingScreen.scrollTop;
      const height = endingScreen.clientHeight;
      const progress = Math.min(scrollTop / height, 1);
      
      // Pan the treehouse downward completely to expose only the starry sky (no canopy top)
      scene.style.transform = `translateY(${progress * 620}px)`;
      scene.style.transition = 'transform 0.1s ease-out';
    });
  }

  // Tangled style Sky Lanterns generator
  function spawnSkyLantern() {
    const gameContainer = document.getElementById('game');
    if (!gameContainer || !screens.ending.classList.contains('active')) return;

    const lantern = document.createElement('div');
    lantern.classList.add('sky-lantern');

    const sizeW = 12 + Math.random() * 8; // Width between 12px and 20px
    const sizeH = sizeW * 1.35;           // Height maintains proportion
    const startX = Math.random() * 100;   // Across full width
    const duration = 15 + Math.random() * 12; // slow drift
    const swayX = -80 + Math.random() * 160;   // drift left/right
    const rotation = -15 + Math.random() * 30; // slight sway rotation

    lantern.style.width = `${sizeW}px`;
    lantern.style.height = `${sizeH}px`;
    lantern.style.left = `${startX}%`;
    lantern.style.setProperty('--sway-x', `${swayX}px`);
    lantern.style.setProperty('--rot', `${rotation}deg`);
    lantern.style.animation = `floatLantern ${duration}s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards`;

    gameContainer.appendChild(lantern);

    // remove once finished
    setTimeout(() => {
      lantern.remove();
    }, duration * 1000 + 1000);
  }

  function startSkyLanterns() {
    stopSkyLanterns();
    // Spawn initial set
    for (let i = 0; i < 15; i++) {
      setTimeout(() => {
        if (screens.ending.classList.contains('active')) spawnSkyLantern();
      }, Math.random() * 5000);
    }
    // Continuous spawning loop
    lanternsInterval = setInterval(spawnSkyLantern, 1200);
  }

  function stopSkyLanterns() {
    if (lanternsInterval) {
      clearInterval(lanternsInterval);
      lanternsInterval = null;
    }
    // Clean up all existing lanterns from DOM
    const activeLanterns = document.querySelectorAll('.sky-lantern');
    activeLanterns.forEach(l => l.remove());
  }

  function endGame() {
    showScreen('ending');
    playMusic();
    startSkyLanterns();

    // Toggle body night mode to seamlessly expose dark purple sky when panned
    document.body.classList.add('night-mode');

    // Reset scroll of ending screen to top page
    if (endingScreen) endingScreen.scrollTop = 0;

    // Fade to night sky
    const nightOverlay = document.getElementById('night-overlay');
    if (nightOverlay) nightOverlay.classList.add('active');

    const starsGroup = document.getElementById('stars-group');
    if (starsGroup) starsGroup.classList.add('built');

    const lanternGlow = document.getElementById('lantern-glow-group');
    if (lanternGlow) lanternGlow.classList.add('built');

    const girlGroup = document.getElementById('girl-group');
    if (girlGroup) girlGroup.classList.add('built');

    const sun = document.getElementById('sun-group');
    if (sun) sun.style.opacity = '0';

    const clouds = document.getElementById('clouds-group');
    if (clouds) clouds.style.opacity = '0';

    // Sparkles in the night sky
    for (let i = 0; i < 6; i++) {
      setTimeout(() => {
        spawnSparkles(
          Math.random() * window.innerWidth,
          Math.random() * (window.innerHeight * 0.45)
        );
      }, i * 350);
    }

    // Tabulate stars
    const totalStars = levelStars.reduce((sum, val) => sum + val, 0);
    const goldStars = '⭐'.repeat(totalStars);
    const blankStars = '☆'.repeat(15 - totalStars);
    const starLabel = document.getElementById('total-stars-count');
    if (starLabel) {
      starLabel.innerText = `${goldStars}${blankStars} (${totalStars}/15 Stars Earned)`;
    }

    // Typewriter Story of the Curly Girl
    const storyText = `Today I finished building my tree house! I am so, so happy! ✦\n\nSitting here under the rustling leaves of my new ${selectedTree === 'oak' ? 'Oak tree' : selectedTree === 'cherry' ? 'Cherry Blossom tree' : 'Willow tree'}, watching the cozy lanterns flicker and the stars glow... it feels like a dream came true. Plank by plank, rope by rope, we built a sky sanctuary together. Thank you for dreaming with me! ✨`;
    
    const typewriterEl = document.getElementById('story-typewriter');
    const scrollPrompt = document.getElementById('scroll-prompt');
    
    if (typewriterEl) {
      typewriterEl.innerHTML = '';
      if (scrollPrompt) scrollPrompt.style.opacity = '0';
      let charIdx = 0;
      function type() {
        if (charIdx < storyText.length) {
          const char = storyText.charAt(charIdx);
          if (char === '\n') {
            typewriterEl.innerHTML += '<br>';
          } else {
            typewriterEl.innerHTML += char;
          }
          charIdx++;
          setTimeout(type, 40);
        } else {
          // Reveal the scroll prompt once writing completes
          if (scrollPrompt) scrollPrompt.style.opacity = '1';
        }
      }
      setTimeout(type, 1200);
    }
  }

  // ===== Restart Button Reset =====
  const restartGameBtn = document.getElementById('restart-game-btn');
  if (restartGameBtn) {
    restartGameBtn.addEventListener('click', () => {
      // Pause music
      if (bgMusic) {
        bgMusic.pause();
        bgMusic.currentTime = 0;
        musicPlaying = false;
      }

      // Stop sky lanterns spawning and clear active DOM instances
      stopSkyLanterns();

      // Remove body night mode
      document.body.classList.remove('night-mode');

      // Reset scroll position and scene translations
      if (endingScreen) endingScreen.scrollTop = 0;
      if (scene) scene.style.transform = 'translateY(0)';

      const scrollPrompt = document.getElementById('scroll-prompt');
      if (scrollPrompt) scrollPrompt.style.opacity = '0';

      // Clear variables
      selectedTree = 'oak';
      collectedMaterials.clear();
      currentLevel = 1;
      levelStars = [0, 0, 0, 0, 0, 0];
      hintCounter = 0;

      // Reset material grid styling
      materialItems.forEach(item => item.classList.remove('collected'));
      if (progressBar) progressBar.style.width = '0%';
      if (materialsNextBtn) {
        materialsNextBtn.setAttribute('disabled', 'true');
        materialsNextBtn.classList.remove('btn-primary');
        materialsNextBtn.classList.add('btn-outline');
        materialsNextBtn.innerText = 'Gathering Supplies...';
      }

      // Reset tree selector options
      treeOptions.forEach(opt => {
        opt.classList.toggle('selected', opt.dataset.tree === 'oak');
      });

      // Clear SVG states
      if (treeGroup) {
        treeGroup.setAttribute('class', 'build-group built tree-oak');
      }

      const resetGroups = [
        'platform-group', 'walls-group', 'roof-group',
        'details-group', 'decor-group', 'stars-group', 'lantern-glow-group', 'girl-group'
      ];
      resetGroups.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.remove('built');
      });

      const nightOverlay = document.getElementById('night-overlay');
      if (nightOverlay) nightOverlay.classList.remove('active');
      const sun = document.getElementById('sun-group');
      if (sun) sun.style.opacity = '1';
      const clouds = document.getElementById('clouds-group');
      if (clouds) clouds.style.opacity = '0.6';

      showScreen('title');
    });
  }

  // ===== Floating Watercolor Dandelion Seeds (Background Particles) =====
  function createDandelionSeed() {
    const gameContainer = document.getElementById('game');
    if (!gameContainer) return;

    const seed = document.createElement('div');
    const size = 3 + Math.random() * 4;
    const startLeft = Math.random() * 100;
    const duration = 12 + Math.random() * 14;
    const delay = Math.random() * 4;
    const swayRange = (Math.random() > 0.5 ? 1 : -1) * (40 + Math.random() * 60);

    seed.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.45);
      box-shadow: 0 0 ${size * 1.5}px rgba(255, 255, 255, 0.25);
      left: ${startLeft}%;
      top: -10px;
      pointer-events: none;
      z-index: 2;
      opacity: 0;
      animation: driftDown ${duration}s linear ${delay}s infinite;
    `;
    
    // Inject animation styles dynamically if not existing
    if (!document.getElementById('drift-keyframes')) {
      const style = document.createElement('style');
      style.id = 'drift-keyframes';
      style.textContent = `
        @keyframes driftDown {
          0% { transform: translateY(0) translateX(0); opacity: 0; }
          10% { opacity: 0.6; }
          90% { opacity: 0.4; }
          100% { transform: translateY(105vh) translateX(${swayRange}px); opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }

    gameContainer.appendChild(seed);
    
    // Clean up
    setTimeout(() => {
      seed.remove();
    }, (duration + delay) * 1000 + 1000);
  }

  // Seed particle spawner
  setInterval(createDandelionSeed, 2400);
  for (let i = 0; i < 6; i++) {
    createDandelionSeed();
  }

});
