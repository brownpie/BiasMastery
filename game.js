/* ==========================================
   SCENARIO DETECTIVE GAME ENGINE
   ========================================== */
(function () {
  const GAME_STORAGE_KEY = 'bm_game';
  const BASE_XP = 20;
  const DAILY_BONUS_XP = 50;
  const SPEED_BONUS_MAX = 15;
  const SPEED_WINDOW_MS = 15000;
  const BLITZ_DURATION_SEC = 60;
  const BLITZ_STREAK_BONUS_SEC = 3;
  const MAX_HEARTS = 3;
  const MISSION_LENGTH = 5;

  const RANKS = [
    { minXp: 0,    label: 'Rookie',             emoji: '🌱' },
    { minXp: 150,  label: 'Junior Sleuth',      emoji: '🔍' },
    { minXp: 450,  label: 'Field Investigator', emoji: '⚡' },
    { minXp: 1000, label: 'Lead Analyst',       emoji: '🎯' },
    { minXp: 2000, label: 'Master Detective',   emoji: '🏆' }
  ];

  /* ── Handcrafted Scenarios (Spot, Move, & A/B Showdown + Visual Exhibits) ── */
  const HANDCRAFTED_SCENARIOS = [
    // ── FILTER ──
    {
      biasName: "Hick's Law",
      type: 'spot',
      contextTag: 'Product UI',
      prompt: 'A SaaS pricing page expands from 3 plans to 11 customizable add-on tiers. Traffic stays flat, but checkout completion drops 34% because visitors stall comparing options.',
      exhibit: {
        kind: 'pills',
        label: 'Live Pricing Header · 11 Active Plans',
        items: ['Nano', 'Starter', 'Starter+', 'Core', 'Core Pro', 'Team', 'Team+', 'Growth', 'Scale', 'Scale+', 'Enterprise'],
        footer: 'Conversion: −34% · Avg time on page: 4m 18s (0 clicks)'
      },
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
      prompt: 'Shoppers feel $199 is a bargain when they see this tag, even though they would have hesitated if the tag simply said "$199."',
      exhibit: {
        kind: 'priceTag',
        label: 'Storefront Product Tag',
        item: 'Merino Field Jacket',
        oldPrice: '$480',
        newPrice: '$199',
        badge: 'SAVE 58%'
      },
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
      type: 'ab',
      contextTag: 'Medical Copy · A/B Test',
      prompt: 'Both cards describe the exact same clinical procedure with identical data. Which variant got significantly higher patient approval?',
      variants: [
        {
          tag: 'Variant A',
          headline: '92% Survival Rate',
          body: 'Based on 10,000 tracked procedures, 92 out of 100 patients make a full recovery.',
          cta: 'Approve Procedure'
        },
        {
          tag: 'Variant B',
          headline: '8% Mortality Rate',
          body: 'Based on 10,000 tracked procedures, 8 out of 100 patients do not survive.',
          cta: 'Approve Procedure'
        }
      ],
      answerIndex: 0,
      resultStat: '84% vs 50% approval',
      explanation: 'Identical probabilities trigger opposite emotions depending on whether they are framed as gains (survival) or losses (mortality).'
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
      prompt: 'Almost nobody buys the middle tier below — yet adding it triples sales of the $125 Print + Digital bundle. What bias is at work?',
      exhibit: {
        kind: 'pricing',
        label: 'Magazine Checkout Exhibit',
        tiers: [
          { name: 'Digital Only', price: '$59', sub: 'Web & mobile', highlight: false },
          { name: 'Print Only', price: '$125', sub: 'Paper edition only', highlight: false, dim: true },
          { name: 'Print + Digital', price: '$125', sub: 'Full access bundle', highlight: true }
        ]
      },
      explanation: 'The asymmetrically dominated middle tier (Print Only) exists to make the Print + Digital bundle look like an obvious deal.'
    },
    {
      biasName: 'Von Restorff Effect',
      type: 'spot',
      contextTag: 'Landing Page',
      prompt: 'Eye-tracking shows 80% of visitors fixate on the highlighted middle card below before reading anything else on the page.',
      exhibit: {
        kind: 'pricing',
        label: 'Eye-Tracking Heatmap Exhibit',
        tiers: [
          { name: 'Starter', price: '$12', sub: 'Basic tools', highlight: false },
          { name: 'Pro ★', price: '$29', sub: 'Most popular', highlight: true },
          { name: 'Scale', price: '$79', sub: 'Custom SLA', highlight: false }
        ]
      },
      explanation: 'An item that visually stands out from its uniform surroundings captures attention and is remembered better.'
    },
    {
      biasName: 'Banner Blindness',
      type: 'spot',
      contextTag: 'Web App',
      prompt: 'An announcement strip at the top of an app has used the exact same yellow bar style for two years. When the team posts an urgent migration notice there, 90% of users ignore it.',
      exhibit: {
        kind: 'banner',
        label: 'Top-of-App Strip (Unchanged for 24 months)',
        text: '⚠️ ACTION REQUIRED: Legacy API shuts down Friday — click to migrate',
        meta: 'Click-through rate: 1.4% (90% never noticed it)'
      },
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
      prompt: 'Adding this strip right below the "Add to Cart" button lifted checkout conversion by 18%. Which bias drove the lift?',
      exhibit: {
        kind: 'widget',
        label: 'Checkout Micro-Widget',
        headline: '★★★★★ 4.9 · 4,820 verified reviews',
        subline: '🔥 142 people bought this in the last 24 hours',
        accent: 'green'
      },
      explanation: 'When uncertain, people look to the actions and endorsement of others as a shortcut for trust.'
    },
    {
      biasName: 'Scarcity',
      type: 'spot',
      contextTag: 'Travel Booking',
      prompt: 'Seeing this red callout next to a hotel room you were casually browsing prompts you to book immediately instead of checking other hotels.',
      exhibit: {
        kind: 'widget',
        label: 'Hotel Listing Alert',
        headline: 'Boutique Loft · $219 / night',
        subline: '⏳ Only 1 room left at this price — 9 travelers viewing now',
        accent: 'danger'
      },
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
      type: 'ab',
      contextTag: 'Loyalty Card · A/B Test',
      prompt: 'A car wash tests two loyalty cards that both require 8 paid washes to earn a free wash. Which card got customers to finish significantly faster?',
      variants: [
        {
          tag: 'Variant A',
          headline: '8-Stamp Card (0 / 8)',
          body: '○ ○ ○ ○ ○ ○ ○ ○ — Collect 8 stamps for 1 free wash.',
          cta: '0% started'
        },
        {
          tag: 'Variant B',
          headline: '10-Stamp Card (2 / 10)',
          body: '● ● ○ ○ ○ ○ ○ ○ ○ ○ — First 2 stamps on us! Collect 8 more.',
          cta: '20% head start'
        }
      ],
      answerIndex: 1,
      resultStat: '34% vs 19% completion rate',
      explanation: 'Even though both require 8 washes, feeling 20% closer to the finish line triggers the Goal Gradient Effect and accelerates repeat visits.'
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
      type: 'ab',
      contextTag: 'Landing Page · A/B Test',
      prompt: 'A sleep app tested two testimonial blocks above the fold. Which variant produced a much higher trial signup rate?',
      variants: [
        {
          tag: 'Variant A',
          headline: '“Best sleep app I’ve tried!”',
          body: '— Jordan K., lifestyle creator with 40k followers',
          cta: 'Start Free Trial'
        },
        {
          tag: 'Variant B',
          headline: '“Clinically sound sleep architecture.”',
          body: '— Dr. Elena Vance, Stanford Sleep Neuroscientist · 3 peer-reviewed studies',
          cta: 'Start Free Trial'
        }
      ],
      answerIndex: 1,
      resultStat: '+41% trial signups',
      explanation: 'Authority Bias causes people to trust domain credentials and clinical authority far more than generic social endorsements.'
    },
    {
      biasName: 'Curse of Knowledge',
      type: 'move',
      contextTag: 'Error Messages',
      prompt: 'Non-technical users panic and file support tickets when they see the toast below. How should you rewrite it?',
      exhibit: {
        kind: 'toast',
        label: 'Production Error Toast',
        code: 'ERR_409_STATE',
        message: 'OAuth2 PKCE code_verifier mismatch during token exchange callback.'
      },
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
      type: 'ab',
      contextTag: 'Email Subject Line · A/B Test',
      prompt: 'A B2B newsletter tested two subject lines for the exact same article. Which one earned 3x the open rate?',
      variants: [
        {
          tag: 'Variant A',
          headline: 'Q3 SaaS Pricing Benchmark Report',
          body: 'Read our annual analysis of pricing tiers across 400 software companies.',
          cta: 'Standard summary'
        },
        {
          tag: 'Variant B',
          headline: 'The 1 pricing mistake costing SaaS teams 22% of revenue',
          body: 'Most teams miss this single line on their checkout page…',
          cta: 'Open information gap'
        }
      ],
      answerIndex: 1,
      resultStat: '3.1x email open rate',
      explanation: 'Curiosity Gap highlights a specific slice of missing knowledge, creating an itch readers click to close.'
    },

    // ── TIME ──
    {
      biasName: 'Default Bias',
      type: 'ab',
      contextTag: '401(k) Enrollment · A/B Test',
      prompt: 'An HR team tested two onboarding enrollment designs for the exact same retirement plan. Which produced 91% participation?',
      variants: [
        {
          tag: 'Variant A (Opt-In)',
          headline: '☐ Enroll me in the 401(k) plan',
          body: 'Check this box if you would like to contribute 5% of your paycheck.',
          cta: 'Requires action to join'
        },
        {
          tag: 'Variant B (Opt-Out)',
          headline: '☑ Automatically enrolled (5%)',
          body: 'You are enrolled by default. Uncheck at any time if you prefer to opt out.',
          cta: 'Pre-selected default'
        }
      ],
      answerIndex: 1,
      resultStat: '91% vs 42% participation',
      explanation: 'Default Bias means most people stick with the pre-selected option rather than expending effort to switch.'
    },
    {
      biasName: 'Loss Aversion',
      type: 'ab',
      contextTag: 'Trial Expiration · A/B Test',
      prompt: 'A SaaS app tested two day-12 trial reminder emails. Which one converted twice as many paid subscribers?',
      variants: [
        {
          tag: 'Variant A',
          headline: 'Upgrade today to unlock Pro features',
          body: 'Get unlimited exports, priority support, and custom domains.',
          cta: 'Gain framing'
        },
        {
          tag: 'Variant B',
          headline: 'Your saved workspace & 12 templates expire in 48h',
          body: 'Keep the projects you already built before your trial locks Friday.',
          cta: 'Loss framing'
        }
      ],
      answerIndex: 1,
      resultStat: '2.1x trial-to-paid conversion',
      explanation: 'Loss Aversion: the pain of losing something you already built weighs roughly twice as heavily as gaining new features.'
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
      prompt: 'Readers hit this blocking modal 3 seconds after landing on an article, and bounce rates spike. What is the ethical fix?',
      exhibit: {
        kind: 'modal',
        label: '3-Second Blocking Popup',
        headline: 'WAIT! Subscribe to our Growth Digest',
        primary: 'YES, MAKE ME SMARTER',
        secondary: 'No thanks, I prefer staying uninformed'
      },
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
      type: 'ab',
      contextTag: 'Travel Search · A/B Test',
      prompt: 'Results are cached and ready in 80ms. A travel site tests showing results instantly vs. a 2-second animated scan. Which scored higher on user trust and booking?',
      variants: [
        {
          tag: 'Variant A',
          headline: 'Instant Load (80ms)',
          body: 'Page flashes straight to a list of 40 flight prices with zero transition.',
          cta: 'Fastest raw speed'
        },
        {
          tag: 'Variant B',
          headline: 'Visible Search Progress (2.0s)',
          body: '✓ Scanning 48 airlines… ✓ Comparing 1,240 fares… ✓ Filtering hidden fees…',
          cta: 'Shows work in progress'
        }
      ],
      answerIndex: 1,
      resultStat: '+19% trust & booking intent',
      explanation: 'Labor Illusion: seeing transparent effort behind the scenes makes users value and trust the outcome significantly more.'
    },
    {
      biasName: 'Hyperbolic Discounting',
      type: 'ab',
      contextTag: 'Checkout Promo · A/B Test',
      prompt: 'Shoppers at checkout are offered a choice of reward. Which offer was chosen overwhelmingly more often?',
      variants: [
        {
          tag: 'Variant A',
          headline: '$15 Off Right Now',
          body: 'Applied instantly to today’s cart total.',
          cta: 'Immediate smaller payoff'
        },
        {
          tag: 'Variant B',
          headline: '$25 Store Credit in 90 Days',
          body: 'Larger dollar reward emailed to you in 3 months.',
          cta: 'Delayed larger payoff'
        }
      ],
      answerIndex: 0,
      resultStat: '78% picked instant $15',
      explanation: 'Hyperbolic Discounting causes people to steeply discount future rewards and strongly prefer smaller immediate payoffs.'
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
      prompt: 'Users see this widget at the top of their dashboard and feel a nagging pull to finish the final step so the loop feels closed.',
      exhibit: {
        kind: 'progress',
        label: 'Account Completion Banner',
        title: 'Profile strength: 75%',
        percent: 75,
        subline: 'Add 1 project to reach 100% All-Star status'
      },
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
      prompt: 'Users frequently mistype 16-digit license keys displayed like the exhibit below. What is the simplest improvement?',
      exhibit: {
        kind: 'code',
        label: 'Current License Key Display',
        value: '8F3A9C2D1B4E7A0F',
        meta: 'Error rate on manual entry: 31%'
      },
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
      type: 'ab',
      contextTag: 'Changelog · A/B Test',
      prompt: 'A product team announces a new keyboard command feature in two release-note formats. Which earned 4x more feature adoption?',
      variants: [
        {
          tag: 'Variant A',
          headline: '3-Paragraph Technical Summary',
          body: 'Detailed prose explaining shortcuts, syntax, and workflow benefits.',
          cta: 'Text-only release note'
        },
        {
          tag: 'Variant B',
          headline: 'Annotated 5-Second Visual Preview',
          body: 'One crisp callout graphic showing ⌘K highlighting the exact action.',
          cta: 'Visual-first release note'
        }
      ],
      answerIndex: 1,
      resultStat: '4.0x feature adoption',
      explanation: 'Picture Superiority Effect: visuals are processed faster and recalled far more reliably than text alone.'
    },
    {
      biasName: 'Serial Position Effect',
      type: 'ab',
      contextTag: 'Mobile Nav · A/B Test',
      prompt: 'In a 5-tab mobile bottom bar, you want users to remember and tap "Explore" most often. Which placement wins recall?',
      variants: [
        {
          tag: 'Variant A',
          headline: 'Position #3 (Buried Middle)',
          body: 'Home · Inbox · [Explore] · Saved · Profile',
          cta: 'Middle of sequence'
        },
        {
          tag: 'Variant B',
          headline: 'Position #1 or #5 (Edge Anchor)',
          body: '[Explore] · Inbox · Feed · Saved · Profile',
          cta: 'First / last edge slot'
        }
      ],
      answerIndex: 1,
      resultStat: '+38% recall & tap-through',
      explanation: 'Serial Position Effect: people remember the first (primacy) and last (recency) items in a sequence best while forgetting the middle.'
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
      color: 'var(--accent-text)',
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
      bestBlitz: 0,
      dailyDoneDate: '',
      dailyStreak: 0,
      muted: false,
      completedMissions: {},
      missionStars: {}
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
            : {},
        missionStars:
          parsed && parsed.missionStars && typeof parsed.missionStars === 'object'
            ? parsed.missionStars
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

  /* ── Active Session & Timer State ── */
  let session = null;
  let speedInterval = null;
  let blitzInterval = null;
  let blitzAdvanceTimeout = null;
  let audioCtx = null;

  /* ── Micro Web Audio Synthesizer (Zero-Dependency, Streak-Scaled) ── */
  function getAudioCtx() {
    if (gameState.muted) return null;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch {
      return null;
    }
  }

  function playTone(freq, startOffset, duration, volume, type = 'sine') {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + startOffset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0008, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio errors
    }
  }

  function playGameSound(kind, streak = 1) {
    if (gameState.muted) return;
    if (kind === 'correct') {
      // Pitch ascends cleanly with streak combo
      const semitoneBoost = Math.min(streak - 1, 6);
      const ratio = Math.pow(2, semitoneBoost / 12);
      playTone(440 * ratio, 0, 0.16, 0.055, 'sine');
      playTone(554.37 * ratio, 0.06, 0.24, 0.065, 'sine');
      if (streak >= 3) {
        playTone(659.25 * ratio, 0.12, 0.3, 0.06, 'triangle');
      }
    } else if (kind === 'wrong') {
      playTone(210, 0, 0.14, 0.055, 'triangle');
      playTone(165, 0.09, 0.22, 0.05, 'triangle');
    } else if (kind === 'click') {
      playTone(620, 0, 0.06, 0.03, 'sine');
    } else if (kind === 'tick') {
      playTone(760, 0, 0.05, 0.022, 'sine');
    }
  }

  function toggleMute() {
    gameState.muted = !gameState.muted;
    saveGameState();
    if (!gameState.muted) playGameSound('click');
    if (session) renderGameArena();
    else renderGameHub();
  }

  /* ── Timer Lifecycle Management ── */
  function clearTimers() {
    if (speedInterval) {
      clearInterval(speedInterval);
      speedInterval = null;
    }
    if (blitzInterval) {
      clearInterval(blitzInterval);
      blitzInterval = null;
    }
    if (blitzAdvanceTimeout) {
      clearTimeout(blitzAdvanceTimeout);
      blitzAdvanceTimeout = null;
    }
  }

  function isGameVisible() {
    const el = document.getElementById('gameView');
    return Boolean(el && el.style.display !== 'none');
  }

  function startSpeedBonusTimer() {
    if (speedInterval) {
      clearInterval(speedInterval);
      speedInterval = null;
    }
    if (!session || session.mode === 'blitz' || session.answered) return;

    session.speedRemainingMs = session.speedRemainingMs ?? SPEED_WINDOW_MS;
    let lastTick = performance.now();

    speedInterval = setInterval(() => {
      if (!session || session.answered) {
        clearInterval(speedInterval);
        speedInterval = null;
        return;
      }
      if (!isGameVisible()) {
        lastTick = performance.now();
        return;
      }
      const now = performance.now();
      const dt = now - lastTick;
      lastTick = now;
      session.speedRemainingMs = Math.max(0, session.speedRemainingMs - dt);

      const pct = (session.speedRemainingMs / SPEED_WINDOW_MS) * 100;
      const bonus = Math.ceil((session.speedRemainingMs / SPEED_WINDOW_MS) * SPEED_BONUS_MAX);
      const fill = document.getElementById('gameSpeedFill');
      const label = document.getElementById('gameSpeedLabel');
      const valueEl = document.getElementById('gameSpeedValue');
      if (fill) {
        fill.style.width = `${pct.toFixed(1)}%`;
        fill.classList.toggle('is-low', pct < 25);
      }
      if (bonus > 0 && valueEl) {
        valueEl.textContent = `Fast-Draw +${bonus} XP`;
      } else if (bonus <= 0 && label) {
        label.textContent = 'No rush — take your time';
      }
      if (session.speedRemainingMs <= 0) {
        clearInterval(speedInterval);
        speedInterval = null;
      }
    }, 80);
  }

  function startBlitzTimer() {
    if (blitzInterval) {
      clearInterval(blitzInterval);
      blitzInterval = null;
    }
    if (!session || session.mode !== 'blitz') return;

    let lastTick = performance.now();
    let lastWholeSec = Math.ceil(session.blitzRemainingMs / 1000);

    blitzInterval = setInterval(() => {
      if (!session || session.mode !== 'blitz') {
        clearInterval(blitzInterval);
        blitzInterval = null;
        return;
      }
      if (!isGameVisible()) {
        lastTick = performance.now();
        return;
      }
      const now = performance.now();
      const dt = now - lastTick;
      lastTick = now;
      session.blitzRemainingMs = Math.max(0, session.blitzRemainingMs - dt);

      const wholeSec = Math.ceil(session.blitzRemainingMs / 1000);
      if (wholeSec !== lastWholeSec) {
        lastWholeSec = wholeSec;
        if (wholeSec > 0 && wholeSec <= 5) playGameSound('tick');
      }

      const timerEl = document.getElementById('gameBlitzTimer');
      const secEl = document.getElementById('gameBlitzSec');
      const barEl = document.getElementById('gameSpeedFill');
      if (secEl) secEl.textContent = `${wholeSec}s`;
      if (timerEl) {
        timerEl.classList.toggle('is-urgent', wholeSec <= 10);
      }
      if (barEl) {
        const pct = Math.min(100, (session.blitzRemainingMs / (BLITZ_DURATION_SEC * 1000)) * 100);
        barEl.style.width = `${pct.toFixed(1)}%`;
        barEl.classList.toggle('is-low', wholeSec <= 10);
      }

      if (session.blitzRemainingMs <= 0) {
        clearTimers();
        finishSession(session.correctCount > 0);
      }
    }, 100);
  }

  /* ── Helpers ── */
  function getLocalDateKey(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getYesterdayDateKey() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return getLocalDateKey(d);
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

  function getRankInfo(xp) {
    let idx = 0;
    for (let i = 0; i < RANKS.length; i++) {
      if (xp >= RANKS[i].minXp) idx = i;
    }
    const current = RANKS[idx];
    const next = RANKS[idx + 1] || null;
    const pct = next
      ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
      : 100;
    return { current, next, pct, xpToNext: next ? next.minXp - xp : 0 };
  }

  function getComboLabel(streak) {
    if (streak >= 5) return 'UNSTOPPABLE';
    if (streak >= 3) return 'ON FIRE';
    if (streak >= 2) return 'COMBO';
    return '';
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
      exhibit: scenario.exhibit || null,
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
      exhibit: scenario.exhibit || null,
      options: shuffled,
      answerIndex: shuffled.findIndex(o => o.isCorrect),
      explanation: scenario.explanation
    };
  }

  function buildAbQuestionFromScenario(scenario, bias) {
    const shouldSwap = Math.random() < 0.5;
    const raw = scenario.variants.map((v, idx) => ({
      ...v,
      isCorrect: idx === scenario.answerIndex
    }));
    const ordered = shouldSwap ? [raw[1], raw[0]] : [raw[0], raw[1]];
    // Re-label Variant A / Variant B cleanly after randomizing order
    const labeled = ordered.map((v, i) => ({
      ...v,
      tag: i === 0 ? 'Variant A' : 'Variant B',
      label: v.headline
    }));
    return {
      bias,
      type: 'ab',
      isHandcrafted: true,
      contextTag: scenario.contextTag,
      prompt: scenario.prompt,
      resultStat: scenario.resultStat,
      options: labeled,
      answerIndex: labeled.findIndex(o => o.isCorrect),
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
      exhibit: null,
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
      if (pick.type === 'ab') return buildAbQuestionFromScenario(pick, bias);
      if (pick.type === 'move') return buildMoveQuestionFromScenario(pick, bias);
      return buildSpotQuestionFromScenario(pick, bias);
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

  /* ── Visual Exhibit Renderer ── */
  function renderExhibitHTML(exhibit) {
    if (!exhibit) return '';

    if (exhibit.kind === 'pricing') {
      return `
        <div class="game-exhibit">
          <div class="game-exhibit-bar"><span>EXHIBIT</span><span>${escapeHTML(exhibit.label)}</span></div>
          <div class="game-exhibit-pricing">
            ${exhibit.tiers.map(t => `
              <div class="game-exhibit-tier ${t.highlight ? 'is-featured' : ''} ${t.dim ? 'is-dim' : ''}">
                <div class="game-exhibit-tier-name">${escapeHTML(t.name)}</div>
                <div class="game-exhibit-tier-price">${escapeHTML(t.price)}</div>
                <div class="game-exhibit-tier-sub">${escapeHTML(t.sub)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    if (exhibit.kind === 'priceTag') {
      return `
        <div class="game-exhibit">
          <div class="game-exhibit-bar"><span>EXHIBIT</span><span>${escapeHTML(exhibit.label)}</span></div>
          <div class="game-exhibit-tag">
            <div class="game-exhibit-tag-item">${escapeHTML(exhibit.item)}</div>
            <div class="game-exhibit-tag-prices">
              <span class="game-exhibit-old">${escapeHTML(exhibit.oldPrice)}</span>
              <span class="game-exhibit-new">${escapeHTML(exhibit.newPrice)}</span>
              <span class="game-exhibit-badge">${escapeHTML(exhibit.badge)}</span>
            </div>
          </div>
        </div>
      `;
    }

    if (exhibit.kind === 'pills') {
      return `
        <div class="game-exhibit">
          <div class="game-exhibit-bar"><span>EXHIBIT</span><span>${escapeHTML(exhibit.label)}</span></div>
          <div class="game-exhibit-pills">
            ${exhibit.items.map(item => `<span class="game-exhibit-pill">${escapeHTML(item)}</span>`).join('')}
          </div>
          <div class="game-exhibit-foot">${escapeHTML(exhibit.footer)}</div>
        </div>
      `;
    }

    if (exhibit.kind === 'widget') {
      return `
        <div class="game-exhibit">
          <div class="game-exhibit-bar"><span>EXHIBIT</span><span>${escapeHTML(exhibit.label)}</span></div>
          <div class="game-exhibit-widget is-${exhibit.accent || 'accent'}">
            <div class="game-exhibit-widget-head">${escapeHTML(exhibit.headline)}</div>
            <div class="game-exhibit-widget-sub">${escapeHTML(exhibit.subline)}</div>
          </div>
        </div>
      `;
    }

    if (exhibit.kind === 'banner') {
      return `
        <div class="game-exhibit">
          <div class="game-exhibit-bar"><span>EXHIBIT</span><span>${escapeHTML(exhibit.label)}</span></div>
          <div class="game-exhibit-banner">${escapeHTML(exhibit.text)}</div>
          <div class="game-exhibit-foot">${escapeHTML(exhibit.meta)}</div>
        </div>
      `;
    }

    if (exhibit.kind === 'toast') {
      return `
        <div class="game-exhibit">
          <div class="game-exhibit-bar"><span>EXHIBIT</span><span>${escapeHTML(exhibit.label)}</span></div>
          <div class="game-exhibit-toast">
            <span class="game-exhibit-toast-code">${escapeHTML(exhibit.code)}</span>
            <span>${escapeHTML(exhibit.message)}</span>
          </div>
        </div>
      `;
    }

    if (exhibit.kind === 'modal') {
      return `
        <div class="game-exhibit">
          <div class="game-exhibit-bar"><span>EXHIBIT</span><span>${escapeHTML(exhibit.label)}</span></div>
          <div class="game-exhibit-modal">
            <div class="game-exhibit-modal-title">${escapeHTML(exhibit.headline)}</div>
            <div class="game-exhibit-modal-cta">${escapeHTML(exhibit.primary)}</div>
            <div class="game-exhibit-modal-shame">${escapeHTML(exhibit.secondary)}</div>
          </div>
        </div>
      `;
    }

    if (exhibit.kind === 'progress') {
      return `
        <div class="game-exhibit">
          <div class="game-exhibit-bar"><span>EXHIBIT</span><span>${escapeHTML(exhibit.label)}</span></div>
          <div class="game-exhibit-progress">
            <div class="game-exhibit-progress-row">
              <strong>${escapeHTML(exhibit.title)}</strong>
              <span>${exhibit.percent}%</span>
            </div>
            <div class="game-exhibit-progress-track">
              <div class="game-exhibit-progress-fill" style="width:${exhibit.percent}%"></div>
            </div>
            <div class="game-exhibit-foot">${escapeHTML(exhibit.subline)}</div>
          </div>
        </div>
      `;
    }

    if (exhibit.kind === 'code') {
      return `
        <div class="game-exhibit">
          <div class="game-exhibit-bar"><span>EXHIBIT</span><span>${escapeHTML(exhibit.label)}</span></div>
          <div class="game-exhibit-code">${escapeHTML(exhibit.value)}</div>
          <div class="game-exhibit-foot">${escapeHTML(exhibit.meta)}</div>
        </div>
      `;
    }

    return '';
  }

  /* ── Session Launchers ── */
  function createBaseSession(overrides) {
    clearTimers();
    return {
      mode: 'mission',
      modeId: '',
      title: '',
      queue: [],
      index: 0,
      hearts: MAX_HEARTS,
      maxHearts: MAX_HEARTS,
      streak: 0,
      bestRunStreak: 0,
      sessionXp: 0,
      lastEarnedXp: 0,
      lastSpeedXp: 0,
      correctCount: 0,
      answered: false,
      selectedIndex: -1,
      usedHint: false,
      usedClue: false,
      wagerActive: false,
      eliminated: new Set(),
      results: [], // array of 'correct' | 'wrong' per completed case
      newlyLearned: [],
      isDaily: false,
      speedRemainingMs: SPEED_WINDOW_MS,
      blitzRemainingMs: BLITZ_DURATION_SEC * 1000,
      blitzTimeBonusFlash: false,
      ...overrides
    };
  }

  function startDailyCase() {
    const daily = getDailyScenario();
    const question =
      daily.scenario.type === 'ab'
        ? buildAbQuestionFromScenario(daily.scenario, daily.bias)
        : daily.scenario.type === 'move'
          ? buildMoveQuestionFromScenario(daily.scenario, daily.bias)
          : buildSpotQuestionFromScenario(daily.scenario, daily.bias);

    session = createBaseSession({
      mode: 'daily',
      modeId: 'daily',
      title: 'Daily Case',
      queue: [question],
      hearts: 1,
      maxHearts: 1,
      isDaily: true
    });
    renderGameArena();
    startSpeedBonusTimer();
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
    // Mix question types across the 5 cases so every mission feels varied
    const typeCycle = ['spot', 'ab', 'move', 'spot', 'ab'];
    const queue = selectedBiases.map((bias, i) => {
      const q = buildQuestionForBias(bias, typeCycle[i % typeCycle.length]);
      if (i === MISSION_LENGTH - 1) q.isBoss = true;
      return q;
    });

    session = createBaseSession({
      mode: 'mission',
      modeId: mission.id,
      title: mission.title,
      queue
    });
    renderGameArena();
    startSpeedBonusTimer();
  }

  function nextPoolQuestion(seenNames, preferFast = false) {
    const sourceBiases = preferFast
      ? BIASES.filter(b => HANDCRAFTED_SCENARIOS.some(s => s.biasName === b.name && s.type !== 'move'))
      : BIASES;
    const remaining = sourceBiases.filter(b => !seenNames.has(b.name));
    const pool = remaining.length ? remaining : sourceBiases;
    if (!remaining.length) seenNames.clear();
    const pick = pool[Math.floor(Math.random() * pool.length)];
    seenNames.add(pick.name);

    if (preferFast) {
      const matches = HANDCRAFTED_SCENARIOS.filter(s => s.biasName === pick.name && s.type !== 'move');
      if (matches.length) {
        const sc = matches[Math.floor(Math.random() * matches.length)];
        return sc.type === 'ab'
          ? buildAbQuestionFromScenario(sc, pick)
          : buildSpotQuestionFromScenario(sc, pick);
      }
      return buildDynamicSpotQuestion(pick);
    }

    const cycle = ['spot', 'ab', 'move'];
    return buildQuestionForBias(pick, cycle[seenNames.size % cycle.length]);
  }

  function startEndless() {
    const seen = new Set();
    const firstQ = nextPoolQuestion(seen, false);
    session = createBaseSession({
      mode: 'endless',
      modeId: 'endless',
      title: 'Endless Mix',
      queue: [firstQ],
      endlessSeen: seen
    });
    renderGameArena();
    startSpeedBonusTimer();
  }

  function startBlitz() {
    const seen = new Set();
    const firstQ = nextPoolQuestion(seen, true);
    session = createBaseSession({
      mode: 'blitz',
      modeId: 'blitz',
      title: '60s Blitz',
      queue: [firstQ],
      hearts: 0,
      maxHearts: 0,
      blitzRemainingMs: BLITZ_DURATION_SEC * 1000,
      endlessSeen: seen
    });
    renderGameArena();
    startBlitzTimer();
  }

  /* ── Gameplay Actions ── */
  function useStageClue() {
    if (!session || session.answered || session.usedClue) return;
    session.usedClue = true;
    session.wagerActive = false;
    playGameSound('click');
    renderGameArena();
  }

  function useHint() {
    if (!session || session.answered || session.usedHint) return;
    const q = session.queue[session.index];
    if (q.options.length <= 2) return;
    const wrongIndices = q.options
      .map((_, i) => i)
      .filter(i => i !== q.answerIndex);
    const toEliminate = shuffle(wrongIndices).slice(0, 2);
    session.usedHint = true;
    session.wagerActive = false;
    session.eliminated = new Set(toEliminate);
    playGameSound('click');
    renderGameArena();
  }

  function toggleWager() {
    if (!session || session.answered) return;
    if (session.mode === 'daily' || session.mode === 'blitz') return;
    if (session.hearts < 2 || session.usedHint || session.usedClue) return;
    session.wagerActive = !session.wagerActive;
    playGameSound('click');
    renderGameArena();
  }

  function submitAnswer(choiceIdx) {
    if (!session || session.answered) return;
    if (session.eliminated.has(choiceIdx)) return;

    if (speedInterval) {
      clearInterval(speedInterval);
      speedInterval = null;
    }

    const q = session.queue[session.index];
    const isCorrect = choiceIdx === q.answerIndex;
    session.answered = true;
    session.selectedIndex = choiceIdx;
    session.results.push(isCorrect ? 'correct' : 'wrong');
    session.blitzTimeBonusFlash = false;

    if (isCorrect) {
      session.correctCount += 1;
      session.streak += 1;
      if (session.streak > session.bestRunStreak) session.bestRunStreak = session.streak;

      const mult = 1 + Math.min(session.streak - 1, 4) * 0.25;
      const bossMult = q.isBoss ? 2 : 1;
      const wagerMult = session.wagerActive ? 2 : 1;
      let earned = Math.round(BASE_XP * mult * bossMult * wagerMult);

      // Fast-Draw speed bonus (non-blitz modes)
      let speedXp = 0;
      if (session.mode !== 'blitz' && session.speedRemainingMs > 0) {
        speedXp = Math.ceil((session.speedRemainingMs / SPEED_WINDOW_MS) * SPEED_BONUS_MAX);
        earned += speedXp;
      }

      if (session.usedHint) earned = Math.round(earned * 0.5);
      else if (session.usedClue) earned = Math.round(earned * 0.75);

      const today = getLocalDateKey();
      if (session.isDaily && gameState.dailyDoneDate !== today) {
        earned += DAILY_BONUS_XP;
        const wasYesterday = gameState.dailyDoneDate === getYesterdayDateKey();
        gameState.dailyStreak = wasYesterday ? (gameState.dailyStreak || 0) + 1 : 1;
      }

      // Blitz streak time bonus every 3 consecutive solves
      if (session.mode === 'blitz' && session.streak > 0 && session.streak % 3 === 0) {
        session.blitzRemainingMs = Math.min(
          BLITZ_DURATION_SEC * 1000,
          session.blitzRemainingMs + BLITZ_STREAK_BONUS_SEC * 1000
        );
        session.blitzTimeBonusFlash = true;
      }

      session.sessionXp += earned;
      session.lastEarnedXp = earned;
      session.lastSpeedXp = speedXp;
      gameState.xp += earned;

      if (session.streak > gameState.bestStreak) gameState.bestStreak = session.streak;
      if (session.mode === 'endless' && session.correctCount > gameState.bestEndless) {
        gameState.bestEndless = session.correctCount;
      }
      if (session.mode === 'blitz' && session.correctCount > gameState.bestBlitz) {
        gameState.bestBlitz = session.correctCount;
      }

      if (typeof markBiasLearned === 'function') {
        const added = markBiasLearned(q.bias.name, { silent: true });
        if (added) session.newlyLearned.push(q.bias.name);
      }

      if (session.isDaily) {
        gameState.dailyDoneDate = today;
      }
      saveGameState();
      updateSidebarGameBadge();
      playGameSound('correct', session.streak);
    } else {
      session.streak = 0;
      const heartCost = session.wagerActive ? 2 : 1;
      if (session.maxHearts > 0) {
        session.hearts = Math.max(0, session.hearts - heartCost);
      }
      session.lastEarnedXp = 0;
      session.lastSpeedXp = 0;
      if (session.isDaily) {
        const today = getLocalDateKey();
        if (gameState.dailyDoneDate !== today) {
          gameState.dailyStreak = 0;
          gameState.dailyDoneDate = today;
          saveGameState();
          updateSidebarGameBadge();
        }
      }
      playGameSound('wrong');
    }

    renderGameArena();

    // Blitz mode auto-advances briskly so the sprint stays electric
    if (session.mode === 'blitz' && session.blitzRemainingMs > 0) {
      blitzAdvanceTimeout = setTimeout(() => {
        if (session && session.mode === 'blitz' && session.answered && session.blitzRemainingMs > 0) {
          advanceQuestion();
        }
      }, isCorrect ? 750 : 1250);
    }
  }

  function advanceQuestion() {
    if (!session || !session.answered) return;
    if (blitzAdvanceTimeout) {
      clearTimeout(blitzAdvanceTimeout);
      blitzAdvanceTimeout = null;
    }

    const outOfHearts = session.maxHearts > 0 && session.hearts <= 0;
    if (outOfHearts) {
      finishSession(false);
      return;
    }

    if (session.mode === 'endless' || session.mode === 'blitz') {
      const nextQ = nextPoolQuestion(session.endlessSeen, session.mode === 'blitz');
      session.queue.push(nextQ);
      session.index += 1;
      session.answered = false;
      session.selectedIndex = -1;
      session.usedHint = false;
      session.usedClue = false;
      session.wagerActive = false;
      session.eliminated = new Set();
      session.speedRemainingMs = SPEED_WINDOW_MS;
      session.blitzTimeBonusFlash = false;
      renderGameArena();
      if (session.mode !== 'blitz') startSpeedBonusTimer();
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
    session.usedClue = false;
    session.wagerActive = false;
    session.eliminated = new Set();
    session.speedRemainingMs = SPEED_WINDOW_MS;
    renderGameArena();
    startSpeedBonusTimer();
  }

  function computeMissionStars(correctCount, total) {
    if (correctCount >= total) return 3;
    if (correctCount >= total - 1) return 2;
    return 1;
  }

  function finishSession(won) {
    if (!session) return;
    clearTimers();

    let earnedStars = 0;
    if (won && session.mode === 'mission') {
      gameState.completedMissions[session.modeId] =
        (gameState.completedMissions[session.modeId] || 0) + 1;
      earnedStars = computeMissionStars(session.correctCount, session.queue.length);
      const prevStars = gameState.missionStars[session.modeId] || 0;
      if (earnedStars > prevStars) gameState.missionStars[session.modeId] = earnedStars;
      saveGameState();
    }

    if (won && session.correctCount > 0) {
      if (typeof triggerConfetti === 'function') triggerConfetti();
      if (!gameState.muted && typeof playSuccessSound === 'function') playSuccessSound();
    }
    renderGameSummary(won, earnedStars);
  }

  /* ── Renderers ── */
  function renderStarsHTML(count, max = 3) {
    return Array.from({ length: max }, (_, i) =>
      `<span class="game-star ${i < count ? 'is-lit' : ''}" aria-hidden="true">${i < count ? '★' : '☆'}</span>`
    ).join('');
  }

  function renderGameHub() {
    clearTimers();
    const container = document.getElementById('gameView');
    if (!container) return;

    const rankInfo = getRankInfo(gameState.xp);
    const daily = getDailyScenario();
    const totalCompleted = Object.values(gameState.completedMissions).reduce((a, b) => a + b, 0);
    const dailyTypeLabel =
      daily.scenario.type === 'ab'
        ? 'A/B Showdown'
        : daily.scenario.type === 'move'
          ? 'Pick the Best Move'
          : 'Spot the Bias';

    container.innerHTML = `
      <div class="game-hub">
        <div class="game-hero">
          <div class="game-hero-head">
            <div class="game-hero-text">
              <div class="game-kicker">Scenario Detective</div>
              <h2 class="game-title">Train your bias radar on real-world cases</h2>
              <p class="game-subtitle">Inspect live UI exhibits, call A/B experiment winners, and pick sharp counter-moves. Correct solves sync to your Mastery progress.</p>
            </div>
            <button type="button" class="game-sound-btn" id="gameMuteBtn" aria-label="${gameState.muted ? 'Unmute sound effects' : 'Mute sound effects'}" title="${gameState.muted ? 'Sound off' : 'Sound on'}">
              ${gameState.muted ? '🔇 Muted' : '🔊 Sound'}
            </button>
          </div>

          <div class="game-rank-bar">
            <div class="game-rank-row">
              <span class="game-rank-curr">${rankInfo.current.emoji} <strong>${escapeHTML(rankInfo.current.label)}</strong></span>
              <span class="game-rank-next">
                ${rankInfo.next
                  ? `${rankInfo.xpToNext} XP to ${rankInfo.next.emoji} ${escapeHTML(rankInfo.next.label)}`
                  : 'Max Detective Rank Reached'}
              </span>
            </div>
            <div class="game-rank-track" aria-hidden="true">
              <div class="game-rank-fill" style="width:${rankInfo.pct}%"></div>
            </div>
          </div>

          <div class="game-stats-bar">
            <div class="game-stat">
              <span class="game-stat-label">Total XP</span>
              <span class="game-stat-value">${gameState.xp}</span>
            </div>
            <div class="game-stat">
              <span class="game-stat-label">Best Streak</span>
              <span class="game-stat-value">${gameState.bestStreak}🔥</span>
            </div>
            <div class="game-stat">
              <span class="game-stat-label">Best 60s Blitz</span>
              <span class="game-stat-value">${gameState.bestBlitz} solved</span>
            </div>
            <div class="game-stat">
              <span class="game-stat-label">Missions Cleared</span>
              <span class="game-stat-value">${totalCompleted}</span>
            </div>
          </div>
        </div>

        <div class="game-featured-row is-three">
          <div class="game-daily-card ${daily.done ? 'is-done' : ''}">
            <div class="game-card-top">
              <span class="game-badge game-badge-daily">📅 Daily · ${escapeHTML(daily.today)}</span>
              <span class="game-xp-pill">
                ${daily.done
                  ? `✓ Done${gameState.dailyStreak > 1 ? ` · ${gameState.dailyStreak}d🔥` : ''}`
                  : `+${DAILY_BONUS_XP} Bonus XP`}
              </span>
            </div>
            <h3>${daily.done ? `Solved: ${escapeHTML(daily.bias.name)}` : 'Solve Today’s Mystery Case'}</h3>
            <p>${escapeHTML(daily.scenario.contextTag)} · ${dailyTypeLabel}</p>
            <button type="button" class="game-btn game-btn-primary" id="startDailyBtn">
              ${daily.done ? 'Replay Daily Case' : 'Play Daily Case'}
            </button>
          </div>

          <div class="game-blitz-card">
            <div class="game-card-top">
              <span class="game-badge game-badge-blitz">⚡ 60s Blitz</span>
              <span class="game-xp-pill">Best: ${gameState.bestBlitz}</span>
            </div>
            <h3>Rapid-Fire Bias Sprint</h3>
            <p>60 seconds on the clock. Auto-advancing Spot &amp; A/B cases — hit a 3-streak for +3s bonus time!</p>
            <button type="button" class="game-btn game-btn-blitz" id="startBlitzBtn">Start 60s Blitz</button>
          </div>

          <div class="game-endless-card">
            <div class="game-card-top">
              <span class="game-badge game-badge-endless">♾️ Endless Mix</span>
              <span class="game-xp-pill">Best: ${gameState.bestEndless} solved</span>
            </div>
            <h3>All 106 Biases Survival</h3>
            <p>3 hearts, rising streak multipliers, and 2x Double-Down wagers across the entire library.</p>
            <button type="button" class="game-btn game-btn-secondary" id="startEndlessBtn">Start Endless Run</button>
          </div>
        </div>

        <div class="game-section-header">
          <h3>5-Question Themed Missions</h3>
          <span>Exhibits · A/B Showdowns · 👑 Boss Case Finale (2x XP)</span>
        </div>

        <div class="game-missions-grid">
          ${MISSIONS.map(m => {
            const items = BIASES.filter(m.filter);
            const learnedInPool = items.filter(b => learned.includes(b.name)).length;
            const stars = gameState.missionStars[m.id] || 0;
            const clears = gameState.completedMissions[m.id] || 0;
            return `
              <button type="button" class="game-mission-card" data-mission="${m.id}">
                <div class="game-mission-top">
                  <span class="game-mission-emoji" aria-hidden="true">${m.emoji}</span>
                  <span class="game-mission-stars" aria-label="${stars} of 3 stars">
                    ${clears > 0 ? renderStarsHTML(stars, 3) : '<span class="game-mission-clears">5 cases</span>'}
                  </span>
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

    container.querySelector('#gameMuteBtn')?.addEventListener('click', toggleMute);
    container.querySelector('#startDailyBtn')?.addEventListener('click', startDailyCase);
    container.querySelector('#startBlitzBtn')?.addEventListener('click', startBlitz);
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
    const isBlitz = session.mode === 'blitz';
    const progressLabel =
      session.mode === 'endless' || isBlitz
        ? `Case #${session.index + 1}`
        : `Case ${session.index + 1} of ${session.queue.length}`;

    const heartsHtml = session.maxHearts > 0
      ? Array.from({ length: session.maxHearts }, (_, i) =>
          `<span class="game-heart ${i < session.hearts ? 'is-full' : 'is-empty'}" aria-hidden="true">${i < session.hearts ? '♥' : '♡'}</span>`
        ).join('')
      : '';

    const typeMeta =
      q.type === 'ab'
        ? { label: 'A/B Showdown', cls: 'is-ab' }
        : q.type === 'move'
          ? { label: 'Pick the Best Move', cls: 'is-move' }
          : { label: 'Spot the Bias', cls: 'is-spot' };

    const isCorrect = session.answered && session.selectedIndex === q.answerIndex;
    const comboLabel = getComboLabel(session.streak);
    const canWager =
      !session.answered &&
      !isBlitz &&
      session.mode !== 'daily' &&
      session.hearts >= 2 &&
      !session.usedHint &&
      !session.usedClue;

    const pipsHtml =
      session.mode === 'mission'
        ? `<div class="game-pips" aria-label="Mission progress">
            ${session.queue.map((_, i) => {
              const res = session.results[i];
              let cls = 'game-pip';
              if (res === 'correct') cls += ' is-correct';
              else if (res === 'wrong') cls += ' is-wrong';
              else if (i === session.index) cls += ' is-current';
              if (i === session.queue.length - 1) cls += ' is-boss';
              return `<span class="${cls}"></span>`;
            }).join('')}
          </div>`
        : '';

    const speedPct = isBlitz
      ? Math.min(100, (session.blitzRemainingMs / (BLITZ_DURATION_SEC * 1000)) * 100)
      : Math.min(100, (session.speedRemainingMs / SPEED_WINDOW_MS) * 100);
    const currentSpeedBonus = Math.ceil((session.speedRemainingMs / SPEED_WINDOW_MS) * SPEED_BONUS_MAX);
    const blitzSec = Math.ceil(session.blitzRemainingMs / 1000);

    const optionsHtml = q.type === 'ab'
      ? `
        <div class="game-ab-grid" role="group" aria-label="A/B Variants">
          ${q.options.map((opt, idx) => {
            let cls = 'game-ab-card';
            if (session.answered) {
              if (idx === q.answerIndex) cls += ' is-correct';
              else if (idx === session.selectedIndex) cls += ' is-wrong';
              else cls += ' is-dimmed';
            }
            const letter = idx === 0 ? 'A' : 'B';
            return `
              <button
                type="button"
                class="${cls}"
                data-choice="${idx}"
                ${session.answered ? 'disabled' : ''}
              >
                <div class="game-ab-top">
                  <span class="game-ab-tag">${escapeHTML(opt.tag)}</span>
                  <span class="game-option-key">${letter}</span>
                </div>
                <div class="game-ab-headline">${escapeHTML(opt.headline)}</div>
                <p class="game-ab-body">${escapeHTML(opt.body)}</p>
                <div class="game-ab-cta">${escapeHTML(opt.cta)}</div>
                ${session.answered && idx === q.answerIndex && q.resultStat
                  ? `<div class="game-ab-winner-pill">🏆 Winner · ${escapeHTML(q.resultStat)}</div>`
                  : ''}
              </button>
            `;
          }).join('')}
        </div>
      `
      : `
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
      `;

    container.innerHTML = `
      <div class="game-arena ${session.wagerActive ? 'is-wager-active' : ''}">
        <div class="game-arena-top">
          <button type="button" class="game-back-btn" id="gameExitBtn">← Missions</button>
          <div class="game-arena-meta">
            <span class="game-arena-title">${escapeHTML(session.title)}</span>
            <span class="game-arena-sep">·</span>
            <span class="game-arena-progress">${progressLabel}</span>
            ${pipsHtml}
          </div>
          <div class="game-hud">
            ${isBlitz ? `<span class="game-blitz-timer ${blitzSec <= 10 ? 'is-urgent' : ''}" id="gameBlitzTimer">⏱️ <span id="gameBlitzSec">${blitzSec}s</span></span>` : ''}
            ${session.blitzTimeBonusFlash ? `<span class="game-time-pop">+${BLITZ_STREAK_BONUS_SEC}s!</span>` : ''}
            <span class="game-hud-streak ${session.streak >= 2 ? 'is-hot' : ''}" title="Current streak">
              ${session.streak}🔥${comboLabel ? ` <span class="game-combo-tag">${comboLabel}</span>` : ''}
            </span>
            <span class="game-hud-xp">
              +${session.sessionXp} XP
              ${session.answered && isCorrect && session.lastEarnedXp > 0
                ? `<span class="game-xp-pop" aria-hidden="true">+${session.lastEarnedXp}</span>`
                : ''}
            </span>
            ${heartsHtml ? `<span class="game-hearts" aria-label="${session.hearts} of ${session.maxHearts} hearts remaining">${heartsHtml}</span>` : ''}
            <button type="button" class="game-sound-icon-btn" id="gameMuteBtn" aria-label="${gameState.muted ? 'Unmute sound' : 'Mute sound'}" title="${gameState.muted ? 'Sound off' : 'Sound on'}">
              ${gameState.muted ? '🔇' : '🔊'}
            </button>
          </div>
        </div>

        <div class="game-speed-wrap">
          <div class="game-speed-track">
            <div class="game-speed-fill ${isBlitz ? 'is-blitz' : ''} ${speedPct < 25 ? 'is-low' : ''}" id="gameSpeedFill" style="width:${speedPct.toFixed(1)}%"></div>
          </div>
          ${!isBlitz && !session.answered ? `
            <span class="game-speed-label" id="gameSpeedLabel">
              ${currentSpeedBonus > 0 ? `⚡ <span id="gameSpeedValue">Fast-Draw +${currentSpeedBonus} XP</span>` : 'No rush — take your time'}
            </span>
          ` : ''}
        </div>

        <div class="game-case-card ${q.isBoss ? 'is-boss-case' : ''}">
          <div class="game-case-tags">
            ${q.isBoss ? `<span class="game-type-pill is-boss">👑 Boss Case · 2x XP</span>` : ''}
            <span class="game-type-pill ${typeMeta.cls}">${typeMeta.label}</span>
            <span class="game-context-pill">${escapeHTML(q.contextTag)}</span>
            ${session.wagerActive ? `<span class="game-type-pill is-wager">🎲 2x Stake Active</span>` : ''}
          </div>
          <p class="game-case-prompt">${escapeHTML(q.prompt)}</p>
          ${renderExhibitHTML(q.exhibit)}
          ${session.usedClue && !session.answered ? `
            <div class="game-clue-box">
              <strong>🔎 Detective Clue:</strong> Stage is <span style="color:${stage ? stage.color : 'var(--accent-text)'}">${stage ? stage.label : 'Unknown'}</span> — <em>${escapeHTML(maskBiasName(q.bias.oneliner, q.bias.name))}</em>
            </div>
          ` : ''}
        </div>

        ${optionsHtml}

        ${!session.answered ? `
          <div class="game-arena-actions">
            <div class="game-lifelines">
              ${!isBlitz ? `
                <button type="button" class="game-hint-btn" id="gameClueBtn" ${session.usedClue ? 'disabled' : ''}>
                  ${session.usedClue ? '🔎 Clue Used (−25% XP)' : '🔎 Stage Clue (−25% XP)'}
                </button>
              ` : ''}
              ${!isBlitz && q.options.length > 2 ? `
                <button type="button" class="game-hint-btn" id="gameHintBtn" ${session.usedHint ? 'disabled' : ''}>
                  ${session.usedHint ? '✂️ 50/50 Used (½ XP)' : '✂️ 50/50 (½ XP)'}
                </button>
              ` : ''}
              ${!isBlitz && session.mode !== 'daily' ? `
                <button type="button" class="game-wager-btn ${session.wagerActive ? 'is-on' : ''}" id="gameWagerBtn" ${!canWager ? 'disabled' : ''} title="Double XP if right, lose 2 hearts if wrong">
                  ${session.wagerActive ? '🎲 2x Stake ON (Risk 2♥)' : '🎲 Double Down (2x XP)'}
                </button>
              ` : ''}
            </div>
            <span class="game-kbd-hint">
              ${q.type === 'ab'
                ? 'Press <kbd>A</kbd> / <kbd>B</kbd> or <kbd>1</kbd>–<kbd>2</kbd>'
                : 'Press <kbd>1</kbd>–<kbd>4</kbd> to answer'}
            </span>
          </div>
        ` : `
          <div class="game-debrief ${isCorrect ? 'is-correct' : 'is-wrong'}">
            <div class="game-debrief-head">
              <div class="game-debrief-verdict">
                ${isCorrect
                  ? `✓ Case Solved! ${q.type === 'ab' ? `(${q.bias.emoji} ${escapeHTML(q.bias.name)})` : ''} <span class="game-earned-xp">+${session.lastEarnedXp} XP${session.lastSpeedXp > 0 ? ` (incl. +${session.lastSpeedXp} ⚡)` : ''}</span>`
                  : `✕ Missed — Target: ${q.bias.emoji} ${escapeHTML(q.bias.name)}`}
              </div>
              <span class="game-debrief-stage" style="color:${stage ? stage.color : 'var(--t-2)'}">
                ${stage ? stage.label : ''}
              </span>
            </div>
            <p class="game-debrief-why">${escapeHTML(q.explanation)}</p>
            ${!isBlitz ? `
              <div class="game-debrief-cheat">
                <strong>Cheat sheet:</strong> ${escapeHTML(q.bias.cheat)}
              </div>
              <div class="game-debrief-actions">
                <button type="button" class="game-btn game-btn-secondary" id="gameInspectBtn">
                  Inspect Bias Card
                </button>
                <button type="button" class="game-btn game-btn-primary" id="gameNextBtn">
                  ${session.maxHearts > 0 && session.hearts <= 0
                    ? 'View Summary →'
                    : session.mode !== 'endless' && session.index + 1 >= session.queue.length
                      ? 'Finish Mission →'
                      : 'Next Case →'}
                </button>
              </div>
            ` : `
              <div class="game-blitz-auto-note">Next case loading… <button type="button" class="game-inline-next" id="gameNextBtn">Skip →</button></div>
            `}
          </div>
        `}
      </div>
    `;

    container.querySelector('#gameExitBtn')?.addEventListener('click', () => {
      clearTimers();
      session = null;
      renderGameHub();
    });
    container.querySelector('#gameMuteBtn')?.addEventListener('click', toggleMute);
    container.querySelector('#gameClueBtn')?.addEventListener('click', useStageClue);
    container.querySelector('#gameHintBtn')?.addEventListener('click', useHint);
    container.querySelector('#gameWagerBtn')?.addEventListener('click', toggleWager);
    container.querySelectorAll('.game-option, .game-ab-card').forEach(btn => {
      btn.addEventListener('click', () => submitAnswer(Number(btn.dataset.choice)));
    });
    container.querySelector('#gameInspectBtn')?.addEventListener('click', () => {
      if (typeof openDetail === 'function') openDetail(q.bias);
    });
    container.querySelector('#gameNextBtn')?.addEventListener('click', advanceQuestion);
  }

  function renderGameSummary(won, earnedStars = 0) {
    const container = document.getElementById('gameView');
    if (!container || !session) return;

    const totalAttempted =
      session.mode === 'endless' || session.mode === 'blitz'
        ? session.results.length
        : session.queue.length;
    const accuracy = totalAttempted ? Math.round((session.correctCount / totalAttempted) * 100) : 0;
    const modeId = session.modeId;
    const mode = session.mode;
    const titleText =
      mode === 'blitz'
        ? `Time’s Up — ${session.correctCount} Cases Solved!`
        : won
          ? `${escapeHTML(session.title)} Complete!`
          : 'Out of Hearts — Case Closed';

    container.innerHTML = `
      <div class="game-summary">
        <div class="game-summary-emoji" aria-hidden="true">${mode === 'blitz' ? '⚡' : won ? '🏆' : '🕵️'}</div>
        ${earnedStars > 0 ? `<div class="game-summary-stars" aria-label="Earned ${earnedStars} of 3 stars">${renderStarsHTML(earnedStars, 3)}</div>` : ''}
        <h2>${titleText}</h2>
        <p class="game-summary-sub">
          ${mode === 'blitz'
            ? `Peak combo: ${session.bestRunStreak}🔥. Your best 60s Blitz record is ${gameState.bestBlitz} solved.`
            : won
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
            <span class="game-stat-label">Peak Streak</span>
            <span class="game-stat-value">${session.bestRunStreak}🔥</span>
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
            ${mode === 'daily' ? 'Try 60s Blitz ⚡' : 'Play Again'}
          </button>
        </div>
      </div>
    `;

    session = null;

    container.querySelector('#summaryHubBtn')?.addEventListener('click', renderGameHub);
    container.querySelector('#summaryReplayBtn')?.addEventListener('click', () => {
      if (mode === 'mission') startMission(modeId);
      else if (mode === 'blitz' || mode === 'daily') startBlitz();
      else startEndless();
    });
  }

  /* ── Keyboard Shortcuts (Guarded against Overlays & Form Inputs) ── */
  document.addEventListener('keydown', (e) => {
    if (!isGameVisible() || !session) return;

    if (
      document.getElementById('cmdOverlay')?.classList.contains('open') ||
      document.getElementById('detailOverlay')?.classList.contains('open') ||
      document.getElementById('progressOverlay')?.classList.contains('open')
    ) {
      return;
    }

    const active = document.activeElement;
    if (
      active &&
      (['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName) || active.isContentEditable)
    ) {
      return;
    }

    const q = session.queue[session.index];
    if (!session.answered) {
      if (['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (q && idx < q.options.length && !session.eliminated.has(idx)) {
          e.preventDefault();
          submitAnswer(idx);
        }
      } else if (q && q.type === 'ab' && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        submitAnswer(0);
      } else if (q && q.type === 'ab' && (e.key === 'b' || e.key === 'B')) {
        e.preventDefault();
        submitAnswer(1);
      } else if (e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        toggleWager();
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      advanceQuestion();
    }
  });

  /* ── View Hook & Initialization ── */
  window.onGameViewShow = function () {
    updateSidebarGameBadge();
    if (session) {
      renderGameArena();
      if (session.mode === 'blitz') startBlitzTimer();
      else startSpeedBonusTimer();
    } else {
      renderGameHub();
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    updateSidebarGameBadge();
    if (typeof currentFilter !== 'undefined' && currentFilter === 'game') {
      window.onGameViewShow();
    }
  });
})();
