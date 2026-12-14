const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// Deterministic pseudo-random helper so seeded metrics look realistic and consistent
function createRng(seed = 42) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

async function seedAnalytics(options = { force: false }) {
  const existingClicks = await prisma.tabClickEvent.count();
  const existingSessions = await prisma.userSession.count();

  if (!options.force && (existingClicks > 0 || existingSessions > 0)) {
    console.log(
      `Analytics already seeded (${existingSessions} sessions, ${existingClicks} tab clicks). Skipping.`,
    );
    return;
  }

  if (options.force) {
    await prisma.tabClickEvent.deleteMany({});
    await prisma.userSession.deleteMany({});
    await prisma.systemLog.deleteMany({});
  }

  console.log('Seeding realistic student & host/mentor tab clicks, retention sessions, and monitoring logs...');

  const rand = createRng(20261201);
  const passwordHash = await bcrypt.hash('password123', 10);

  // Ensure we have a healthy set of student accounts alongside Alex Chen
  const sampleStudents = [
    {
      email: 'maya.patel@stanford.edu',
      name: 'Maya Patel',
      gender: 'FEMALE',
      headline: 'Data Science & Economics Junior @ Stanford',
      location: 'Palo Alto, CA',
      academicLevel: 'Undergraduate',
      majorOrField: 'Data Science & Economics',
      targetGraduationYear: 2027,
    },
    {
      email: 'ethan.wright@mit.edu',
      name: 'Ethan Wright',
      gender: 'MALE',
      headline: 'M.Eng Robotics & AI Candidate @ MIT',
      location: 'Cambridge, MA',
      academicLevel: 'Graduate',
      majorOrField: 'Robotics & Autonomous Systems',
      targetGraduationYear: 2026,
    },
    {
      email: 'sofia.garcia@nyu.edu',
      name: 'Sofia Garcia',
      gender: 'FEMALE',
      headline: 'Pre-Med & Biomedical Engineering Senior @ NYU',
      location: 'New York, NY',
      academicLevel: 'Undergraduate',
      majorOrField: 'Biomedical Engineering',
      targetGraduationYear: 2026,
    },
    {
      email: 'liam.oconnor@uchicago.edu',
      name: 'Liam O’Connor',
      gender: 'MALE',
      headline: 'Finance & Public Policy Track @ UChicago',
      location: 'Chicago, IL',
      academicLevel: 'Undergraduate',
      majorOrField: 'Economics & Public Policy',
      targetGraduationYear: 2027,
    },
    {
      email: 'aisha.khan@gatech.edu',
      name: 'Aisha Khan',
      gender: 'FEMALE',
      headline: 'Career Switcher — Cloud & Security Engineering',
      location: 'Atlanta, GA',
      academicLevel: 'Career Switcher',
      majorOrField: 'Cybersecurity & Cloud Systems',
      targetGraduationYear: 2026,
    },
  ];

  for (const s of sampleStudents) {
    const exists = await prisma.user.findUnique({ where: { email: s.email } });
    if (!exists) {
      await prisma.user.create({
        data: {
          email: s.email,
          passwordHash,
          name: s.name,
          role: 'STUDENT',
          gender: s.gender,
          headline: s.headline,
          location: s.location,
          createdAt: new Date(Date.now() - Math.floor(15 + rand() * 20) * 86400000),
          studentProfile: {
            create: {
              academicLevel: s.academicLevel,
              majorOrField: s.majorOrField,
              targetGraduationYear: s.targetGraduationYear,
              preferredWorkMode: 'Hybrid',
            },
          },
        },
      });
    }
  }

  // Ensure at least one pending mentor exists for the verification queue if none are pending
  const pendingCount = await prisma.mentorProfile.count({ where: { verificationStatus: 'PENDING' } });
  if (pendingCount === 0) {
    const pendingEmail = 'elena.rostova@spacex.com';
    const existingPending = await prisma.user.findUnique({ where: { email: pendingEmail } });
    if (!existingPending) {
      await prisma.user.create({
        data: {
          email: pendingEmail,
          passwordHash,
          name: 'Elena Rostova',
          role: 'MENTOR',
          gender: 'FEMALE',
          headline: 'Principal Propulsion & Avionics Engineer @ SpaceX',
          bio: '10+ years designing reusable rocket flight software and avionics redundancy architectures.',
          location: 'Hawthorne, CA',
          mentorProfile: {
            create: {
              company: 'SpaceX',
              title: 'Principal Avionics Engineer',
              industry: 'Aerospace & Defense',
              experienceYears: 10,
              linkedInUrl: 'https://linkedin.com/in/elena-rostova-aero',
              verificationStatus: 'PENDING',
              isVerified: false,
              verificationNotes: 'Submitted corporate badge ID & FAA aerospace engineering credentials for review.',
              aboutDayInLife: 'Hardware-in-the-loop avionics simulation testing, telemetry anomaly reviews, and flight software readiness sign-offs.',
              offersVirtual: true,
              offersInPerson: false,
              sessionDurationMin: 45,
              maxStudentsPerSession: 2,
            },
          },
        },
      });
    }
  }

  const students = await prisma.user.findMany({ where: { role: 'STUDENT' } });
  const mentors = await prisma.user.findMany({ where: { role: 'MENTOR' } });

  // Tab catalog with realistic role-weighted click probabilities
  const studentTabs = [
    { tabKey: 'nav_explore_careers', tabLabel: 'Explore Careers', tabCategory: 'navigation', route: '/careers', weight: 22 },
    { tabKey: 'nav_assessment', tabLabel: 'Assessment', tabCategory: 'navigation', route: '/assessment', weight: 16 },
    { tabKey: 'nav_day_in_life', tabLabel: 'Day in the Life', tabCategory: 'navigation', route: '/videos', weight: 15 },
    { tabKey: 'nav_job_shadowing', tabLabel: 'Job Shadowing', tabCategory: 'navigation', route: '/shadowing', weight: 13 },
    { tabKey: 'nav_compare', tabLabel: 'Compare', tabCategory: 'navigation', route: '/student/compare', weight: 10 },
    { tabKey: 'nav_build_resume', tabLabel: 'Build your Resume', tabCategory: 'navigation', route: 'https://resumebuilder-omega-nine.vercel.app/', weight: 11 },
    { tabKey: 'nav_student_dashboard', tabLabel: 'Student Dashboard', tabCategory: 'portal', route: '/student/dashboard', weight: 11 },
    { tabKey: 'nav_saved_watchlist', tabLabel: 'Saved & Watchlist', tabCategory: 'portal', route: '/student/saved', weight: 6 },
    { tabKey: 'career_tab_day-in-life', tabLabel: 'Career: A Day in the Life', tabCategory: 'career_detail', route: '/careers/ai-ml-engineer?tab=day-in-life', weight: 12 },
    { tabKey: 'career_tab_overview', tabLabel: 'Career: Overview & Dossier', tabCategory: 'career_detail', route: '/careers/ai-ml-engineer?tab=overview', weight: 10 },
    { tabKey: 'career_tab_job-shadowing', tabLabel: 'Career: Job Shadowing', tabCategory: 'career_detail', route: '/careers/ai-ml-engineer?tab=job-shadowing', weight: 9 },
    { tabKey: 'career_tab_skills', tabLabel: 'Career: Skills & Roadmap', tabCategory: 'career_detail', route: '/careers/ai-ml-engineer?tab=skills', weight: 8 },
    { tabKey: 'career_tab_compensation', tabLabel: 'Career: Compensation & Culture', tabCategory: 'career_detail', route: '/careers/ai-ml-engineer?tab=compensation', weight: 7 },
    { tabKey: 'careers_cat_technology_engineering', tabLabel: 'Careers Filter: Technology & Engineering', tabCategory: 'discovery_filter', route: '/careers', weight: 5 },
    { tabKey: 'shadowing_ind_all', tabLabel: 'Shadowing Filter: All Industries', tabCategory: 'discovery_filter', route: '/shadowing', weight: 4 },
  ];

  const mentorTabs = [
    { tabKey: 'nav_mentor_portal', tabLabel: 'Mentor Portal', tabCategory: 'portal', route: '/mentor/dashboard', weight: 28 },
    { tabKey: 'nav_mentor_availability', tabLabel: 'Manage Availability Slots', tabCategory: 'portal', route: '/mentor/availability', weight: 22 },
    { tabKey: 'nav_job_shadowing', tabLabel: 'Job Shadowing', tabCategory: 'navigation', route: '/shadowing', weight: 14 },
    { tabKey: 'nav_day_in_life', tabLabel: 'Day in the Life', tabCategory: 'navigation', route: '/videos', weight: 9 },
    { tabKey: 'nav_explore_careers', tabLabel: 'Explore Careers', tabCategory: 'navigation', route: '/careers', weight: 8 },
    { tabKey: 'career_tab_job-shadowing', tabLabel: 'Career: Job Shadowing', tabCategory: 'career_detail', route: '/careers/ai-ml-engineer?tab=job-shadowing', weight: 8 },
    { tabKey: 'career_tab_overview', tabLabel: 'Career: Overview & Dossier', tabCategory: 'career_detail', route: '/careers/ai-ml-engineer?tab=overview', weight: 5 },
    { tabKey: 'career_tab_day-in-life', tabLabel: 'Career: A Day in the Life', tabCategory: 'career_detail', route: '/careers/ai-ml-engineer?tab=day-in-life', weight: 4 },
    { tabKey: 'nav_compare', tabLabel: 'Compare', tabCategory: 'navigation', route: '/student/compare', weight: 2 },
    { tabKey: 'nav_assessment', tabLabel: 'Assessment', tabCategory: 'navigation', route: '/assessment', weight: 2 },
    { tabKey: 'nav_build_resume', tabLabel: 'Build your Resume', tabCategory: 'navigation', route: 'https://resumebuilder-omega-nine.vercel.app/', weight: 2 },
  ];

  function pickWeighted(items) {
    const total = items.reduce((sum, item) => sum + item.weight, 0);
    let r = rand() * total;
    for (const item of items) {
      r -= item.weight;
      if (r <= 0) return item;
    }
    return items[0];
  }

  const now = Date.now();
  const DAY_MS = 86400000;

  // Generate multi-day sessions for each student (simulating retention over 30 days)
  for (let idx = 0; idx < students.length; idx++) {
    const student = students[idx];
    const startDaysAgo = 22 + Math.floor(rand() * 8); // first visit 22-29 days ago
    // Visit offsets across the month
    const visitDays = new Set([startDaysAgo]);
    const totalVisits = 6 + Math.floor(rand() * 8); // 6 to 13 sessions per student
    for (let v = 0; v < totalVisits; v++) {
      const dayOffset = Math.floor(rand() * startDaysAgo);
      visitDays.add(dayOffset);
    }

    const sortedDays = Array.from(visitDays).sort((a, b) => b - a);
    for (const daysAgo of sortedDays) {
      const sessionStart = new Date(now - daysAgo * DAY_MS - Math.floor(rand() * 43200000));
      const durationSec = Math.floor(240 + rand() * 1350); // 4 min to 26.5 min
      const clicksCount = 3 + Math.floor(rand() * 8);
      const pageViews = 2 + Math.floor(rand() * 6);
      const entryTab = pickWeighted(studentTabs);

      const session = await prisma.userSession.create({
        data: {
          sessionToken: `seed_stu_${student.id}_${daysAgo}_${Math.floor(rand() * 100000)}`,
          userId: student.id,
          userRole: 'STUDENT',
          startedAt: sessionStart,
          lastSeenAt: new Date(sessionStart.getTime() + durationSec * 1000),
          durationSec,
          pageViews,
          tabClicks: clicksCount,
          entryRoute: entryTab.route,
          lastRoute: '/student/dashboard',
          userAgent: 'Mozilla/5.0 (CareerFind Analytics Seed)',
        },
      });

      const clickRows = [];
      for (let c = 0; c < clicksCount; c++) {
        const tab = pickWeighted(studentTabs);
        const clickTime = new Date(
          sessionStart.getTime() + Math.floor(((c + 1) / (clicksCount + 1)) * durationSec * 1000),
        );
        clickRows.push({
          userId: student.id,
          userRole: 'STUDENT',
          tabKey: tab.tabKey,
          tabLabel: tab.tabLabel,
          tabCategory: tab.tabCategory,
          route: tab.route,
          sessionId: session.id,
          createdAt: clickTime,
        });
      }
      await prisma.tabClickEvent.createMany({ data: clickRows });
    }
  }

  // Generate multi-day sessions for each host/mentor
  for (let idx = 0; idx < mentors.length; idx++) {
    const mentor = mentors[idx];
    const startDaysAgo = 20 + Math.floor(rand() * 10);
    const visitDays = new Set([startDaysAgo]);
    const totalVisits = 3 + Math.floor(rand() * 6); // 3 to 8 sessions per mentor
    for (let v = 0; v < totalVisits; v++) {
      const dayOffset = Math.floor(rand() * startDaysAgo);
      visitDays.add(dayOffset);
    }

    const sortedDays = Array.from(visitDays).sort((a, b) => b - a);
    for (const daysAgo of sortedDays) {
      const sessionStart = new Date(now - daysAgo * DAY_MS - Math.floor(rand() * 43200000));
      const durationSec = Math.floor(180 + rand() * 960); // 3 min to 19 min
      const clicksCount = 2 + Math.floor(rand() * 6);
      const pageViews = 2 + Math.floor(rand() * 4);
      const entryTab = pickWeighted(mentorTabs);

      const session = await prisma.userSession.create({
        data: {
          sessionToken: `seed_mtr_${mentor.id}_${daysAgo}_${Math.floor(rand() * 100000)}`,
          userId: mentor.id,
          userRole: 'MENTOR',
          startedAt: sessionStart,
          lastSeenAt: new Date(sessionStart.getTime() + durationSec * 1000),
          durationSec,
          pageViews,
          tabClicks: clicksCount,
          entryRoute: entryTab.route,
          lastRoute: '/mentor/dashboard',
          userAgent: 'Mozilla/5.0 (CareerFind Analytics Seed)',
        },
      });

      const clickRows = [];
      for (let c = 0; c < clicksCount; c++) {
        const tab = pickWeighted(mentorTabs);
        const clickTime = new Date(
          sessionStart.getTime() + Math.floor(((c + 1) / (clicksCount + 1)) * durationSec * 1000),
        );
        clickRows.push({
          userId: mentor.id,
          userRole: 'MENTOR',
          tabKey: tab.tabKey,
          tabLabel: tab.tabLabel,
          tabCategory: tab.tabCategory,
          route: tab.route,
          sessionId: session.id,
          createdAt: clickTime,
        });
      }
      await prisma.tabClickEvent.createMany({ data: clickRows });
    }
  }

  // Seed sample Platform Reports if none exist
  const reportCount = await prisma.platformReport.count();
  if (reportCount === 0 && students.length > 0) {
    await prisma.platformReport.createMany({
      data: [
        {
          reporterId: students[0].id,
          targetType: 'VIDEO',
          targetId: 'vid-broken-embed-01',
          targetName: 'Investment Banking Day-in-the-Life Clip',
          reason: 'YouTube embed occasionally reports playback disabled on external domains.',
          status: 'OPEN',
        },
        {
          reporterId: students[students.length > 1 ? 1 : 0].id,
          targetType: 'BOOKING',
          targetId: 'bk-schedule-conflict',
          targetName: 'Timezone mismatch on Virtual Shadowing Slot',
          reason: 'Host listed slot in GMT while student calendar rendered local EST without notice.',
          status: 'RESOLVED',
          adminNotes: 'Verified UTC normalization in BookingModal and notified host.',
        },
      ],
    });
  }

  // Seed System Monitoring Logs
  const logCount = await prisma.systemLog.count();
  if (logCount === 0) {
    await prisma.systemLog.createMany({
      data: [
        {
          level: 'INFO',
          source: 'System:HealthCheck',
          message: 'SQLite Prisma connection pool verified & career index warmed (100 careers, 32 videos).',
          route: '/api/admin/monitoring',
          resolved: true,
          createdAt: new Date(now - 2 * 3600000),
        },
        {
          level: 'WARN',
          source: 'API:Shadowing:Book',
          message: 'Mentor slot requested within 12-hour cutoff window; returned graceful validation hint.',
          route: '/api/shadowing/book',
          userRole: 'STUDENT',
          resolved: false,
          createdAt: new Date(now - 5 * 3600000),
        },
        {
          level: 'ERROR',
          source: 'VideoModal',
          message: 'YouTube iframe telemetry heartbeat timed out on slow client connection.',
          route: '/videos',
          userRole: 'STUDENT',
          resolved: false,
          createdAt: new Date(now - 14 * 3600000),
        },
        {
          level: 'WARN',
          source: 'API:Mentor:Slots',
          message: 'Host attempted to publish overlapping availability window; prevented duplicate slot.',
          route: '/mentor/availability',
          userRole: 'MENTOR',
          resolved: true,
          createdAt: new Date(now - 26 * 3600000),
        },
      ],
    });
  }

  const finalSessions = await prisma.userSession.count();
  const finalClicks = await prisma.tabClickEvent.count();
  console.log(`✅ Analytics seeding complete: ${finalSessions} sessions, ${finalClicks} tab clicks.`);
}

if (require.main === module) {
  seedAnalytics({ force: process.argv.includes('--force') })
    .catch((err) => {
      console.error('Error seeding analytics:', err);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}

module.exports = { seedAnalytics };
