/* ==========================================
   SCENARIO DETECTIVE GAME ENGINE
   ========================================== */
(function () {
  const GAME_STORAGE_KEY = 'bm_game';
  const BASE_XP = 20;
  const DAILY_BONUS_XP = 50;
  const MAX_HEARTS = 3;
  const MISSION_LENGTH = 5;

  /* ── Handcrafted Scenarios (36 cases across all 4 stages & all 20 Must-Know biases) ── */
  const HANDCRAFTED_SCENARIOS = [
    // ── FILTER ──
    {
      biasName: "Hick's Law",
      type: 'spot',
      contextTag: 'Product UI',
      prompt: 'A SaaS pricing page expands from 3 plans to 11 customizable add-on tiers. Traffic stays flat, but checkout completion drops 34% because visitors stall comparing options.',
      explanation: 'Adding more choices increases the time and effort required to decide, causing users to abandon the decision altogether.'
    },
    {
      biasName: "Hick's Law",
      type: 'move',
      contextTag: 'Onboarding UX',
      prompt: 'Your new dashboard welcomes first-time users with 14 equally styled action buttons and a 9-tab top navigation bar. Drop-off on step one is 60%. What is the best fix?',
      options: [
        'Narrow the initial screen to the top 3 starter actions and move the rest behind secondary menus.',
        'Add a 6-slide tutorial carousel explaining all 14 buttons before users can click.',
        'Keep all 14 buttons visible so power users never feel limited.',
        'Make all 14 buttons brighter to draw attention across the screen.'
      ],
      answerIndex: 0,
      explanation: "Capping visible options to 3 reduces decision paralysis (Hick's Law) while keeping advanced tools reachable later."
    },
    {
      biasName: 'Cognitive Load',
      type: 'spot',
      contextTag: 'Checkout Form',
      prompt: 'A signup flow asks for billing address, company tax ID, team size, referral code, and security questions on one dense screen. Half of mobile users quit halfway through.',
      explanation: 'Forcing users to process too much information and effort at once overloads working memory and drives abandonment.'
    },
    {
      biasName: 'Anchoring Bias',
      type: 'spot',
      contextTag: 'Pricing Page',
      prompt: 'A jacket is listed at "$480 — Today $199." Shoppers feel $199 is a bargain even though they would have hesitated if the tag simply said "$199."',
      explanation: 'The first number seen ($480) becomes the mental reference point, making the second number feel heavily discounted.'
    },
    {
      biasName: 'Anchoring Bias',
      type: 'move',
      contextTag: 'Salary Negotiation',
      prompt: 'You are entering a contract negotiation where the client has not stated a budget yet. You want to end up near $90k. What is the strongest opening move?',
      options: [
        'Lead with a well-justified anchor slightly above your target (e.g., $105k) before they name a low figure.',
        'Ask them to name the lowest number they could imagine paying so you know the floor.',
        'Avoid mentioning any numbers until the final meeting.',
        'Offer three random numbers far below market rate to appear flexible.'
      ],
      answerIndex: 0,
      explanation: 'Making the first reasonable offer sets the anchor that shapes the rest of the negotiation.'
    },
    {
      biasName: 'Progressive Disclosure',
      type: 'move',
      contextTag: 'Settings Panel',
      prompt: 'Users complain your export modal is intimidating because it exposes 18 codec, bitrate, and metadata flags upfront. Most people only want "Export MP4." What should you do?',
      options: [
        'Show format and quality by default, and tuck the 18 technical flags inside an "Advanced" drawer.',
        'Remove all 18 technical flags permanently so no one can configure them.',
        'Display a warning banner telling beginners to ignore the bottom half of the modal.',
        'Split the 18 flags across 6 mandatory wizard steps.'
      ],
      answerIndex: 0,
      explanation: 'Progressive Disclosure keeps the primary flow clean for 90% of users while preserving full power behind an optional reveal.'
    },
    {
      biasName: 'Framing',
      type: 'spot',
      contextTag: 'Medical Copy',
      prompt: 'Patients strongly prefer a procedure described as having a "92% survival rate" over the exact same procedure described as having an "8% mortality rate."',
      explanation: 'Identical facts trigger opposite reactions depending on whether they are framed as gains or losses.'
    },
    {
      biasName: 'Confirmation Bias',
      type: 'move',
      contextTag: 'User Research',
      prompt: 'Your team is convinced a new AI sidebar will double retention. In interviews, the PM asks: "Wouldn’t this sidebar save you hours every week?" How should you fix the research?',
      options: [
        'Ask neutral questions about current workflows and actively look for evidence that users do not want the sidebar.',
        'Interview only power users who already praised the prototype on social media.',
        'Keep the leading question so stakeholders stay aligned on the roadmap.',
        'Skip interviews and run a survey asking users to rate the sidebar from 4 to 5 stars.'
      ],
      answerIndex: 0,
      explanation: 'Actively seeking disconfirming evidence counters Confirmation Bias and prevents building on false validation.'
    },
    {
      biasName: 'Decoy Effect',
      type: 'spot',
      contextTag: 'Subscription Tiers',
      prompt: 'A magazine offers Digital Only for $59, Print Only for $125, and Print + Digital for $125. Almost nobody buys Print Only, yet adding it triples sales of Print + Digital.',
      explanation: 'The asymmetrically dominated middle tier (Print Only) exists to make the Print + Digital bundle look like an obvious deal.'
    },
    {
      biasName: 'Von Restorff Effect',
      type: 'spot',
      contextTag: 'Landing Page',
      prompt: 'On a monochrome gray pricing table, the middle card has a high-contrast teal border and solid accent button. Eye-tracking shows 80% of visitors look at it first.',
      explanation: 'An item that visually stands out from its uniform surroundings captures attention and is remembered better.'
    },
    {
      biasName: 'Banner Blindness',
      type: 'spot',
      contextTag: 'Web App',
      prompt: 'An announcement strip at the top of an app has used the exact same yellow bar style for two years. When the team posts an urgent migration notice there, 90% of users ignore it.',
      explanation: 'Repeated exposure to the same visual format trains users to subconsciously filter it out as noise.'
    },
    {
      biasName: 'Survivorship Bias',
      type: 'spot',
      contextTag: 'Startup Strategy',
      prompt: 'A founder reads interviews with five unicorn CEOs who dropped out of college and concludes that dropping out causes startup success, ignoring thousands of dropouts whose companies failed.',
      explanation: 'Drawing conclusions only from visible winners while ignoring the unseen failures distorts cause and effect.'
    },
    {
      biasName: "Fitts's Law",
      type: 'move',
      contextTag: 'Mobile App',
      prompt: 'Mobile users frequently mis-tap when trying to submit an expense because the "Save" button is a tiny 24px text link in the top-left corner. What is the best fix?',
      options: [
        'Make "Save" a large, full-width primary button anchored in the bottom thumb zone.',
        'Add a confirmation popup asking if they meant to tap the link.',
        'Keep it in the top-left corner so it matches desktop layouts.',
        'Shrink surrounding labels so the 24px link has more space.'
      ],
      answerIndex: 0,
      explanation: "Fitts's Law shows that larger targets positioned closer to the user's thumb are faster and less error-prone to tap."
    },

    // ── MEANING ──
    {
      biasName: 'Social Proof',
      type: 'spot',
      contextTag: 'E-Commerce',
      prompt: 'A product page adds "4,820 verified reviews (4.9★) — 142 people bought this today" right below the Add to Cart button, and conversion jumps 18%.',
      explanation: 'When uncertain, people look to the actions and endorsement of others as a shortcut for trust.'
    },
    {
      biasName: 'Scarcity',
      type: 'spot',
      contextTag: 'Travel Booking',
      prompt: 'A hotel listing flashes "Only 1 room left at this price!" next to a room you were casually browsing, prompting you to book immediately instead of checking other hotels.',
      explanation: 'Limited availability increases perceived value and creates urgency to act before the opportunity disappears.'
    },
    {
      biasName: 'Mental Model',
      type: 'move',
      contextTag: 'Navigation Design',
      prompt: 'A designer proposes replacing the standard shopping cart icon and top-right account menu with an abstract geometric orb that users must drag to open menus. What should you advise?',
      options: [
        'Keep familiar cart and profile patterns where users already expect them, and innovate on core product value instead.',
        'Ship the orb because novelty will force users to learn a brand-new interface language.',
        'Keep the orb and add a 3-minute onboarding video teaching how to drag it.',
        'Hide the cart completely until users reach checkout.'
      ],
      answerIndex: 0,
      explanation: 'Respecting existing Mental Models reduces friction; breaking universal conventions forces unnecessary re-learning.'
    },
    {
      biasName: 'Reciprocity',
      type: 'spot',
      contextTag: 'Content Marketing',
      prompt: 'A design agency publishes a free, no-email-required Figma UI kit that saves teams hours. Months later, those same teams hire the agency for paid redesigns.',
      explanation: 'Giving genuine value upfront creates a natural desire in recipients to give back later.'
    },
    {
      biasName: 'Aha! Moment',
      type: 'move',
      contextTag: 'Product Onboarding',
      prompt: 'Analytics show users who invite one teammate and see a live shared edit within 5 minutes retain at 4x the rate. Currently, new signups hit a 10-field profile setup first. What do you change?',
      options: [
        'Defer profile fields and guide new users straight into a live collaborative doc within 60 seconds.',
        'Require users to verify their phone number and upload an avatar before seeing the workspace.',
        'Send a weekly newsletter explaining why collaboration matters.',
        'Add more profile fields to personalize the welcome email.'
      ],
      answerIndex: 0,
      explanation: 'Removing friction before the Aha! Moment gets users to experience core value before their motivation fades.'
    },
    {
      biasName: 'Goal Gradient Effect',
      type: 'spot',
      contextTag: 'Loyalty Program',
      prompt: 'A coffee shop hands out a 10-stamp card with the first 2 stamps already punched. Customers buy coffee noticeably faster as they reach stamps 8 and 9.',
      explanation: 'People accelerate their effort as they feel closer to finishing a goal.'
    },
    {
      biasName: 'Halo Effect',
      type: 'spot',
      contextTag: 'Brand Perception',
      prompt: 'A fintech startup launches with crisp typography, smooth micro-interactions, and a clean marketing site. Early reviewers assume its security and customer support must also be top-tier.',
      explanation: 'A strong positive impression in one visible area radiates onto unrelated traits.'
    },
    {
      biasName: 'Authority Bias',
      type: 'spot',
      contextTag: 'Landing Page',
      prompt: 'A sleep app features an endorsement from a Stanford neuroscientist alongside peer-reviewed citations, lifting trial signups far more than generic influencer quotes.',
      explanation: 'People give disproportionate weight to opinions backed by recognized experts and credentials.'
    },
    {
      biasName: 'Curse of Knowledge',
      type: 'move',
      contextTag: 'Error Messages',
      prompt: 'Engineers write an error toast: "OAuth2 PKCE verifier mismatch (ERR_409_STATE)." Non-technical users panic and file support tickets. How should you rewrite it?',
      options: [
        'Write plain English: "Sign-in expired. Click Retry to sign in again." and log the technical code behind the scenes.',
        'Link users directly to the RFC 7636 specification for PKCE.',
        'Leave the message as-is because it is technically accurate.',
        'Replace the text with only "Error 409."'
      ],
      answerIndex: 0,
      explanation: 'Experts forget what beginners do not know (Curse of Knowledge); clear, jargon-free recovery steps solve the user problem.'
    },
    {
      biasName: 'Curiosity Gap',
      type: 'spot',
      contextTag: 'Email Subject Line',
      prompt: 'An email titled "The 1 pricing mistake costing SaaS teams 22% of revenue" gets triple the open rate of "Q3 SaaS Pricing Benchmark Report."',
      explanation: 'Highlighting a specific gap between what the reader knows and wants to know compels them to click to close it.'
    },

    // ── TIME ──
    {
      biasName: 'Default Bias',
      type: 'spot',
      contextTag: 'Workplace Benefits',
      prompt: 'When a company switches its 401(k) retirement plan from opt-in to automatic opt-out enrollment, employee participation jumps from 42% to 91% overnight.',
      explanation: 'Most people stick with the pre-selected default rather than expending effort to change it.'
    },
    {
      biasName: 'Loss Aversion',
      type: 'spot',
      contextTag: 'Trial Conversion',
      prompt: 'A reminder saying "Your saved workspace and 12 custom templates expire in 48 hours" converts twice as many trial users as "Upgrade today to unlock Pro features."',
      explanation: 'The pain of losing something you already have weighs roughly twice as heavily as an equivalent gain.'
    },
    {
      biasName: 'Commitment & Consistency',
      type: 'spot',
      contextTag: 'Habit App',
      prompt: 'An onboarding flow asks users to pick a tiny 2-minute daily goal and tap "I commit." Users who tap that button are far more likely to complete a 15-minute session a week later.',
      explanation: 'Once people make a small public or explicit commitment, they act consistently with that self-image.'
    },
    {
      biasName: 'Sunk Cost Effect',
      type: 'spot',
      contextTag: 'Product Strategy',
      prompt: 'A team has spent 8 months building a feature users no longer want. Even though pivoting would be cheaper and better, leadership insists on shipping it "so those 8 months aren’t wasted."',
      explanation: 'Past irrecoverable investments distort present decisions, causing people to keep pouring resources into a losing path.'
    },
    {
      biasName: 'Reactance',
      type: 'move',
      contextTag: 'Newsletter Modal',
      prompt: 'A full-screen popup blocks reading after 3 seconds with a tiny dismiss link reading "No thanks, I prefer staying uninformed." Bounce rates spike. What is the ethical fix?',
      options: [
        'Trigger a non-blocking inline prompt after the reader finishes the article, with a respectful "Maybe later" option.',
        'Remove the close button completely so readers must enter an email.',
        'Make the dismiss copy even more guilt-inducing to boost signups.',
        'Show the popup twice per session in case they missed it.'
      ],
      answerIndex: 0,
      explanation: 'Forcing behavior or shaming users triggers Reactance (pushback). Preserving user autonomy builds trust and higher-quality signups.'
    },
    {
      biasName: 'Labor Illusion',
      type: 'spot',
      contextTag: 'Search Experience',
      prompt: 'A travel aggregator displays a 2-second animated checklist ("Checking 48 airlines… Comparing 1,240 fares…") even though results are cached. Users rate the results as more trustworthy than instant loads.',
      explanation: 'Seeing visible effort behind the scenes increases perceived value and confidence in the outcome.'
    },
    {
      biasName: 'Hyperbolic Discounting',
      type: 'spot',
      contextTag: 'Promotions',
      prompt: 'Shoppers overwhelmingly choose "$15 off right now" over "$25 credit toward an order 3 months from now," even though the future reward is larger.',
      explanation: 'People heavily discount future rewards and strongly prefer smaller immediate payoffs.'
    },
    {
      biasName: 'Decision Fatigue',
      type: 'spot',
      contextTag: 'Enterprise Onboarding',
      prompt: 'After answering 25 configuration questions during setup, a new admin clicks "Skip" on the final (and most important) security permissions screen.',
      explanation: 'Repeated choices deplete mental energy, causing later decisions to default to shortcuts or avoidance.'
    },

    // ── MEMORY ──
    {
      biasName: 'Peak-End Rule',
      type: 'spot',
      contextTag: 'Customer Support',
      prompt: 'A delivery arrived a day late, but the support agent proactively refunded shipping and included a handwritten note. The customer leaves a 5-star review praising the brand.',
      explanation: 'People judge an entire experience largely by its emotional peak and how it ends, not by its average.'
    },
    {
      biasName: 'Zeigarnik Effect',
      type: 'spot',
      contextTag: 'Profile Setup',
      prompt: 'A profile banner shows "Profile strength: 75% — Add 1 project to complete." Users feel a nagging pull to finish the last step so the loop feels closed.',
      explanation: 'Unfinished tasks stay active in memory and create tension that motivates completion.'
    },
    {
      biasName: 'Endowment Effect',
      type: 'spot',
      contextTag: 'SaaS Retention',
      prompt: 'After spending a week importing bookmarks, tags, and custom views into a free trial workspace, a user feels the tool is worth far more than before they customized it.',
      explanation: 'People assign higher value to things they feel ownership over, raising switching costs.'
    },
    {
      biasName: 'Chunking',
      type: 'move',
      contextTag: 'Verification Input',
      prompt: 'Users frequently mistype 16-digit license keys displayed as a single unbroken string like `8F3A9C2D1B4E7A0F`. What is the simplest improvement?',
      options: [
        'Group the key into 4-character chunks (`8F3A - 9C2D - 1B4E - 7A0F`) and add a one-click Copy button.',
        'Make the unbroken 16-character string larger and bold.',
        'Ask users to type the 16-character key twice to verify accuracy.',
        'Replace letters with symbols to make it shorter.'
      ],
      answerIndex: 0,
      explanation: 'Chunking breaks long strings into small, digestible groups that working memory can hold and verify easily.'
    },
    {
      biasName: 'Picture Superiority Effect',
      type: 'spot',
      contextTag: 'Feature Changelog',
      prompt: 'A release note with a 5-second annotated screenshot gets 4x more feature adoption than a 3-paragraph text description of the same capability.',
      explanation: 'Visuals are processed faster and recalled far more reliably than text alone.'
    },
    {
      biasName: 'Serial Position Effect',
      type: 'spot',
      contextTag: 'Pitch Deck',
      prompt: 'After a 10-bullet feature list presentation, investors accurately recall bullet #1 and bullet #10, but almost nobody remembers bullets #4 through #7.',
      explanation: 'People remember the first (primacy) and last (recency) items in a sequence best while forgetting the middle.'
    },
    {
      biasName: 'Negativity Bias',
      type: 'spot',
      contextTag: 'App Reviews',
      prompt: 'An app works reliably for 6 months, then loses one unsaved draft during an outage. That single bad incident dominates the user’s memory and triggers an uninstall.',
      explanation: 'Negative events register more intensely and persist longer in memory than positive ones.'
    }
  ];

  const MISSIONS = [
    {
      id: 'must-know',
      title: 'Must-Know Bootcamp',
      emoji: '⭐',
      desc: 'Master the 20 highest-leverage cognitive biases.',
      color: 'var(--accent)',
      filter: b => Boolean(b.star)
    },
    {
      id: 'filter',
      title: 'Filter Stage',
      emoji: '🙈',
      desc: 'What do users notice — and what do they tune out?',
      color: 'var(--c-filter)',
      filter: b => getCategory(b) === 'filter'
    },
    {
      id: 'meaning',
      title: 'Meaning Stage',
      emoji: '🔮',
      desc: 'How the brain fills gaps with stories, trust, and value.',
      color: 'var(--c-meaning)',
      filter: b => getCategory(b) === 'meaning'
    },
    {
      id: 'time',
      title: 'Time Stage',
      emoji: '⏰',
      desc: 'Why people act now, stall, or stick to defaults.',
      color: 'var(--c-time)',
      filter: b => getCategory(b) === 'time'
    },
    {
      id: 'memory',
      title: 'Memory Stage',
      emoji: '💾',
      desc: 'What sticks in memory and brings users back.',
      color: 'var(--c-memory)',
      filter: b => getCategory(b) === 'memory'
    }
  ];

  /* ── Safe State Persistence ── */
  function defaultGameState() {
    return {
      xp: 0,
      bestStreak: 0,
      bestEndless: 0,
      dailyDoneDate: '',
      completedMissions: {}
    };
  }

  function loadGameState() {
    try {
      const raw = localStorage.getItem(GAME_STORAGE_KEY);
      if (!raw) return defaultGameState();
      const parsed = JSON.parse(raw);
      return {
        ...defaultGameState(),
        ...(parsed && typeof parsed === 'object' ? parsed : {}),
        completedMissions:
          parsed && parsed.completedMissions && typeof parsed.completedMissions === 'object'
            ? parsed.completedMissions
            : {}
      };
    } catch {
      return defaultGameState();
    }
  }

  function saveGameState() {
    try {
      localStorage.setItem(GAME_STORAGE_KEY, JSON.stringify(gameState));
    } catch {
      // Ignore quota/private-mode storage errors
    }
  }

  let gameState = loadGameState();

  /* ── Active Session State ── */
  let session = null; // { mode, title, modeId, queue, index, hearts, streak, sessionXp, correctCount, answered, usedHint, eliminated, isDaily, endlessSeen }

  /* ── Helpers ── */
  function getLocalDateKey(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getDetectiveRank(xp) {
    if (xp >= 2000) return { label: 'Master Detective', emoji: '🏆' };
    if (xp >= 1000) return { label: 'Lead Analyst', emoji: '🎯' };
    if (xp >= 450)  return { label: 'Field Investigator', emoji: '⚡' };
    if (xp >= 150)  return { label: 'Junior Sleuth', emoji: '🔍' };
    return { label: 'Rookie', emoji: '🌱' };
  }

  function getDistractors(bias, count = 3) {
    const related = typeof getRelatedBiases === 'function' ? getRelatedBiases(bias, 10) : [];
    const pool = shuffle(related).filter(b => b.name !== bias.name);
    const chosen = pool.slice(0, count);
    if (chosen.length < count) {
      const rest = shuffle(
        BIASES.filter(b => b.name !== bias.name && !chosen.some(c => c.name === b.name))
      );
      chosen.push(...rest.slice(0, count - chosen.length));
    }
    return chosen.slice(0, count);
  }

  function maskBiasName(text, biasName) {
    if (!text) return '';
    const escaped = biasName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return text.replace(new RegExp(escaped, 'gi'), 'this principle');
  }

  function buildSpotQuestionFromScenario(scenario, bias) {
    const distractors = getDistractors(bias, 3);
    const rawOptions = shuffle([
      { label: bias.name, emoji: bias.emoji, isCorrect: true },
      ...distractors.map(d => ({ label: d.name, emoji: d.emoji, isCorrect: false }))
    ]);
    return {
      bias,
      type: 'spot',
      isHandcrafted: true,
      contextTag: scenario.contextTag,
      prompt: scenario.prompt,
      options: rawOptions,
      answerIndex: rawOptions.findIndex(o => o.isCorrect),
      explanation: scenario.explanation
    };
  }

  function buildMoveQuestionFromScenario(scenario, bias) {
    const indexed = scenario.options.map((text, idx) => ({
      label: text,
      emoji: '',
      isCorrect: idx === scenario.answerIndex
    }));
    const shuffled = shuffle(indexed);
    return {
      bias,
      type: 'move',
      isHandcrafted: true,
      contextTag: scenario.contextTag,
      prompt: scenario.prompt,
      options: shuffled,
      answerIndex: shuffled.findIndex(o => o.isCorrect),
      explanation: scenario.explanation
    };
  }

  function buildDynamicSpotQuestion(bias) {
    const stage = STAGES[getCategory(bias)];
    const distractors = getDistractors(bias, 3);
    const rawOptions = shuffle([
      { label: bias.name, emoji: bias.emoji, isCorrect: true },
      ...distractors.map(d => ({ label: d.name, emoji: d.emoji, isCorrect: false }))
    ]);
    const clue = maskBiasName(bias.cheat, bias.name);
    const principle = maskBiasName(bias.oneliner, bias.name);
    return {
      bias,
      type: 'spot',
      isHandcrafted: false,
      contextTag: `${stage ? stage.label : 'Field'} Case`,
      prompt: `A team applies this rule: "${clue}" — because ${principle.charAt(0).toLowerCase() + principle.slice(1)}. Which cognitive bias are they accounting for?`,
      options: rawOptions,
      answerIndex: rawOptions.findIndex(o => o.isCorrect),
      explanation: `${bias.name}: ${bias.oneliner}.`
    };
  }

  function buildQuestionForBias(bias, preferredType = null) {
    const matches = HANDCRAFTED_SCENARIOS.filter(s => s.biasName === bias.name);
    if (matches.length) {
      let pick = preferredType ? matches.find(s => s.type === preferredType) : null;
      if (!pick) pick = matches[Math.floor(Math.random() * matches.length)];
      return pick.type === 'move'
        ? buildMoveQuestionFromScenario(pick, bias)
        : buildSpotQuestionFromScenario(pick, bias);
    }
    return buildDynamicSpotQuestion(bias);
  }

  function getDailyScenario() {
    const today = getLocalDateKey();
    const idx = hashString(`daily:${today}`) % HANDCRAFTED_SCENARIOS.length;
    const scenario = HANDCRAFTED_SCENARIOS[idx];
    const bias = getBiasByName(scenario.biasName) || BIASES[0];
    return {
      today,
      scenario,
      bias,
      done: gameState.dailyDoneDate === today
    };
  }

  function updateSidebarGameBadge() {
    const badge = document.getElementById('navGameBadge');
    if (!badge) return;
    const daily = getDailyScenario();
    if (!daily.done) {
      badge.textContent = 'Daily';
      badge.classList.add('is-daily-open');
    } else {
      badge.textContent = `${gameState.xp} XP`;
      badge.classList.remove('is-daily-open');
    }
  }

  /* ── Session Launchers ── */
  function startDailyCase() {
    const daily = getDailyScenario();
    const question =
      daily.scenario.type === 'move'
        ? buildMoveQuestionFromScenario(daily.scenario, daily.bias)
        : buildSpotQuestionFromScenario(daily.scenario, daily.bias);

    session = {
      mode: 'daily',
      modeId: 'daily',
      title: 'Daily Case',
      queue: [question],
      index: 0,
      hearts: 1,
      maxHearts: 1,
      streak: 0,
      sessionXp: 0,
      correctCount: 0,
      answered: false,
      selectedIndex: -1,
      usedHint: false,
      eliminated: new Set(),
      newlyLearned: [],
      isDaily: true
    };
    renderGameArena();
  }

  function startMission(missionId) {
    const mission = MISSIONS.find(m => m.id === missionId);
    if (!mission) return;

    const pool = BIASES.filter(mission.filter);
    const handcraftedNames = new Set(HANDCRAFTED_SCENARIOS.map(s => s.biasName));

    // Prefer unlearned handcrafted biases first, then other handcrafted, then remaining pool
    const hcUnlearned = shuffle(pool.filter(b => handcraftedNames.has(b.name) && !learned.includes(b.name)));
    const hcLearned = shuffle(pool.filter(b => handcraftedNames.has(b.name) && learned.includes(b.name)));
    const dynPool = shuffle(pool.filter(b => !handcraftedNames.has(b.name)));

    const selectedBiases = [...hcUnlearned, ...hcLearned, ...dynPool].slice(0, MISSION_LENGTH);
    const queue = selectedBiases.map((bias, i) =>
      buildQuestionForBias(bias, i % 2 === 1 ? 'move' : 'spot')
    );

    session = {
      mode: 'mission',
      modeId: mission.id,
      title: mission.title,
      queue,
      index: 0,
      hearts: MAX_HEARTS,
      maxHearts: MAX_HEARTS,
      streak: 0,
      sessionXp: 0,
      correctCount: 0,
      answered: false,
      selectedIndex: -1,
      usedHint: false,
      eliminated: new Set(),
      newlyLearned: [],
      isDaily: false
    };
    renderGameArena();
  }

  function nextEndlessQuestion(seenNames) {
    const remaining = BIASES.filter(b => !seenNames.has(b.name));
    const pool = remaining.length ? remaining : BIASES;
    if (!remaining.length) seenNames.clear();
    const pick = pool[Math.floor(Math.random() * pool.length)];
    seenNames.add(pick.name);
    const preferMove = seenNames.size % 2 === 0;
    return buildQuestionForBias(pick, preferMove ? 'move' : 'spot');
  }

  function startEndless() {
    const seen = new Set();
    const firstQ = nextEndlessQuestion(seen);
    session = {
      mode: 'endless',
      modeId: 'endless',
      title: 'Endless Mix',
      queue: [firstQ],
      index: 0,
      hearts: MAX_HEARTS,
      maxHearts: MAX_HEARTS,
      streak: 0,
      sessionXp: 0,
      correctCount: 0,
      answered: false,
      selectedIndex: -1,
      usedHint: false,
      eliminated: new Set(),
      newlyLearned: [],
      isDaily: false,
      endlessSeen: seen
    };
    renderGameArena();
  }

  /* ── Gameplay Actions ── */
  function useHint() {
    if (!session || session.answered || session.usedHint) return;
    const q = session.queue[session.index];
    const wrongIndices = q.options
      .map((_, i) => i)
      .filter(i => i !== q.answerIndex);
    const toEliminate = shuffle(wrongIndices).slice(0, 2);
    session.usedHint = true;
    session.eliminated = new Set(toEliminate);
    renderGameArena();
  }

  function submitAnswer(choiceIdx) {
    if (!session || session.answered) return;
    if (session.eliminated.has(choiceIdx)) return;

    const q = session.queue[session.index];
    const isCorrect = choiceIdx === q.answerIndex;
    session.answered = true;
    session.selectedIndex = choiceIdx;

    if (isCorrect) {
      session.correctCount += 1;
      session.streak += 1;
      const mult = 1 + Math.min(session.streak - 1, 4) * 0.25;
      let earned = Math.round(BASE_XP * mult);
      if (session.usedHint) earned = Math.round(earned * 0.5);
      if (session.isDaily && gameState.dailyDoneDate !== getLocalDateKey()) {
        earned += DAILY_BONUS_XP;
      }
      session.sessionXp += earned;
      session.lastEarnedXp = earned;
      gameState.xp += earned;
      if (session.streak > gameState.bestStreak) gameState.bestStreak = session.streak;
      if (session.mode === 'endless' && session.correctCount > gameState.bestEndless) {
        gameState.bestEndless = session.correctCount;
      }

      // Silent auto-learn sync with existing 0/106 progress bar & Mastery Lab
      if (typeof markBiasLearned === 'function') {
        const added = markBiasLearned(q.bias.name, { silent: true });
        if (added) session.newlyLearned.push(q.bias.name);
      }

      if (session.isDaily) {
        gameState.dailyDoneDate = getLocalDateKey();
      }
      saveGameState();
      updateSidebarGameBadge();
    } else {
      session.streak = 0;
      session.hearts = Math.max(0, session.hearts - 1);
      session.lastEarnedXp = 0;
      if (session.isDaily) {
        gameState.dailyDoneDate = getLocalDateKey();
        saveGameState();
        updateSidebarGameBadge();
      }
    }

    renderGameArena();
  }

  function advanceQuestion() {
    if (!session || !session.answered) return;

    const outOfHearts = session.hearts <= 0;
    if (outOfHearts) {
      finishSession(false);
      return;
    }

    if (session.mode === 'endless') {
      const nextQ = nextEndlessQuestion(session.endlessSeen);
      session.queue.push(nextQ);
      session.index += 1;
      session.answered = false;
      session.selectedIndex = -1;
      session.usedHint = false;
      session.eliminated = new Set();
      renderGameArena();
      return;
    }

    if (session.index + 1 >= session.queue.length) {
      finishSession(true);
      return;
    }

    session.index += 1;
    session.answered = false;
    session.selectedIndex = -1;
    session.usedHint = false;
    session.eliminated = new Set();
    renderGameArena();
  }

  function finishSession(won) {
    if (!session) return;
    if (won && session.mode === 'mission') {
      gameState.completedMissions[session.modeId] =
        (gameState.completedMissions[session.modeId] || 0) + 1;
      saveGameState();
    }
    if (won && session.correctCount > 0) {
      if (typeof triggerConfetti === 'function') triggerConfetti();
      if (typeof playSuccessSound === 'function') playSuccessSound();
    }
    renderGameSummary(won);
  }

  /* ── Renderers ── */
  function renderGameHub() {
    const container = document.getElementById('gameView');
    if (!container) return;

    const rank = getDetectiveRank(gameState.xp);
    const daily = getDailyScenario();
    const totalCompleted = Object.values(gameState.completedMissions).reduce((a, b) => a + b, 0);

    container.innerHTML = `
      <div class="game-hub">
        <div class="game-hero">
          <div class="game-hero-text">
            <div class="game-kicker">Scenario Detective</div>
            <h2 class="game-title">Train your bias radar on real-world cases</h2>
            <p class="game-subtitle">Spot hidden biases in product copy, UX flows, and workplace decisions — then pick the smartest counter-move. Correct solves sync to your Mastery progress.</p>
          </div>
          <div class="game-stats-bar">
            <div class="game-stat">
              <span class="game-stat-label">Rank</span>
              <span class="game-stat-value">${rank.emoji} ${escapeHTML(rank.label)}</span>
            </div>
            <div class="game-stat">
              <span class="game-stat-label">Total XP</span>
              <span class="game-stat-value">${gameState.xp}</span>
            </div>
            <div class="game-stat">
              <span class="game-stat-label">Best Streak</span>
              <span class="game-stat-value">${gameState.bestStreak}🔥</span>
            </div>
            <div class="game-stat">
              <span class="game-stat-label">Missions</span>
              <span class="game-stat-value">${totalCompleted}</span>
            </div>
          </div>
        </div>

        <div class="game-featured-row">
          <div class="game-daily-card ${daily.done ? 'is-done' : ''}">
            <div class="game-card-top">
              <span class="game-badge game-badge-daily">📅 Daily Case · ${escapeHTML(daily.today)}</span>
              <span class="game-xp-pill">${daily.done ? '✓ Completed today' : `+${DAILY_BONUS_XP} Bonus XP`}</span>
            </div>
            <h3>${daily.done ? `Today’s Case: ${escapeHTML(daily.bias.name)}` : 'Solve Today’s Mystery Case'}</h3>
            <p>${escapeHTML(daily.scenario.contextTag)} · ${daily.scenario.type === 'move' ? 'Pick the Best Move' : 'Spot the Bias'}</p>
            <button type="button" class="game-btn game-btn-primary" id="startDailyBtn">
              ${daily.done ? 'Replay Daily Case' : 'Play Daily Case'}
            </button>
          </div>

          <div class="game-endless-card">
            <div class="game-card-top">
              <span class="game-badge game-badge-endless">♾️ Endless Mix</span>
              <span class="game-xp-pill">Best: ${gameState.bestEndless} solved</span>
            </div>
            <h3>All 106 Biases Survival</h3>
            <p>3 hearts, rising streak multiplier, and every bias in the library. How far can you go?</p>
            <button type="button" class="game-btn game-btn-secondary" id="startEndlessBtn">Start Endless Run</button>
          </div>
        </div>

        <div class="game-section-header">
          <h3>5-Question Themed Missions</h3>
          <span>3 hearts per run · Auto-syncs to Learned</span>
        </div>

        <div class="game-missions-grid">
          ${MISSIONS.map(m => {
            const items = BIASES.filter(m.filter);
            const learnedInPool = items.filter(b => learned.includes(b.name)).length;
            const clears = gameState.completedMissions[m.id] || 0;
            return `
              <button type="button" class="game-mission-card" data-mission="${m.id}">
                <div class="game-mission-top">
                  <span class="game-mission-emoji" aria-hidden="true">${m.emoji}</span>
                  <span class="game-mission-clears">${clears > 0 ? `✓ ${clears} clear${clears > 1 ? 's' : ''}` : '5 cases'}</span>
                </div>
                <div class="game-mission-title" style="color:${m.color}">${escapeHTML(m.title)}</div>
                <p class="game-mission-desc">${escapeHTML(m.desc)}</p>
                <div class="game-mission-foot">
                  <span>${learnedInPool} / ${items.length} learned</span>
                  <span class="game-mission-cta">Play →</span>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;

    container.querySelector('#startDailyBtn')?.addEventListener('click', startDailyCase);
    container.querySelector('#startEndlessBtn')?.addEventListener('click', startEndless);
    container.querySelectorAll('.game-mission-card').forEach(btn => {
      btn.addEventListener('click', () => startMission(btn.dataset.mission));
    });
  }

  function renderGameArena() {
    const container = document.getElementById('gameView');
    if (!container || !session) return;

    const q = session.queue[session.index];
    const stage = STAGES[getCategory(q.bias)];
    const progressLabel =
      session.mode === 'endless'
        ? `Case #${session.index + 1}`
        : `Case ${session.index + 1} of ${session.queue.length}`;

    const heartsHtml = Array.from({ length: session.maxHearts }, (_, i) =>
      `<span class="game-heart ${i < session.hearts ? 'is-full' : 'is-empty'}" aria-hidden="true">${i < session.hearts ? '♥' : '♡'}</span>`
    ).join('');

    const typeLabel = q.type === 'move' ? 'Pick the Best Move' : 'Spot the Bias';
    const isCorrect = session.answered && session.selectedIndex === q.answerIndex;

    container.innerHTML = `
      <div class="game-arena">
        <div class="game-arena-top">
          <button type="button" class="game-back-btn" id="gameExitBtn">← Missions</button>
          <div class="game-arena-meta">
            <span class="game-arena-title">${escapeHTML(session.title)}</span>
            <span class="game-arena-sep">·</span>
            <span class="game-arena-progress">${progressLabel}</span>
          </div>
          <div class="game-hud">
            <span class="game-hud-streak" title="Current streak">${session.streak}🔥</span>
            <span class="game-hud-xp">+${session.sessionXp} XP</span>
            <span class="game-hearts" aria-label="${session.hearts} of ${session.maxHearts} hearts remaining">${heartsHtml}</span>
          </div>
        </div>

        <div class="game-case-card">
          <div class="game-case-tags">
            <span class="game-type-pill ${q.type === 'move' ? 'is-move' : 'is-spot'}">${typeLabel}</span>
            <span class="game-context-pill">${escapeHTML(q.contextTag)}</span>
          </div>
          <p class="game-case-prompt">${escapeHTML(q.prompt)}</p>
        </div>

        <div class="game-options" role="group" aria-label="Answer choices">
          ${q.options.map((opt, idx) => {
            const isEliminated = session.eliminated.has(idx);
            let cls = 'game-option';
            if (isEliminated) cls += ' is-eliminated';
            if (session.answered) {
              if (idx === q.answerIndex) cls += ' is-correct';
              else if (idx === session.selectedIndex) cls += ' is-wrong';
              else cls += ' is-dimmed';
            }
            return `
              <button
                type="button"
                class="${cls}"
                data-choice="${idx}"
                ${session.answered || isEliminated ? 'disabled' : ''}
              >
                <span class="game-option-key">${idx + 1}</span>
                ${opt.emoji ? `<span class="game-option-emoji" aria-hidden="true">${opt.emoji}</span>` : ''}
                <span class="game-option-label">${escapeHTML(opt.label)}</span>
              </button>
            `;
          }).join('')}
        </div>

        ${!session.answered ? `
          <div class="game-arena-actions">
            <button type="button" class="game-hint-btn" id="gameHintBtn" ${session.usedHint ? 'disabled' : ''}>
              ${session.usedHint ? '50/50 Hint Used (½ XP)' : '💡 50/50 Hint (½ XP)'}
            </button>
            <span class="game-kbd-hint">Press <kbd>1</kbd>–<kbd>4</kbd> to answer</span>
          </div>
        ` : `
          <div class="game-debrief ${isCorrect ? 'is-correct' : 'is-wrong'}">
            <div class="game-debrief-head">
              <div class="game-debrief-verdict">
                ${isCorrect
                  ? `✓ Case Solved! <span class="game-earned-xp">+${session.lastEarnedXp} XP</span>`
                  : `✕ Missed — Target: ${q.bias.emoji} ${escapeHTML(q.bias.name)}`}
              </div>
              <span class="game-debrief-stage" style="color:${stage ? stage.color : 'var(--t-2)'}">
                ${stage ? stage.label : ''}
              </span>
            </div>
            <p class="game-debrief-why">${escapeHTML(q.explanation)}</p>
            <div class="game-debrief-cheat">
              <strong>Cheat sheet:</strong> ${escapeHTML(q.bias.cheat)}
            </div>
            <div class="game-debrief-actions">
              <button type="button" class="game-btn game-btn-secondary" id="gameInspectBtn">
                Inspect Bias Card
              </button>
              <button type="button" class="game-btn game-btn-primary" id="gameNextBtn">
                ${session.hearts <= 0
                  ? 'View Summary →'
                  : session.mode !== 'endless' && session.index + 1 >= session.queue.length
                    ? 'Finish Mission →'
                    : 'Next Case →'}
              </button>
            </div>
          </div>
        `}
      </div>
    `;

    container.querySelector('#gameExitBtn')?.addEventListener('click', () => {
      session = null;
      renderGameHub();
    });
    container.querySelector('#gameHintBtn')?.addEventListener('click', useHint);
    container.querySelectorAll('.game-option').forEach(btn => {
      btn.addEventListener('click', () => submitAnswer(Number(btn.dataset.choice)));
    });
    container.querySelector('#gameInspectBtn')?.addEventListener('click', () => {
      if (typeof openDetail === 'function') openDetail(q.bias);
    });
    container.querySelector('#gameNextBtn')?.addEventListener('click', advanceQuestion);
  }

  function renderGameSummary(won) {
    const container = document.getElementById('gameView');
    if (!container || !session) return;

    const totalAttempted = session.mode === 'endless' ? session.index + 1 : session.queue.length;
    const accuracy = totalAttempted ? Math.round((session.correctCount / totalAttempted) * 100) : 0;
    const modeId = session.modeId;
    const mode = session.mode;

    container.innerHTML = `
      <div class="game-summary">
        <div class="game-summary-emoji" aria-hidden="true">${won ? '🏆' : '🕵️'}</div>
        <h2>${won ? `${escapeHTML(session.title)} Complete!` : 'Out of Hearts — Case Closed'}</h2>
        <p class="game-summary-sub">
          ${won
            ? 'Your bias radar is getting sharper. Keep your streak alive or tackle another stage.'
            : 'Every miss is a pattern you will spot faster next time.'}
        </p>

        <div class="game-summary-stats">
          <div class="game-stat">
            <span class="game-stat-label">Solved</span>
            <span class="game-stat-value">${session.correctCount} / ${totalAttempted}</span>
          </div>
          <div class="game-stat">
            <span class="game-stat-label">Accuracy</span>
            <span class="game-stat-value">${accuracy}%</span>
          </div>
          <div class="game-stat">
            <span class="game-stat-label">XP Earned</span>
            <span class="game-stat-value">+${session.sessionXp}</span>
          </div>
          <div class="game-stat">
            <span class="game-stat-label">Newly Learned</span>
            <span class="game-stat-value">${session.newlyLearned.length}</span>
          </div>
        </div>

        ${session.newlyLearned.length ? `
          <div class="game-summary-learned">
            <div class="game-summary-learned-label">Synced to Learned (${learned.length} / ${BIASES.length}):</div>
            <div class="game-summary-chips">
              ${session.newlyLearned.map(n => `<span class="game-chip">✓ ${escapeHTML(n)}</span>`).join('')}
            </div>
          </div>
        ` : ''}

        <div class="game-summary-actions">
          <button type="button" class="game-btn game-btn-secondary" id="summaryHubBtn">Back to Missions</button>
          <button type="button" class="game-btn game-btn-primary" id="summaryReplayBtn">
            ${mode === 'daily' ? 'Play Endless Mix' : 'Play Again'}
          </button>
        </div>
      </div>
    `;

    session = null;

    container.querySelector('#summaryHubBtn')?.addEventListener('click', renderGameHub);
    container.querySelector('#summaryReplayBtn')?.addEventListener('click', () => {
      if (mode === 'mission') startMission(modeId);
      else startEndless();
    });
  }

  /* ── Keyboard Shortcuts (Guarded against Overlays & Form Inputs) ── */
  document.addEventListener('keydown', (e) => {
    const gameEl = document.getElementById('gameView');
    if (!gameEl || gameEl.style.display === 'none' || !session) return;

    // Ignore if any modal/overlay is open
    if (
      document.getElementById('cmdOverlay')?.classList.contains('open') ||
      document.getElementById('detailOverlay')?.classList.contains('open') ||
      document.getElementById('progressOverlay')?.classList.contains('open')
    ) {
      return;
    }

    // Ignore when focused in any form input
    const active = document.activeElement;
    if (
      active &&
      (['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName) || active.isContentEditable)
    ) {
      return;
    }

    if (!session.answered && ['1', '2', '3', '4'].includes(e.key)) {
      const idx = Number(e.key) - 1;
      const q = session.queue[session.index];
      if (q && idx < q.options.length && !session.eliminated.has(idx)) {
        e.preventDefault();
        submitAnswer(idx);
      }
    } else if (session.answered && e.key === 'Enter') {
      e.preventDefault();
      advanceQuestion();
    }
  });

  /* ── View Hook & Initialization ── */
  window.onGameViewShow = function () {
    updateSidebarGameBadge();
    if (session) renderGameArena();
    else renderGameHub();
  };

  document.addEventListener('DOMContentLoaded', () => {
    updateSidebarGameBadge();
    if (typeof currentFilter !== 'undefined' && currentFilter === 'game') {
      window.onGameViewShow();
    }
  });
})();
