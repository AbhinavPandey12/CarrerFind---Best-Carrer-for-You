export interface AssessmentAnswerState {
  // 21 Unique, Insightful Dimensions
  technicalOrientation: number | number[] | 'not_clear'; // Q1: 1 (Human/Creative) to 9 (Deep Software & AI)
  workMode: string | string[] | 'not_clear'; // Q2: 'remote' | 'hybrid' | 'onsite' | 'field'
  outputMedium?: number | number[] | 'not_clear'; // Q3: 9 (Digital Software) | 7 (Physical Builds) | 5 (Human Performance/Art) | 2 (Sovereign/Public)
  financialStrategy?: number | number[] | 'not_clear'; // Q4: 10 (High-risk equity/royalties) | 8 (Elite Corporate) | 4 (Sovereign PSU/Gov Pension) | 2 (Fair Wage)
  mathAnalyticalAptitude: number | number[] | 'not_clear'; // Q5: 1 (Little/No Math) to 9 (Advanced Math/Algorithms)
  ambiguityTolerance: number | number[] | 'not_clear'; // Q6: 1 (Strict SOPs/Checklists) to 9 (Invent from scratch)
  leadershipScope?: number | number[] | 'not_clear'; // Q7: 9 (Executive Command) | 7 (Brand/Creative Direction) | 5 (Coaching/Mentoring) | 2 (Solo Craft)
  helpingAndHumanImpact: number | number[] | 'not_clear'; // Q8: 1 (Commercial/Tech) to 10 (Clinical Healing)
  creativeDesignAptitude: number | number[] | 'not_clear'; // Q9: 9 (Cinematic/Runway) | 7 (Brand/Campaigns) | 5 (UX/Design) | 2 (Logic)
  physicalDexterityTacticalCraft: number | number[] | 'not_clear'; // Q10: 9 (Athletics/Modeling/Tactical) | 7 (Industrial Craft) | 4 (Active) | 2 (Desk)
  technicalPracticalBalance?: number | number[] | 'not_clear'; // Q11: 1 (100% Practical) | 3 (30% Tech / 70% Practical) | 6 (60% Tech / 40% Practical) | 7 (70% Tech / 30% Practical) | 9 (100% Technical)
  governanceLawPublicService: number | number[] | 'not_clear'; // Q12: 10 (Civil Services/Defence) | 8 (PSUs/Railways) | 6 (Law) | 2 (Private)
  continuousLearning: number | number[] | 'not_clear'; // Q13: 1 (Timeless Craft) to 9 (Fast Tech Shift)
  feedbackHorizon?: number | number[] | 'not_clear'; // Q14: 9 (Immediate Real-Time Live) | 7 (Monthly Sprints/Campaigns) | 5 (Medium) | 2 (Multi-Year Legacy)
  publicVisibility?: number | number[] | 'not_clear'; // Q15: 9 (Center Stage/Screen/Runway) | 7 (Brand Figurehead/Civil Leader) | 5 (Peer) | 2 (Backstage)
  pressureDynamics?: number | number[] | 'not_clear'; // Q16: 9 (Live Crisis/Audience) | 7 (Campaign Deadlines) | 4 (Steady Cadence) | 2 (Calm)
  lifestylePainPoints: string[]; // Q17: Pain points to avoid (multi-select)
  existingSkills: string[]; // Q18: Current skills (multi-select)
  preferredIndustries: string[]; // Q19: Target sectors (multi-select)
  coreLifeDriver?: number | number[] | 'not_clear'; // Q20: 10 (Sovereign Nation-Building) | 8 (Brand Commercial) | 6 (Artistic Truth) | 4 (Social/Healing)
  nonNegotiables?: string[]; // Q21: Dealbreakers & priorities (multi-select)

  // Backward-compatibility aliases for legacy fields
  workLifeBalanceTolerance?: number | number[] | 'not_clear';
  salaryPriority?: number | number[] | 'not_clear';
  leadershipPeopleAptitude?: number | number[] | 'not_clear';
  financialRiskAppetite?: number | number[] | 'not_clear';
  socialInteractionPreference?: number | number[] | 'not_clear';
  emotionalResilienceUnderPressure?: number | number[] | 'not_clear';
  missionDrivenOrientation?: number | number[] | 'not_clear';
}

export interface RecommendedCareerResult {
  careerSlug: string;
  title: string;
  category: string;
  compatibilityScore: number;
  whyMatch: string;
  possessedSkills: string[];
  missingSkills: string[];
  learningDifficulty: number;
  entryJobDifficulty: number;
  entrySalaryMin: number;
  entrySalaryMax: number;
  midSalaryMin: number;
  midSalaryMax: number;
  seniorSalaryMin: number;
  seniorSalaryMax: number;
  workLifeBalance: number;
  futureDemandOutlook: string;
  internationalOpportunities: string;
  disadvantages: string[];
  iconName: string;
}

export type FitCategory = 'Excellent Fit' | 'Good Fit' | 'Moderate Fit' | 'Low Fit';

export interface CareerSuitabilityEntry extends RecommendedCareerResult {
  rank: number;
  fitCategory: FitCategory;
  scoreOutOf10: number;
  fitExplanation: string;
}

export interface UserCharacteristicDimension {
  dimension: string;
  score: number; // 0 to 10
  fullMark: number;
  level: string; // 'Exceptional' | 'Strong' | 'Moderate' | 'Developing'
  description: string;
}

export interface UserRadarDimensions {
  technicalAptitude: number;
  businessOrientation: number;
  analyticalThinking: number;
  creativity: number;
  leadership: number;
  communication: number;
  problemSolving: number;
  practicalOrientation: number;
  riskTolerance: number;
  peopleInteraction: number;
}

export interface PersonalCharacteristicsReview {
  summaryParagraph: string;
  keyStrengths: string[];
  workStyleTraits: string[];
  professionalInclinations: string[];
  technicalPracticalBalance: string;
  workEnvironmentPreference: string;
  coreDrives: string[];
  thingsToAvoid: string[];
  radarDimensions?: UserRadarDimensions;
  characteristicsList?: UserCharacteristicDimension[];
}

export const ASSESSMENT_QUESTIONS = [
  {
    id: 'technicalOrientation',
    step: 1,
    category: 'Technical & Software Depth',
    title: 'How much do you want your daily work to involve technical, software, or engineering systems?',
    description: 'Think about what you enjoy spending most of your time doing. Choose the option that best reflects your preferences and strengths.',
    options: [
      { label: 'Software, Coding & Artificial Intelligence', value: 9, description: 'Building software applications, writing code, designing web platforms, or developing artificial intelligence systems.' },
      { label: 'Physical Machines & Infrastructure Engineering', value: 7, description: 'Designing, building, or maintaining physical equipment, electronics, industrial machines, buildings, and infrastructure.' },
      { label: 'Technology Planning & Product Management', value: 5, description: 'Guiding what technology products should do, coordinating project goals, and connecting business needs with technical teams without coding yourself.' },
      { label: 'People, Creative Arts & Public Service', value: 2, description: 'Working primarily with people, healthcare, creative arts, media, athletics, legal guidance, or community public service.' },
      { label: 'Not Sure / Open to Both', value: 'not_clear', description: 'I want to explore a combination of technical and non-technical career pathways.' },
    ],
  },
  {
    id: 'workMode',
    step: 2,
    category: 'Work Environment & Setting',
    title: 'What type of daily physical work environment do you prefer?',
    description: 'Consider where you feel most productive, comfortable, and focused during a regular work week.',
    options: [
      { label: 'Fully Remote (Work from Home or Anywhere)', value: 'remote', description: 'Working entirely from home or any location using your computer and internet, with no required office commute.' },
      { label: 'Hybrid (Mix of Office and Remote)', value: 'hybrid', description: 'Spending 2 to 3 days in a shared workplace collaborating with team members and 2 to 3 days working quietly from home.' },
      { label: 'Full-Time On-Site Office or Corporate Workplace', value: 'onsite', description: 'Working on-site every day in a designated corporate office, design studio, clinic, or organization headquarters.' },
      { label: 'Active Fieldwork or On-Site Physical Setting', value: 'field', description: 'Working on your feet across dynamic environments such as factories, construction sites, hospitals, client locations, or outdoors.' },
      { label: 'Not Sure / Adaptable to Any Setting', value: 'not_clear', description: 'I am flexible and comfortable working in any physical environment.' },
    ],
  },
  {
    id: 'outputMedium',
    step: 3,
    category: 'Work Outcomes & Deliverables',
    title: 'At the end of a successful workday, what kind of tangible result would make you feel most proud and satisfied?',
    description: 'Think about what you would be most proud to point to at the end of a project as something you helped create.',
    options: [
      { label: 'Digital Software & Applications', value: 9, description: 'Websites, mobile apps, digital services, databases, or AI systems that people interact with on screens.' },
      { label: 'Physical Builds & Real-World Hardware', value: 7, description: 'Tangible physical items you can touch, like buildings, clean energy installations, industrial machinery, or electronic devices.' },
      { label: 'Creative Content, Media & Live Performance', value: 5, description: 'Video entertainment, dramatic performances, fashion presentations, published writing, or artistic design work.' },
      { label: 'Public Policies, Services & Community Welfare', value: 2, description: 'Measurable improvements in public transportation, community healthcare, government administration, or legal protections for citizens.' },
      { label: 'Not Sure / Multiple Formats', value: 'not_clear', description: 'I find several different types of work outcomes equally rewarding and meaningful.' },
    ],
  },
  {
    id: 'financialStrategy',
    step: 4,
    category: 'Income Model & Financial Strategy',
    title: 'Which income and financial model best matches your personal career goals?',
    description: 'Different professions build wealth in distinct ways. Select the financial model that best fits your appetite for risk and long-term security.',
    options: [
      { label: 'High-Risk with High Earning Upside', value: 10, description: 'Higher initial uncertainty in exchange for the potential to earn significantly more through business equity, stock options, royalties, or large bonuses.' },
      { label: 'High Corporate Salary & Regular Bonuses', value: 8, description: 'A consistently strong base salary at established companies, supplemented by predictable annual performance bonuses.' },
      { label: 'Guaranteed Government Pay & Lifetime Security', value: 4, description: 'Stable, predictable public-sector pay scales with comprehensive benefits, retirement pensions, and strong long-term job security.' },
      { label: 'Steady Living Wage with Low Stress', value: 2, description: 'A dependable, comfortable monthly income that covers your needs while keeping work hours and financial pressure low.' },
      { label: 'Not Sure / Still Evaluating', value: 'not_clear', description: 'I am still deciding how to balance high earning potential against job stability and risk.' },
    ],
  },
  {
    id: 'mathAnalyticalAptitude',
    step: 5,
    category: 'Quantitative & Analytical Rigor',
    title: 'How much mathematics, data analysis, and quantitative modeling do you want in your daily work?',
    description: 'Be honest about your comfort and interest in working with numbers, formulas, calculations, and analytical problem-solving.',
    options: [
      { label: 'Advanced Mathematics & Statistical Modeling', value: 9, description: 'Solving complex equations, applying statistical formulas, building financial models, or working with mathematical algorithms regularly.' },
      { label: 'Practical Business Math & Data Spreadsheets', value: 7, description: 'Analyzing performance metrics, interpreting charts and graphs, tracking budgets, and working comfortably with spreadsheets.' },
      { label: 'Everyday Logic & Practical Reasoning', value: 5, description: 'Using step-by-step reasoning, basic arithmetic, and common sense to make good decisions without heavy math.' },
      { label: 'Minimal to No Mathematics Required', value: 2, description: 'Focusing primarily on verbal communication, interpersonal interaction, creative expression, human care, or physical activity.' },
      { label: 'Not Sure / Open to Basic Math', value: 'not_clear', description: 'I can handle everyday math but want to explore different career paths before deciding.' },
    ],
  },
  {
    id: 'ambiguityTolerance',
    step: 6,
    category: 'Structure vs. Open Ambiguity',
    title: 'How comfortable are you working with unclear directions versus strict rules and safety protocols?',
    description: 'Some roles require figuring out solutions with no instruction manual, while others rely on established checklists and safety guidelines.',
    options: [
      { label: 'High Freedom — Inventing Solutions from Scratch', value: 9, description: 'Figuring out what to do when there is no established playbook, experimenting with new approaches, and creating solutions from scratch.' },
      { label: 'Clear Goals with Freedom in Your Method', value: 6, description: 'You are given a specific objective to reach, but you have the flexibility to choose the best way to get there.' },
      { label: 'Structured Guidelines & Proven Procedures', value: 4, description: 'Following established company processes, proven templates, and clear supervisor guidance with predictable expectations.' },
      { label: 'Strict Safety Checklists & Exact Protocols', value: 2, description: 'Following exact, mandatory safety rules and regulations where mistakes must be prevented (e.g., healthcare, aviation, railways).' },
      { label: 'Not Sure / Adaptable', value: 'not_clear', description: 'I can work comfortably in both flexible, creative settings and structured, rule-guided environments.' },
    ],
  },
  {
    id: 'leadershipScope',
    step: 7,
    category: 'Leadership & Influence Scope',
    title: 'How do you most prefer to contribute within an organization — leading others or working independently?',
    description: 'Think about whether you are energized by directing teams, guiding creative vision, helping individuals, or focusing on your own craft.',
    options: [
      { label: 'Leading Large Teams & Departments', value: 9, description: 'Setting direction for large groups, making executive decisions, and taking responsibility for entire team or organizational outcomes.' },
      { label: 'Guiding Creative, Brand or Strategic Direction', value: 7, description: 'Defining the vision, strategy, or creative style of projects and campaigns without directly managing many direct reports day-to-day.' },
      { label: 'Coaching, Teaching & Personal Mentoring', value: 5, description: 'Helping individuals learn and grow through one-on-one coaching, instruction, personal guidance, or training.' },
      { label: 'Independent Specialist Focus', value: 2, description: 'Concentrating on your own individual technical, creative, or analytical craft without managing or supervising others.' },
      { label: 'Not Sure / Open to Both', value: 'not_clear', description: 'I am happy to lead others or focus on independent specialist work depending on the role.' },
    ],
  },
  {
    id: 'helpingAndHumanImpact',
    step: 8,
    category: 'Human Care & Social Welfare',
    title: 'How central is direct human care and personal impact in the work you want to do?',
    description: 'Consider how important it is that your daily efforts directly help, heal, or support individual human beings face-to-face.',
    options: [
      { label: 'Direct Clinical Care & Patient Healing', value: 10, description: 'Diagnosing health issues, providing medical treatment, nursing patients, or responding to healthcare emergencies directly.' },
      { label: 'Teaching, Counseling & Personal Development', value: 7, description: 'Educating students, counseling individuals, coaching fitness, or helping people overcome personal challenges.' },
      { label: 'Community Welfare & Public Service', value: 5, description: 'Improving public transit, community infrastructure, civic services, or social welfare programs that benefit the wider public.' },
      { label: 'Indirect Impact via Products, Tech or Commercial Systems', value: 2, description: 'Building software, consumer products, businesses, or entertainment where the benefit to people happens through technology or commerce.' },
      { label: 'Not Sure / Open to Both', value: 'not_clear', description: 'I care about making a positive difference, whether through direct personal service or through products and systems.' },
    ],
  },
  {
    id: 'creativeDesignAptitude',
    step: 9,
    category: 'Creative Expression & Brand Storytelling',
    title: 'How drawn are you to artistic expression, visual design, or storytelling in your career?',
    description: 'Think about how much visual aesthetics, narrative communication, or creative presentation matter to your work satisfaction.',
    options: [
      { label: 'Performing Arts, Modeling & Screen Expression', value: 9, description: 'Expressing emotion and presence on camera, performing on stage, walking fashion runways, or creating dramatic performances.' },
      { label: 'Brand Storytelling & Creative Marketing', value: 7, description: 'Developing advertising campaigns, brand identities, media narratives, and compelling content that connects with audiences.' },
      { label: 'Practical Design & User Experience', value: 5, description: 'Designing practical, user-friendly digital apps, websites, physical products, architecture, or everyday spaces.' },
      { label: 'Objective Facts, Law & Technical Science', value: 2, description: 'Focusing primarily on objective data, engineering specifications, legal rules, or financial precision rather than artistic design.' },
      { label: 'Not Sure / Exploring Both', value: 'not_clear', description: 'I enjoy visual creativity but also appreciate structured, logical problem-solving.' },
    ],
  },
  {
    id: 'physicalDexterityTacticalCraft',
    step: 10,
    category: 'Physical Mastery & Tactical Presence',
    title: 'How much physical movement, athletic stamina, or hands-on dexterity do you want in your job?',
    description: 'Some careers require athletic conditioning, physical poise, or operating machinery, while others are primarily desk-based mental work.',
    options: [
      { label: 'High Athleticism & Physical Performance', value: 9, description: 'Professional sports, athletic fitness coaching, runway modeling, dance, or physical performance demanding peak conditioning.' },
      { label: 'Hands-On Technical & Industrial Operations', value: 7, description: 'Operating machinery, repairing physical equipment, installing systems, culinary cooking, or active construction work.' },
      { label: 'Active Daily Movement Across Locations', value: 4, description: 'Moving around frequently — inspecting job sites, visiting clients, walking hospital wards, or traveling between facilities.' },
      { label: 'Desk-Based Computer & Analytical Work', value: 2, description: 'Comfortably seated at a workstation for most of the day, researching, writing, coding, designing, or analyzing data.' },
      { label: 'Not Sure / Adaptable to Either', value: 'not_clear', description: 'I can easily adapt to both desk-based roles and physically active environments.' },
    ],
  },
  {
    id: 'technicalPracticalBalance',
    step: 11,
    category: 'Technical vs. Practical Work Balance',
    title: 'How much technical and practical work would you prefer in your job?',
    description: 'Technical work involves software development, programming, engineering design, and analysis. Practical work involves hands-on activities, fieldwork, operating equipment, and working with physical systems.',
    options: [
      { label: '100% Practical', value: 1, description: 'I prefer hands-on activities, fieldwork, operating equipment, implementation, and working directly with physical systems.' },
      { label: '100% Technical', value: 9, description: 'I prefer software development, programming, engineering design, technical analysis, and solving problems using technology.' },
      { label: '70% Technical – 30% Practical', value: 7, description: 'I prefer predominantly technical work, with some hands-on implementation and practical activities.' },
      { label: '60% Technical – 40% Practical', value: 6, description: 'I prefer a relatively balanced role, with slightly more technical work than practical activities.' },
      { label: '30% Technical – 70% Practical', value: 3, description: 'I prefer predominantly practical, hands-on work, with some technical analysis and problem-solving.' },
      { label: 'Not Sure / Still Evaluating', value: 'not_clear', description: 'I am open to different combinations and have not decided on my preferred balance yet.' },
    ],
  },
  {
    id: 'governanceLawPublicService',
    step: 12,
    category: 'Sovereign Service & Public Sector',
    title: 'How strongly are you drawn to government institutions, public sector enterprises, or legal administration?',
    description: 'Consider whether serving national public institutions with state authority appeals to you, or whether you prefer private and commercial businesses.',
    options: [
      { label: 'Civil Services, Police & Armed Forces', value: 10, description: 'Serving the country through civil administration (IAS, IPS, IFS), law enforcement, border security, or national defense.' },
      { label: 'Public Sector Enterprises (PSUs) & Indian Railways', value: 8, description: 'Managing operations in state-owned energy corporations (ONGC, IOCL, NTPC) or nationwide railway logistics networks.' },
      { label: 'Legal Practice, Courts & Judicial Services', value: 6, description: 'Practicing law in courts, managing corporate legal compliance, dispute resolution, or judicial service.' },
      { label: 'Private Industry, Startups & Commercial Enterprises', value: 2, description: 'Working in private companies, technology firms, consulting agencies, creative businesses, or commercial startups.' },
      { label: 'Not Sure / Exploring Both', value: 'not_clear', description: 'I want to explore career possibilities in both public government institutions and the private commercial sector.' },
    ],
  },
  {
    id: 'continuousLearning',
    step: 13,
    category: 'Lifelong Learning & Skill Evolution',
    title: 'How rapidly are you willing for your professional skills and tools to change over time?',
    description: 'Some industries require learning new software tools and methods every few months, while others rest on deep, timeless foundational knowledge.',
    options: [
      { label: 'Rapid Continuous Learning (Every Few Months)', value: 9, description: 'Constantly learning new software frameworks, AI tools, emerging technologies, and fast-shifting industry trends.' },
      { label: 'Periodic Professional Updates (Every 1–2 Years)', value: 7, description: 'Keeping your professional knowledge fresh through periodic training courses, new certifications, and industry developments.' },
      { label: 'Deep Foundational Mastery (Evolves Slowly)', value: 4, description: 'Mastering established principles in medicine, law, civil engineering, or public governance that remain steady over decades.' },
      { label: 'Hands-On Practice & Intuitive Craft', value: 2, description: 'Refining personal human talent, physical conditioning, artistic expression, or trade craft through regular practice rather than academic study.' },
      { label: 'Not Sure / Adaptable to Any Learning Pace', value: 'not_clear', description: 'I am willing and able to study whatever new skills my chosen career path demands.' },
    ],
  },
  {
    id: 'feedbackHorizon',
    step: 14,
    category: 'Feedback Cadence & Horizon of Impact',
    title: 'How quickly do you like to see the tangible results of your work?',
    description: 'Think about the timeframe of progress that gives you the greatest sense of momentum and job satisfaction.',
    options: [
      { label: 'Immediate Same-Day Results (Hours to Days)', value: 9, description: 'Seeing the outcome of your actions right away — during a completed medical procedure, a sports match, a sales call, or a day of trading.' },
      { label: 'Short-Term Monthly Sprints (Weeks to Months)', value: 7, description: 'Working on projects that complete within several weeks — like shipping a software feature, completing a marketing campaign, or finishing a client audit.' },
      { label: 'Medium-Term Annual Milestones (6 to 18 Months)', value: 5, description: 'Leading initiatives that take around a year to develop and launch — such as introducing a new product line, building an energy installation, or completing an academic year.' },
      { label: 'Long-Term Multi-Year Impact (2+ Years)', value: 2, description: 'Contributing to large-scale, enduring transformations — such as national infrastructure, major railway expansions, public policy reforms, or long-term clinical research.' },
      { label: 'Not Sure / Adaptable to Any Timeline', value: 'not_clear', description: 'I stay motivated working on both quick daily tasks and long-term multi-year initiatives.' },
    ],
  },
  {
    id: 'publicVisibility',
    step: 15,
    category: 'Public Visibility & Spotlight',
    title: 'How much public visibility, media attention, or audience spotlight do you want in your career?',
    description: 'Consider how visible you want to be to the public, media, or your broader industry community.',
    options: [
      { label: 'In Front of the Camera & Public Spotlight', value: 9, description: 'Regularly seen by the public — as an actor, professional athlete, fashion model, broadcast journalist, or public media personality.' },
      { label: 'Recognized Organization Leader or Spokesperson', value: 7, description: 'Visible as a senior executive, brand leader, government official, or spokesperson representing your organization to the public and press.' },
      { label: 'Respected within Professional Circles', value: 5, description: 'Well-known and respected by colleagues, clients, and industry peers, but with personal privacy outside of work.' },
      { label: 'Behind-the-Scenes Privacy', value: 2, description: 'Doing high-impact work quietly on code, design, engineering, data, or technical systems with complete personal privacy and no public exposure.' },
      { label: 'Not Sure / Flexible', value: 'not_clear', description: 'I am comfortable with either public visibility or behind-the-scenes work depending on the role.' },
    ],
  },
  {
    id: 'pressureDynamics',
    step: 16,
    category: 'Pressure Environment & Crisis Cadence',
    title: 'What type of workplace pace and pressure environment helps you perform at your best?',
    description: 'Think about how you respond to deadlines, unexpected challenges, and fast-moving situations.',
    options: [
      { label: 'High-Stakes Live Pressure (Decisions in Real Time)', value: 9, description: 'Performing at your sharpest when immediate, split-second decisions matter — in emergency medicine, live sports, flight operations, or critical plant incidents.' },
      { label: 'Target-Driven Project Deadlines & Milestones', value: 7, description: 'Motivated by firm target dates, upcoming product launches, client delivery commitments, and scheduled project milestones.' },
      { label: 'Structured, Predictable Work Schedule', value: 4, description: 'Working at a steady, organized pace planned well in advance with clear priorities and minimal surprise crises.' },
      { label: 'Calm Routine with Low Workplace Stress', value: 2, description: 'Performing best in a relaxed, low-anxiety work atmosphere with manageable workloads, stable hours, and no emergencies.' },
      { label: 'Not Sure / Adaptable', value: 'not_clear', description: 'I can handle different pressure levels effectively depending on team support and the situation.' },
    ],
  },
  {
    id: 'lifestylePainPoints',
    step: 17,
    category: 'Lifestyle Preferences & Avoidance Filter',
    title: 'Which work conditions or job frustrations do you want to strictly avoid? (Select all that apply)',
    description: 'Choose any work factors that you know would drain your energy, frustrate you, or lead to burnout. We will use this to steer you away from mismatched careers.',
    isMultiSelect: true,
    skills: [
      'Long daily commuting in heavy traffic (1+ hours each way every day)',
      'Sitting still at a desk for 8+ hours a day with little physical movement',
      'Doing the same repetitive tasks every single day with no variety',
      'Working in isolation with very little human interaction or teamwork',
      'Strict micromanagement and no freedom to make my own decisions',
      'Excessive bureaucracy, red tape, and slow approval processes',
      'Constant high-stress emergencies and 60+ hour work weeks regularly',
      'Low pay that does not reflect the effort and skill required',
      'No clear path for promotions or career advancement over time',
      'Work that makes no meaningful difference or contribution to the world',
      'Frequent travel away from home that disrupts family and personal life',
      'Unstable income, job insecurity, or risk of sudden layoffs',
      'Working night shifts or unpredictable irregular hours regularly',
      'Lack of appreciation or recognition for my work and contributions',
    ],
  },
  {
    id: 'existingSkills',
    step: 18,
    category: 'Current Skillset & Practical Foundations',
    title: 'Which of the following skills do you already have or are actively developing? (Select all that apply)',
    description: 'Select all areas where you have coursework, project experience, self-study, or natural ability. This helps match you with careers where your strengths give you an advantage.',
    isMultiSelect: true,
    skills: [
      'Computer Programming & Software Development (Python, Java, JavaScript, C++, etc.)',
      'Mathematics, Statistics & Quantitative Problem Solving',
      'Website Building, App Design & UI/UX Development',
      'Data Analysis, SQL, Spreadsheets & Business Intelligence',
      'Electronics, Circuit Wiring, Hardware Repair & Microcontrollers',
      '3D CAD, Mechanical Modeling & Engineering Design (AutoCAD, SolidWorks)',
      'PLC Programming, Industrial Automation & SCADA Systems',
      'Robotics, Robot Operating Systems (ROS) & Hardware Integration',
      'Clean Energy, Solar/Wind Power & Environmental Systems',
      'Medical Devices, Biomedical Technology & Hospital Systems',
      'Smart Buildings, Building Automation (BAS/BMS) & HVAC Systems',
      'Product Management, Feature Roadmapping & User Experience',
      'Enterprise Client Solutions, Technical Integration & Customer Engineering',
      'Business Budgeting, Finance & Accounting',
      'Sales, Client Negotiation & Commercial Pitching',
      'Team Leadership, Project Management & Strategic Planning',
      'Brand Marketing, Advertising, Social Media & Digital Campaigns',
      'Creative Writing, Journalism, Blogging & Content Creation',
      'Graphic Design, Illustration & Visual Art',
      'Biology, Anatomy & Medical/Life Sciences Knowledge',
      'Patient Care, First Aid, Nursing & Clinical Support',
      'Law, Legal Research, Contract Review & Public Debating',
      'Public Administration, Civil Governance & Public Policy',
      'Industrial Manufacturing, Machinery & Plant Operations',
      'Railway Logistics & Transportation Systems Operations',
      'Film Acting, Dramatic Arts, Voice Performance & Stage Work',
      'Fashion Modeling, Runway Posing & Personal Grooming',
      'Sports Training, Fitness Coaching & Athletic Conditioning',
      'Aviation, Piloting & Aeronautical Navigation',
      'Cooking, Culinary Arts & Restaurant Kitchen Management',
    ],
  },
  {
    id: 'preferredIndustries',
    step: 19,
    category: 'Target Industry Sectors',
    title: 'Which industry fields or sectors are you most curious to explore? (Select all that apply)',
    description: 'Select all areas that spark your genuine interest. Choosing multiple options allows us to compare possibilities across different fields.',
    isMultiSelect: true,
    skills: [
      'Technology & Software Development (Apps, Cloud, AI, Cybersecurity)',
      'Industrial Automation, Controls & Robotics',
      'Renewable Energy, CleanTech & Sustainability',
      'Medical Devices, Healthcare Technology & Biomedical Engineering',
      'Smart Buildings, Building Automation & Energy Management',
      'Business Strategy, Product Management & Corporate Leadership',
      'Indian Government & Public Sector (Civil Services, PSUs, Railways, Defence)',
      'Cinema, Entertainment & Creative Arts',
      'Fashion & Commercial Modeling',
      'Sports, Athletics & Physical Fitness',
      'Medicine, Surgery & Clinical Healthcare',
      'Finance, Banking, Investment & Accounting',
      'Law, Judiciary & Legal Services',
      'Civil Engineering, Architecture & Built Environment',
      'Aviation, Aerospace & Maritime Operations',
      'Hospitality, Culinary Arts & Food Service',
      'Education, Teaching & Academic Research',
    ],
  },
  {
    id: 'coreLifeDriver',
    step: 20,
    category: 'Core Professional Purpose',
    title: 'At your core, what primary purpose gives you the deepest sense of professional fulfillment?',
    description: 'When you reflect on what you want your career to stand for, which core purpose matters most to your identity?',
    options: [
      { label: 'Public Service, National Growth & Civic Duty', value: 10, description: 'Serving your nation through government administration, public infrastructure, national security, or civic welfare.' },
      { label: 'Commercial Success, Wealth Creation & Business Growth', value: 8, description: 'Building thriving businesses, launching market-leading products, and achieving personal financial independence.' },
      { label: 'Artistic Truth, Cultural Expression & Creative Reach', value: 6, description: 'Inspiring people through film acting, fashion modeling, athletic achievement, musical expression, or powerful storytelling.' },
      { label: 'Healing Others, Advancing Knowledge & Protecting the Planet', value: 4, description: 'Caring for patients, teaching future generations, discovering scientific solutions, or advancing clean sustainability.' },
      { label: 'Not Sure / A Meaningful Blend of Multiple Drivers', value: 'not_clear', description: 'I am motivated by a balanced combination of these values and want to explore multiple pathways.' },
    ],
  },
  {
    id: 'nonNegotiables',
    step: 21,
    category: 'Life Non-Negotiables & Dealbreakers',
    title: 'Which of the following are absolute essentials or non-negotiables for your career? (Select all that apply)',
    description: 'Select all requirements that are essential must-haves or absolute dealbreakers for you — we will prioritize careers that protect and fulfill these standards.',
    isMultiSelect: true,
    skills: [
      'Physical Health & Fitness Time (Protected time for workouts, physical wellness, and personal health maintenance)',
      'Scheduled & Predictable Hours (Fixed working hours with strictly no surprise weekend calls or middle-of-the-night emergencies)',
      'High Earning Potential (Strong base salary, performance bonuses, or high income growth over time)',
      'Quality Family & Personal Time (Evenings and weekends consistently free for relationships, hobbies, and personal life)',
      'Remote Work Flexibility (Freedom to work from home with zero mandatory daily office commute)',
      'Job Security & Income Stability (High job protection, steady monthly paycheck, and dependable benefits)',
      'Ethical Purpose & Positive Social Impact (Work that genuinely helps people, improves society, or protects the environment)',
      'Creative Freedom & Independent Problem-Solving (Freedom to solve problems your own way without micromanagement)',
      'Low Stress & Calm Work Culture (Manageable workload, healthy team environment, and low daily anxiety)',
      'Stay Close to Home / Minimal Required Travel (Staying rooted locally with minimal mandatory business travel)',
      'Clear Career Advancement & Promotion Pathway (Transparent career ladder where hard work is recognized and rewarded)',
      'Professional Prestige & Social Respect (A career with strong social standing, credibility, and recognized dignity)',
    ],
  },
];
