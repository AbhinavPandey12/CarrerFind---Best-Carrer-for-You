# 🚀 CareerFind — Comprehensive Career Discovery, Exploration & Job Shadowing Platform

[![Next.js](https://img.shields.io/badge/Next.js-14.2.15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-5.21-2D3748?style=for-the-badge&logo=prisma)](https://www.prisma.io/)
[![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite)](https://www.sqlite.org/)
[![Three.js](https://img.shields.io/badge/Three.js-0.187-000000?style=for-the-badge&logo=three.js)](https://threejs.org/)
[![Recharts](https://img.shields.io/badge/Recharts-2.13-22c55e?style=for-the-badge&logo=d3.js)](https://recharts.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

> ### *"Don't Just Choose a Career. Experience It Before You Commit."*
> **Core Product Continuum: Explore $\rightarrow$ Experience $\rightarrow$ Evaluate $\rightarrow$ Choose.**

---

## 📖 Table of Contents

1. [Executive Summary](#-executive-summary)
2. [End-to-End System Architecture & Data Flow](#-end-to-end-system-architecture--data-flow)
3. [Environment Variables & Dependencies](#-environment-variables--dependencies)
4. [Database Configuration & Profile Management](#-database-configuration--profile-management)
   - [Database Setup & Prisma ORM](#database-setup--prisma-orm)
   - [Entity-Relationship Diagram](#entity-relationship-diagram)
   - [User Profile Storage & Retrieval](#user-profile-storage--retrieval)
   - [Job Profile Storage, Retrieval & Management (Adding New Careers)](#job-profile-storage-retrieval--management-adding-new-careers)
5. [Assessment Engine & Recommendation Algorithm Workflow](#-assessment-engine--recommendation-algorithm-workflow)
   - [The 21 Assessment Dimensions](#the-21-assessment-dimensions)
   - [End-to-End Recommendation Pipeline Architecture](#end-to-end-recommendation-pipeline-architecture)
   - [Multi-Selection Scoring Mathematics & Minimum-Distance Formulation](#multi-selection-scoring-mathematics--minimum-distance-formulation)
   - [Composite Scoring Formula & 5-Component Weights Breakdown](#composite-scoring-formula--5-component-weights-breakdown)
   - [Contextual Modifiers, Pain Points & Non-Negotiables Engine](#contextual-modifiers-pain-points--non-negotiables-engine)
   - [The 17 Archetype Profiles & Classification Scoring Matrix](#the-17-archetype-profiles--classification-scoring-matrix)
   - [Sub-Specialization Tiebreaker & Calibration Engine](#sub-specialization-tiebreaker--calibration-engine)
   - [Personal Characteristics Review Synthesis](#personal-characteristics-review-synthesis)
   - [Suitability Analysis for All 100 Careers](#suitability-analysis-for-all-100-careers)
6. [Core Application Modules](#-core-application-modules)
   - [Module 1: Interactive 21-Question Career Assessment & Visual Analytics Dashboard](#module-1-interactive-21-question-career-assessment--visual-analytics-dashboard)
   - [Module 2: 100-Career Encyclopedia & 5-Tab Profile Experience](#module-2-100-career-encyclopedia--5-tab-profile-experience)
   - [Module 3: "A Day in the Life" Workday Documentary Library](#module-3-a-day-in-the-life-workday-documentary-library)
   - [Module 4: Job Shadowing Marketplace & Conflict-Free Booking](#module-4-job-shadowing-marketplace--conflict-free-booking)
   - [Module 5: Student Hub & Progress Dashboard](#module-5-student-hub--progress-dashboard)
   - [Module 6: Multi-Career Comparative Evaluation Tool](#module-6-multi-career-comparative-evaluation-tool)
   - [Module 7: Administration, Analytics & Monitoring Cockpit](#module-7-administration-analytics--monitoring-cockpit)
   - [Module 8: Resume Builder Integration ("Build your Resume")](#module-8-resume-builder-integration-build-your-resume)
7. [Verified API Route Specifications](#-verified-api-route-specifications)
8. [Observability, Telemetry & Structured Logging](#-observability-telemetry--structured-logging)
   - [Client-Side Telemetry Implementation (`src/lib/telemetry.ts`)](#client-side-telemetry-implementation-srclibtelemetryts)
   - [Server-Side Structured Leveled Logger (`src/lib/logger.ts`)](#server-side-structured-leveled-logger-srclibloggerts)
   - [Database Performance & Slow Query Detection (`src/lib/prisma.ts`)](#database-performance--slow-query-detection-srclibprismats)
9. [Debugging, Error Handling & Recovery Architecture](#-debugging-error-handling--recovery-architecture)
   - [Automatic Chunk Load Error Recovery (`ChunkErrorRecovery.tsx`)](#automatic-chunk-load-error-recovery-chunkerrorrecoverytsx)
   - [Global Next.js Error Boundary (`global-error.tsx`)](#global-nextjs-error-boundary-global-errortsx)
   - [Database Diagnostics & Inspection Scripts](#database-diagnostics--inspection-scripts)
   - [Common Debugging Scenarios & Resolution Workflows](#common-debugging-scenarios--resolution-workflows)
10. [Integrations Architecture](#-integrations-architecture)
    - [Three.js Interactive 3D & Dual-Theme UI Layer](#threejs-interactive-3d--dual-theme-ui-layer)
    - [Recharts Visual Data Layer](#recharts-visual-data-layer)
    - [Prisma ORM & Embedded SQLite](#prisma-orm--embedded-sqlite)
    - [Cookie-Based JWT Authentication](#cookie-based-jwt-authentication)
    - [Privacy-Enhanced YouTube Video Embeds](#privacy-enhanced-youtube-video-embeds)
    - [External Analytics & Observability Sinks](#external-analytics--observability-sinks)
11. [Maintenance Practices & Operational Guide](#-maintenance-practices--operational-guide)
    - [Adding & Modifying Career Profiles](#adding--modifying-career-profiles)
    - [Database Schema Migrations & Seeding](#database-schema-migrations--seeding)
    - [Database Backups & Disaster Recovery](#database-backups--disaster-recovery)
    - [TypeScript Compile-Time Verification](#typescript-compile-time-verification)
    - [Production Build Optimization & Cache Strategy](#production-build-optimization--cache-strategy)
12. [Performance & Page Optimization Architecture](#-performance--page-optimization-architecture)
13. [Search Engine Optimization (SEO) & Answer Engine Optimization (AEO)](#-search-engine-optimization-seo--answer-engine-optimization-aeo)
14. [Trust, Safety & In-Person Protocols](#-trust-safety--in-person-protocols)
15. [Platform Roles: Student / Professional, Host / Mentor & Admin](#-platform-roles-student--professional-host--mentor--admin)
16. [Complete Step-by-Step Local Setup & Execution Guide](#-complete-step-by-step-local-setup--execution-guide)
17. [License](#-license)

---

## 🌟 Executive Summary

**CareerFind** is a production-grade, full-stack career discovery, comparative evaluation, and experiential job shadowing platform engineered to eliminate costly guesswork from educational and professional decision-making. 

Instead of forcing students and career switchers to rely on generic descriptions, CareerFind combines:
- **An Explainable 21-Question Multi-Select Assessment Engine**: Evaluates cognitive aptitudes, technical vs. practical balance, work environment preferences, financial strategies, output mediums, lifestyle dealbreakers, and existing competencies against 100 careers.
- **Visual Analytics Dashboard**: Displays 4 interactive Recharts visualizations (Match Score Bar Chart, Skill Readiness Donut, Salary Trajectory Bars, Multi-Dimension Radar) directly on assessment results.
- **Deep Personal Characteristics Review**: Synthesizes an individualized 8-attribute qualitative diagnostic highlighting strengths, work-style traits, professional inclinations, core drives, and situations to avoid.
- **Complete Suitability Analysis for All 100 Careers**: Full ranking from #1 to #100 with fit categories (*Excellent Fit $\ge$ 85%*, *Good Fit $\ge$ 68%*, *Moderate Fit $\ge$ 48%*, *Low Fit*), skill gap breakdowns, and plain-English rationales.
- **Side-by-Side Multi-Parameter Career Comparison**:
  - Detailed Entry-Level, Mid-Level, and Senior-Level salary ranges directly on top profession cards.
  - Interactive **Career Growth Progression** timelines showing sequential promotions, experience intervals, and role scopes.
  - Grouped **Salary Bands Comparison** bar charts.
  - **Top Skills Needed (Technical + Interpersonal)** with per-profession tag clouds and cross-career skill frequency distribution bar charts.
- **Exhaustive 100-Profession Career Encyclopedia**: Spanning 14 modular datasets across industry domains (*Technology & AI, Business & Brand Management, Creative Arts & Cinema, Fashion & Modeling, Athletics & Sports Coaching, Law & Judiciary, Indian Sovereign Government & Civil Services, Railways & PSUs, Medicine, and Engineering*).
- **High-Trust Job Shadowing Marketplace**: Facilitating virtual and on-site observation sessions with verified industry practitioners, protected by database transactions with collision detection to prevent double-booking.
- **Resume Builder Integration ("Build your Resume")**: Direct top-level navigation tab in [`src/components/Navbar.tsx`](src/components/Navbar.tsx) linking users straight to our free, secure, and easy-to-use resume builder ([https://resumebuilder-omega-nine.vercel.app/](https://resumebuilder-omega-nine.vercel.app/)) — no sign-ups required, with customizable templates, instant download, and unload-safe beacon click analytics tracked alongside all other navigation tabs.

---

## 🏗️ End-to-End System Architecture & Data Flow

CareerFind is built using a monolithic **Next.js 14 App Router** architecture that balances server-side rendering performance and SEO with dynamic client-side interactivity.

### High-Level System Architecture

```mermaid
graph TD
    Client["Client Browser (Desktop / Tablet / Mobile)"]

    subgraph NextServer["Next.js 14 App Router Framework"]
        RSC["React Server Components (SSR & SEO)<br/>• /careers/[slug]/page.tsx<br/>• /videos/page.tsx<br/>• /page.tsx"]
        RCC["Client Components ('use client')<br/>• ThreeAmbientCanvas & ThreeHeroConstellation (Three.js)<br/>• AssessmentPage.tsx (Recharts Dashboard)<br/>• CareerComparisonVisualizer.tsx<br/>• BookingModal.tsx & ChunkErrorRecovery.tsx"]
        
        Middleware["Session & Auth Layer<br/>• HTTP-Only Cookie ('token')<br/>• JWT Signing & Verification (HS256)<br/>• Bcrypt Password Hashing"]

        subgraph APILayer["REST API Endpoints (/src/app/api)"]
            AuthAPI["/api/auth/* (Login, Register, Me, Demo-Switch)"]
            AssessAPI["/api/assessment (Scoring, Personal Review, Archetypes)"]
            CareersAPI["/api/careers/* (Profiles, Filtering, Bookmarks)"]
            VideosAPI["/api/videos/* (Curated Videos & Bookmarks)"]
            ShadowAPI["/api/shadowing/* (Hosts & Transactional Booking)"]
            MentorAPI["/api/mentor/* (Slots & Booking Approvals)"]
            AdminAPI["/api/admin/* (KPIs, Verification, Reports)"]
        end
    end

    subgraph ObservabilityLayer["Telemetry & Logging Layer"]
        Telemetry["Client Telemetry (src/lib/telemetry.ts)<br/>• track(), trackError(), measure()"]
        Logger["Server Logger (src/lib/logger.ts)<br/>• Leveled JSON logging, formatError()"]
        SlowQuery["Prisma Slow Query Profiler (>200ms)"]
    end

    subgraph DataPersistence["Persistence Layer"]
        PrismaORM["Prisma ORM 5.21 (Type-Safe Query Builder)"]
        SQLiteDB[("SQLite Database: prisma/dev.db<br/>ACID Transactions & Embedded Storage")]
        SeedModules["Modular Data Seeders (prisma/data/*.js)<br/>100 Careers across 14 Modules"]
    end

    Client <--> RSC
    Client <--> RCC
    RCC <--> APILayer
    RCC --> Telemetry
    APILayer --> Logger
    APILayer <--> Middleware
    APILayer <--> PrismaORM
    PrismaORM --> SlowQuery
    PrismaORM <--> SQLiteDB
    SeedModules --> PrismaORM
```

### Assessment Submission & Recommendation Flow

```mermaid
sequenceDiagram
    autonumber
    actor User as Assessment Taker
    participant UI as Assessment Page (Client)
    participant Telemetry as Telemetry (track)
    participant API as POST /api/assessment
    participant Engine as assessmentEngine.ts
    participant DB as SQLite (via Prisma)

    User->>UI: Selects answers across 21 questions (Supports Multi-Selection & 'Not Clear')
    UI->>Telemetry: track('assessment_started', { totalSteps: 21 })
    User->>UI: Clicks "Generate Career Matches"
    UI->>API: Sends payload (AssessmentAnswerState)
    API->>DB: prisma.career.findMany() (Fetches 100 profiles)
    DB-->>API: Returns career dataset
    API->>Engine: computeCareerRecommendations(answers, allCareers)
    Note over Engine: 1. Resolves numeric answers & handles 'not_clear'<br/>2. Computes minimum-distance for multi-selects<br/>3. Evaluates 21 dimensions & contextual rules<br/>4. Synthesizes PersonalCharacteristicsReview (8 traits)<br/>5. Derives Top 10 + Complete 100-career Suitability list<br/>6. Classifies Archetype from 17 profiles
    Engine-->>API: Returns { archetypeTitle, archetypeSubtitle, topCareers, allCareers, personalReview }
    opt User is Authenticated
        API->>DB: prisma.assessmentResult.create(...)
        DB-->>API: Saved result record
    end
    API-->>UI: Returns JSON with recommendations & charts data
    UI->>Telemetry: track('assessment_completed', { archetypeTitle, count: 10 })
    UI-->>User: Renders Personal Review, Top Match, Recharts Analytics, All 100 Suitability
```

---

## 🔐 Environment Variables & Dependencies

### Environment Variables Configuration

CareerFind operates out of the box with zero external third-party dependencies required. Internal defaults enable zero-configuration startup:

| Variable | Required | Default Value | Description |
| :--- | :--- | :--- | :--- |
| `DATABASE_URL` | Optional | `"file:./dev.db"` | SQLite connection string used by Prisma ORM. |
| `JWT_SECRET` | Optional | `careerfind-super-secret-jwt-key-production` | Secret cryptographic key used to sign and verify JSON Web Tokens in HTTP-only session cookies. |
| `PORT` | Optional | `3000` | Local HTTP port for the Next.js server. |
| `NODE_ENV` | Optional | `development` | Runtime environment (`development`, `production`, or `test`). |
| `LOG_LEVEL` | Optional | `debug` (dev) / `info` (prod) | Minimum logging severity (`debug`, `info`, `warn`, `error`). |

Sample `.env` file:
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="careerfind-super-secret-jwt-key-production"
PORT=3000
NODE_ENV=development
LOG_LEVEL=debug
```

### Dependencies Breakdown

All packages are pinned in [`package.json`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/package.json):

#### Production Dependencies
- **`next` (`14.2.15`)**: App Router, Server Components, Route Handlers, and static rendering optimization.
- **`react` & `react-dom` (`^18.3.1`)**: React UI library.
- **`@prisma/client` (`^5.21.1`)**: Auto-generated type-safe database client.
- **`bcryptjs` (`^2.4.3`)**: Password hashing and salt verification.
- **`jsonwebtoken` (`^9.0.2`)**: JWT token creation, encoding, and cookie verification.
- **`lucide-react` (`^0.453.0`)**: Modern iconography suite.
- **`three` (`^0.187.0`) & `@types/three` (`^0.187.0`)**: WebGL 3D rendering engine and TypeScript types powering the theme-reactive ambient backdrop and hero career constellation.
- **`recharts` (`^2.13.0`)**: Composable declarative charting library for React (Bar, Radar, Donut/Pie charts).
- **`clsx` & `tailwind-merge` (`^2.x`)**: Utility-first CSS class concatenation.

#### Development Dependencies
- **`prisma` (`^5.21.1`)**: Database schema migration and inspection CLI.
- **`typescript` (`^5.x`)**: Compile-time static type analysis.
- **`tailwindcss` (`^3.4.14`)** & **`postcss`**: Utility-first CSS styling engine.
- **`@types/*`**: Type definitions for Node, React, Bcrypt, and JWT.

---

## 🗄️ Database Configuration & Profile Management

### Database Setup & Prisma ORM

CareerFind uses an embedded **SQLite** database (`prisma/dev.db`). This allows full ACID transactional guarantees without configuring external database engines.

```bash
# Push schema changes to the local SQLite database
npx prisma db push

# Regenerate TypeScript Prisma Client after schema edits
npx prisma generate

# Visually inspect and edit records in your browser
npx prisma studio
```

### Entity-Relationship Diagram

```mermaid
erDiagram
    User ||--o| StudentProfile : "has"
    User ||--o| MentorProfile : "has"
    User ||--o{ AssessmentResult : "records"
    User ||--o{ JobShadowBooking : "books as student"
    User ||--o{ SavedCareer : "saves"
    User ||--o{ BookmarkedVideo : "bookmarks"
    User ||--o{ PlatformReport : "reports"

    MentorProfile ||--o{ AvailabilitySlot : "manages"
    MentorProfile ||--o{ JobShadowBooking : "hosts"
    AvailabilitySlot ||--o| JobShadowBooking : "reserved by"
    
    Career ||--o{ SavedCareer : "saved in"
```

### User Profile Storage & Retrieval

- **Registration (`POST /api/auth/register`)**: Receives `name`, `email`, `password`, and `role` (`STUDENT` or `MENTOR`). Hashes passwords with `bcrypt.hash(password, 10)`. Creates `StudentProfile` or `MentorProfile`.
- **Session Authentication**: JWT signed with `{ id, email, role }` (7-day validity) and issued as an `HTTP-Only`, `SameSite=Lax` cookie named `token`.
- **Current User Resolution (`src/lib/auth.ts`)**: `getCurrentUser()` decodes the cookie and fetches user records with linked profiles.

---

### Job Profile Storage, Retrieval & Management (Adding New Careers)

All **100 career profiles** are defined across 14 modular data files in [`prisma/data/`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/prisma/data/):

| Data Module File | Domain Coverage | Career Count |
| :--- | :--- | :--- |
| `techCareers.js` | Core AI, Systems, Software & Cloud Engineering | 12 careers |
| `newTechCareers.js` | Generative AI, Quantum Computing, Climate Tech, Physical AI | 7 careers |
| `specialistCareers.js` | Fintech, Big Data, GTM Engineering, AI Product Management | 5 careers |
| `coreSplitCareers.js` | Full Stack, Frontend, Backend, ML, Data Specialists | 3 careers |
| `businessCareers.js` | Product Management, Strategy Consulting, Venture Capital | 12 careers |
| `financeCareers.js` | Investment Banking, Quantitative Trading, Private Equity | 8 careers |
| `healthCareers.js` | Cardiology, Neurobiology, Clinical Psychology, Biotech | 8 careers |
| `lawGovCareers.js` | Civil Services (IAS/IPS), Armed Forces, High Court Law, Diplomat | 5 careers |
| `builtCareers.js` | Civil, Architecture, Mechanical & Renewable Power Systems | 10 careers |
| `creativeCareers.js` | Film Direction, 3D Animation, Game Design, UX Architecture | 7 careers |
| `aviationMaritimeCareers.js` | Airline Captains, Aerospace Engineering, Maritime Logistics | 4 careers |
| `eduHospitalitySportsCareers.js` | Education, Executive Gastronomy, Sports Science & Coaching | 7 careers |
| `newExtensionCareers.js` | Brand Manager, Athlete, Model, Actor, PSU Executive, Railways | 5 careers |
| `newRolesCareers.js` | Automation, Robotics, CleanTech & Smart Building Specialists | 7 careers |
| **Total** | **All 14 Modules Combined** | **100 Careers** |

---

## 🧠 Assessment Engine & Recommendation Algorithm Workflow

The CareerFind Recommendation Engine ([`src/lib/assessmentEngine.ts`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/src/lib/assessmentEngine.ts)) implements an **explainable, multi-attribute decision model (MCDM)** combined with **strict constraint programming** and **semantic skill graph mapping**.

### The 21 Assessment Dimensions

Every question is presented in clear, conversational language:

| # | Question Dimension | Internal ID | Data Type | Evaluated Scale / Choices | Purpose & Weight |
| :-: | :--- | :--- | :--- | :--- | :--- |
| **Q1** | **Technical & Engineering Orientation** | `technicalOrientation` | Scaled Spectrum | 1 (Creative/People) to 9 (Deep Code & AI) | Core Aptitude (35% of Component 2) |
| **Q2** | **Workplace Environment** | `workMode` | Multi-Choice | `remote`, `hybrid`, `onsite`, `field`, or `not_clear` | Work Setting (15% of Core Composite) |
| **Q3** | **Output Medium & Tangibility** | `outputMedium` | Scaled Spectrum | 9 (Software), 7 (Physical Builds), 5 (Art/Stage), 2 (Public Law) | Context Modifier ($\pm 8$ to $\pm 24$ pts) |
| **Q4** | **Financial Trajectory & Wealth Mindset** | `financialStrategy` | Scaled Spectrum | 10 (Equity/Upside), 8 (Corporate), 4 (Gov/PSU), 2 (Living Wage) | Context Modifier ($\pm 8$ to $\pm 18$ pts) |
| **Q5** | **Quantitative & Analytical Rigor** | `mathAnalyticalAptitude` | Scaled Spectrum | 1 (Little/No Math) to 9 (Advanced Math/Algorithms) | Core Aptitude (25% of Component 2) |
| **Q6** | **Structure vs. Ambiguity** | `ambiguityTolerance` | Scaled Spectrum | 1 (Strict SOPs) to 9 (Invent from Scratch) | Context Modifier ($\pm 8$ pts) |
| **Q7** | **Leadership & Influence Scope** | `leadershipScope` | Scaled Spectrum | 9 (Executive Command), 7 (Brand), 5 (Coaching), 2 (Solo Craft) | Context Modifier ($\pm 10$ to $\pm 15$ pts) |
| **Q8** | **Human Care & Social Welfare** | `helpingAndHumanImpact` | Scaled Spectrum | 1 (Commercial/Tech) to 10 (Clinical Healing) | Healthcare Category Affinity |
| **Q9** | **Creative Expression & Brand Storytelling** | `creativeDesignAptitude` | Scaled Spectrum | 9 (Cinematic/Screen), 7 (Campaigns), 5 (UX), 2 (Pure Logic) | Creative Category Affinity |
| **Q10** | **Physical Mastery & Tactical Presence** | `physicalDexterityTacticalCraft`| Scaled Spectrum | 9 (Athletics/Tactical), 7 (Industrial), 4 (Active), 2 (Desk) | Tactile Environment Alignment |
| **Q11** | **Technical vs. Practical Work Balance** | `technicalPracticalBalance` | Scaled Spectrum | 1 (100% Practical), 3 (30% Tech / 70% Prac), 6 (60/40), 7 (70/30), 9 (100% Tech) | Practical vs. Theoretical Alignment |
| **Q12** | **Sovereign Service & Public Sector** | `governanceLawPublicService`| Scaled Spectrum | 10 (Civil Services/Defence), 8 (PSUs/Railways), 6 (Law), 2 (Private)| Sovereign & Legal Category Affinity |
| **Q13** | **Lifelong Learning & Tech Velocity** | `continuousLearning` | Scaled Spectrum | 1 (Timeless Craft) to 9 (Rapid Tech Paradigm Shifts) | Core Aptitude (20% of Component 2) |
| **Q14** | **Feedback Cadence & Horizon** | `feedbackHorizon` | Scaled Spectrum | 9 (Immediate Live), 7 (Monthly Sprints), 2 (Multi-Year Legacy) | Context Modifier ($\pm 12$ to $\pm 16$ pts) |
| **Q15** | **Public Visibility & Spotlight** | `publicVisibility` | Scaled Spectrum | 9 (On-Camera/Runway), 7 (Spokesperson/Civil Leader), 2 (Backstage) | Context Modifier ($\pm 14$ to $\pm 22$ pts) |
| **Q16** | **Pressure Dynamics & Crisis Cadence** | `pressureDynamics` | Scaled Spectrum | 9 (Live Crisis/Audience) to 2 (Calm Low-Stress Routine) | Core Aptitude (20% of Component 2) |
| **Q17** | **Lifestyle Preferences & Avoidance Filter** | `lifestylePainPoints` | Multi-Select List | 14 Dealbreakers (commutes, burnout, micromanagement, etc.) | Avoidance Penalties & Relief Boosts |
| **Q18** | **Current Skillset & Practical Foundations** | `existingSkills` | Multi-Select List | 30 Practical Competencies (Coding, CAD, clinical, sports, etc.) | Skill Gap & Domain Bonuses |
| **Q19** | **Target Industry Sectors** | `preferredIndustries` | Multi-Select List | 17 Distinct Industry Sectors | Domain Match (35% of Core Composite) |
| **Q20** | **Core Professional Purpose** | `coreLifeDriver` | Scaled Spectrum | 10 (Nation Building), 8 (Commercial Growth), 6 (Artistic Truth), 4 (Healing) | Context Modifier ($\pm 10$ to $\pm 22$ pts) |
| **Q21** | **Life Non-Negotiables & Dealbreakers**| `nonNegotiables` | Multi-Select List | 12 Hard Standards (Daily fitness, family time, remote freedom, etc.) | Priority Guarantee ($\pm 16$ to $\pm 32$ pts) |

---

### Multi-Selection Scoring Mathematics & Minimum-Distance Formulation

To prevent the **Averaging Fallacy** (where selecting opposite extremes like coding ($9$) and cinema ($2$) results in an unhelpful average of $5.5$), CareerFind uses a **minimum-distance similarity metric**:

$$\text{Similarity}(D, T) = \max\left(0, 1 - \frac{\min_{v \in D} |v - T|}{9}\right)$$

Where:
- $D \subseteq \{1, 2, \dots, 10\}$ is the user's selected choice set.
- $T \in [1, 10]$ is the career profile's target rating.
- $\min_{v \in D} |v - T|$ calculates the shortest distance between any selected preference and the career.
- $9$ is the normalization constant across the 1–10 scale.

Selecting `"not_clear"` applies a neutral, non-penalizing score:
$$\text{Similarity}(\text{not\_clear}, T) = 0.75 \quad (75\%)$$

---

### Composite Scoring Formula & 5-Component Weights Breakdown

$$\text{Total Raw Score} = S_{\text{composite}} + 0.9 \cdot \Delta_{\text{affinity}} + \Delta_{\text{pain}} + \Delta_{\text{ambiguity}} + \Delta_{\text{skills}} + \Delta_{\text{finance}} + \Delta_{\text{medium}} + \Delta_{\text{visibility}} + \Delta_{\text{feedback}} + \Delta_{\text{driver}} + \Delta_{\text{leadership}} + \Delta_{\text{non-negotiables}} + \Delta_{\text{subspec}}$$

#### Core Composite Score Breakdown ($S_{\text{composite}}$):
$$S_{\text{composite}} = 0.35 \cdot S_{\text{domain}} + 0.30 \cdot S_{\text{aptitude}} + 0.15 \cdot S_{\text{workmode}} + 0.10 \cdot S_{\text{salary}} + 0.10 \cdot S_{\text{skills\_ratio}}$$

```
┌────────────────────────────────────────────────────────────────────────┐
│                   CORE COMPOSITE WEIGHT DISTRIBUTION                   │
├──────────────────────────────┬────────┬────────────────────────────────┤
│ Component                    │ Weight │ Evaluates                      │
├──────────────────────────────┼────────┼────────────────────────────────┤
│ 1. Domain & Industry Match   │  35%   │ Q19 Preferred Target Sectors   │
│ 2. Core Cognitive Aptitudes  │  30%   │ Q1 Tech, Q5 Math, Q16 Pressure,│
│                              │        │ Q13 Continuous Learning        │
│ 3. Work Environment & Mode   │  15%   │ Q2 Remote, Hybrid, Field, Site │
│ 4. Salary Trajectory         │  10%   │ Q4 Senior Compensation Ceiling │
│ 5. Skill Gap Ratio           │  10%   │ Q18 Possessed vs Required      │
└──────────────────────────────┴────────┴────────────────────────────────┘
```

---

### Contextual Modifiers, Pain Points & Non-Negotiables Engine

1. **Category Affinities ($\Delta_{\text{affinity}}$)**: Amplifies targeted sectors (Healthcare, Engineering, Creative Arts, Governance, Aviation, Sports).
2. **Lifestyle Pain Points ($\Delta_{\text{pain}}$, Q17)**: Penalizes careers violating quality-of-life preferences (e.g. $-16$ pts for desk-bound roles if user avoids sitting all day; $-18$ pts for constant travel).
3. **Non-Negotiables Guarantee ($\Delta_{\text{non-negotiables}}$, Q21)**: Applies $+16$ to $+22$ pts when conditions are met, and $-25$ to $-32$ pts when violated.

---

### The 17 Archetype Profiles & Classification Scoring Matrix

The engine evaluates 17 archetypes simultaneously and selects the highest scoring archetype:

| Archetype Key | Archetype Title | Dominant Scoring Dimensions |
| :--- | :--- | :--- |
| `systems` | **The Frontier Systems Architect** | Tech, Math, Learning, Code Skills |
| `sovereign_leader`| **The Sovereign Administrator & Nation Builder** | Governance, Nation Building Driver, Admin Skills |
| `brand_architect` | **The Brand Architect & Consumer Visionary** | Creative, Leadership, Visibility, Brand Skills |
| `screen_artist` | **The Cinematic Screen Artist & Magnetic Performer**| Creative, Visibility, Physical, Acting Skills |
| `healer` | **The Compassionate Clinical Healer** | Helping, Healthcare Industry, Medical Skills |
| `tactical` | **The High-Precision Tactical Operator** | Physical, Pressure, Aviation/Maritime, Nav Skills |
| `justice` | **The Guardian of Justice & Sovereign Policy** | Governance, Leadership, Law Industry, Legal Skills |
| `capital` | **The Quantitative Capital Allocator** | Math, Finance Strategy, Finance Skills |
| `creative` | **The Expressive Storyteller & Creative Visionary** | Creative Aptitude, Ambiguity, Art Skills |
| `founder` | **The High-Conviction Venture Founder** | Ambiguity, Finance Upside, Leadership |
| `dealmaker` | **The Strategic Commercial Dealmaker** | Leadership, Sales Skills, Commercial Growth |
| `builder` | **The Master Builder & Infrastructure Architect** | Physical, Math, Built Environment, CAD Skills |
| `craftsman` | **The Master Craftsman & Performance Optimizer** | Physical Dexterity, Tactical Craft, Sports |
| `academic` | **The Knowledge Pioneer & Academic Mentor** | Continuous Learning, Helping, Research Skills |
| `ai_builder` | **The Independent AI Builder & Maker** | Tech Orientation, Ambiguity, Code Skills |
| `mission_engineer`| **The Mission-Driven Climate & Systems Engineer** | CleanTech, Math, Sustainability Driver |
| `public_servant` | **The Dedicated Public Servant & Policy Leader** | Governance, Public Service Driver, Policy Skills |

---

### Personal Characteristics Review Synthesis

The engine synthesizes an individualized **Personal Characteristics Review** (`personalReview`) containing 8 structured attributes:
1. **Summary Paragraph**: Narrative synthesis of cognitive orientation, environment preferences, and motivations.
2. **Key Strengths**: Specific strengths identified from question responses (e.g., *Systems Thinking, Quantitative Reasoning, Crisis Composure*).
3. **Work Style Traits**: Preferred working dynamics and structure.
4. **Professional Inclinations**: Industry areas where the student's background creates natural leverage.
5. **Technical / Practical Balance**: Explicit ratio (e.g., *70% Technical – 30% Practical*).
6. **Work Environment Preference**: Remote, hybrid, on-site, or field orientation.
7. **Core Drives**: Primary fulfillment motivations.
8. **Work Situations to Avoid**: Filtered list of lifestyle conditions the user wants to avoid.

---

### Suitability Analysis for All 100 Careers

Every career in the encyclopedia is ranked from #1 to #100:
- **`rank`**: #1 to #100
- **`fitCategory`**:
  - `Excellent Fit`: Compatibility Score $\ge 85\%$
  - `Good Fit`: Compatibility Score $\ge 68\%$
  - `Moderate Fit`: Compatibility Score $\ge 48\%$
  - `Low Fit`: Compatibility Score $< 48\%$
- **`scoreOutOf10`**: Scaled compatibility rating out of 10.
- **`fitExplanation`**: Personalized explanation detailing why the role matches or where gaps exist.

---

## 📱 Core Application Modules

### MODULE 1: Interactive 21-Question Career Assessment & Visual Analytics Dashboard
*Route: [`/assessment`](http://localhost:3000/assessment)*
- **Question Wizard**: 21-step questionnaire with real-time category tracking, progress bar, multi-select toggles, and "Not Sure / Open" options.
- **Visual Analytics Dashboard**:
  - **Match Score Bar Chart**: Interactive bar chart comparing compatibility across all top 10 career recommendations.
  - **Skill Profile Donut Chart**: Pie chart comparing *Skills You Have* vs. *Skills to Develop* with a calculated career readiness percentage.
  - **Salary Trajectory Bar Chart**: Grouped bar chart displaying Entry, Mid, and Senior salary benchmarks for the top 5 matches.
  - **Multi-Dimension Radar Chart**: Normalized spider chart evaluating top careers across compatibility, work-life balance, learning difficulty, entry salary, and senior salary ceiling.
- **Personal Characteristics Review**: Comprehensive 8-point diagnostic.
- **Suitability Analysis for All 100 Careers**: Expandable list with fit badges, skill tags, and profile navigation.

---

### MODULE 2: 100-Career Encyclopedia & 5-Tab Profile Experience
*Routes: [`/careers`](http://localhost:3000/careers) and [`/careers/[slug]`](http://localhost:3000/careers/ai-ml-engineer)*
- Filterable directory across industry domains, salary sliders, work-life balance filters, and keyword search.
- **5-Tab Navigation System** on every single profile:
  1. **Overview:** Summary, key metrics, required education, advantages & disadvantages.
  2. **A Day in the Life:** Hour-by-hour chronological schedule, workload split (Execution, Collaboration, Triage, Strategy), and video documentaries.
  3. **Job Shadowing:** 4 learning pillars (Observation, Tool Inspection, Q&A Reality Check, Resume Review), verified host cards with 1-click booking, and NDA protocols.
  4. **Skills & Roadmap:** Essential technical skills, soft skills, tools stack, and career progression roadmap.
  5. **Compensation & Growth:** Entry, mid, and senior salary bands, 10-year projected demand growth, and international opportunities.

---

### MODULE 3: "A Day in the Life" Workday Documentary Library
*Route: [`/videos`](http://localhost:3000/videos)*
- 32 curated documentaries powered by privacy-enhanced YouTube embeds (`youtube-nocookie.com`).
- Features duration tags, seniority levels, location badges, and structured key takeaways checklists.
- Search and category filters with 1-click personal watchlist bookmarking.

---

### MODULE 4: Job Shadowing Marketplace & Conflict-Free Booking
*Route: [`/shadowing`](http://localhost:3000/shadowing)*
- Connects authenticated students with 15+ verified industry practitioners across AI, enterprise tech, robotics, clean energy, healthcare, culinary arts, aviation, law, finance, and government.
- Availability slot selection for **Virtual** and **In-Person** sessions.
- Interactive modal booking form capturing learning goals and background.
- Protected by Prisma database transactions with collision detection to prevent double-booking.

---

### MODULE 5: Student Hub & Progress Dashboard
*Route: [`/student/dashboard`](http://localhost:3000/student/dashboard)*
- Centralized tracking interface for students.
- Displays exploration progress percentage, latest assessment archetype, upcoming and completed shadowing sessions, and bookmarked careers and videos.

---

### MODULE 6: Multi-Career Comparative Evaluation Tool
*Route: [`/student/compare`](http://localhost:3000/student/compare)*
- Compare 2 to 4 professions side by side.
- **Dedicated Salary Ranges on Profession Cards**:
  - **Entry Level:** `$entrySalaryMin`k – `$entrySalaryMax`k
  - **Mid Level:** `$midSalaryMin`k – `$midSalaryMax`k
  - **Senior Level:** `$seniorSalaryMin`k – `$seniorSalaryMax`k+
- **Dimension Breakdown**: 8 normalized quantitative dimensions plus **Career Growth Progression** timelines showing sequential promotions, years of experience, and role scopes.
- **Salary Bands Comparison Chart**: Grouped bar chart comparing compensation across career stages side-by-side.
- **Top Skills Needed (Technical + Interpersonal)**:
  - Per-career skill cards with technical (cyan) and interpersonal (rose) badges.
  - Cross-career skill frequency distribution bar charts highlighting shared requirements.
- **Qualitative Matrix**: Work mode, required education, future demand outlook, and international mobility.

---

### MODULE 7: Administration, Analytics & Monitoring Cockpit
*Route: [`/admin/dashboard`](http://localhost:3000/admin/dashboard)*
- **Executive KPI Banner & System Status**: Displays **Total Users** (Students + Hosts), **Tracked Tab Clicks** (Student vs. Host split), **Avg Retention Span** (days + avg session duration), **Verification Queue** (pending host count), **Errors & Reports** (unresolved errors + open safety reports), and live System Health (`HEALTHY` / `ATTENTION` / `DEGRADED` with SQLite DB latency).
- **Tab 1 — User Analytics & Tab Clicks**: Time-window (`7d`, `14d`, `30d`, `all`) and category (`navigation`, `career_detail`, `portal`, `discovery_filter`) filters, CSV export, top tab leaderboards (Overall, Students, Host/Mentors), grouped Student vs. Host tab-click comparison charts, daily click trend lines, role-segmented retention cards (Avg/Max Retention Span, Avg/Median Session Duration, Multi-Day Return Rate %, DAU/WAU/MAU, Weekly Stickiness %, Clicks/Session), Cohort Retention Curve (Day 1, 3, 7, 14, 30), Session Duration Distribution (`< 2 min`, `2–10 min`, `10–20 min`, `20+ min`), and complete Tab-by-Tab Click Breakdown table.
- **Tab 2 — User Directory & Retention**: Searchable, role-filterable (`ALL`, `STUDENT`, `MENTOR`, `ADMIN`), sortable table displaying each user's Sessions, Tab Clicks, Avg Session Time, Retention Period (days), Most Clicked Tab, and Last Active date.
- **Tab 3 — Monitoring & Maintenance**: Live SQLite latency ping, server uptime, Node version, Heap/RSS memory, Database Inventory Counts (Users, Students, Verified Mentors, Careers, Curated Videos, Assessments, Shadow Bookings, Open Host Slots, Safety Reports), Platform Integrity Audits (hosts with 0 open slots, careers missing videos, stale pending bookings, unresolved errors), filterable System Diagnostic & Error Logs (`ALL`, `ERROR`, `WARN`, `INFO`), and maintenance actions (*Run Health Check*, *Cleanup Stale Bookings*, *Clear Resolved*, *Mark Resolved*, *Audit JSON* export).
- **Tabs 4–6 — Mentor Verification, Shadow Bookings & Safety Reports**: Approve or reject pending host applications with notes, oversee platform shadowing bookings, and resolve or dismiss safety & content reports.

---

### MODULE 8: Resume Builder Integration ("Build your Resume")
*External Destination: [`https://resumebuilder-omega-nine.vercel.app/`](https://resumebuilder-omega-nine.vercel.app/)*
- **Direct Navigation Tab**: Exposed as the **"Build your Resume"** tab (`nav_build_resume`, category `navigation`) in both the desktop navigation bar and mobile slide-down menu inside [`src/components/Navbar.tsx`](src/components/Navbar.tsx).
- **One-Click Redirection**: Clicking the tab navigates users directly to the companion Resume Builder web application (`https://resumebuilder-omega-nine.vercel.app/`).
- **Unload-Safe Beacon Click Telemetry**: Invokes `trackTabClick('nav_build_resume', 'Build your Resume', { tabCategory: 'navigation', route: 'https://resumebuilder-omega-nine.vercel.app/', useBeacon: true })` from [`src/lib/telemetry.ts`](src/lib/telemetry.ts), dispatching via `navigator.sendBeacon` (with `fetch(..., { keepalive: true })` fallback) so every click is persisted to `POST /api/analytics/track` before the browser leaves CareerFind.
- **Full Admin Analytics Parity**: Aggregated identically to all other primary navigation tabs inside [`/api/admin/analytics`](src/app/api/admin/analytics/route.ts) and [`AdminUserAnalyticsTab.tsx`](src/components/admin/AdminUserAnalyticsTab.tsx) (Student vs. Host/Mentor click splits, audience share %, unique user counts, top-tab leaderboards, daily click trends, CSV export, and realistic baseline data in [`prisma/seedAnalytics.js`](prisma/seedAnalytics.js)).

---

## 📡 Verified API Route Specifications

Every endpoint is verified in [`src/app/api/`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/src/app/api):

| Method | Endpoint | Description | Role / Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/auth/me` | Retrieve currently authenticated user session and profile | Public / Any |
| `POST` | `/api/auth/login` | Authenticate user with email and password | Public |
| `POST` | `/api/auth/register` | Create a new student or mentor account | Public |
| `POST` | `/api/auth/logout` | Clear HTTP-only session cookie | Authenticated |
| `GET` | `/api/auth/google` | Initiate Google OAuth 2.0 sign-in flow | Public |
| `GET` | `/api/auth/google/callback` | Handle Google OAuth callback and issue session cookie | Public |
| `POST` | `/api/analytics/track` | Record tab clicks, session retention heartbeats, and client errors | Public / Authenticated |
| `POST` | `/api/assessment` | Score 21-question assessment and return recommendations & review | Public / Student |
| `GET` | `/api/careers` | Filter, search, and list career profiles | Public |
| `POST` | `/api/careers/save` | Toggle career bookmark in student profile | Student |
| `GET` | `/api/videos` | Query curated Day-in-the-Life video library | Public |
| `POST` | `/api/videos` | Submit community video recommendation | Authenticated |
| `POST` | `/api/videos/bookmark` | Toggle video watchlist bookmark | Student |
| `GET` | `/api/shadowing/professionals` | Query verified mentors and published open slots | Public |
| `POST` | `/api/shadowing/book` | Book a shadowing slot with transaction conflict lock | Student |
| `DELETE`| `/api/student/bookings` | Cancel an upcoming student booking (> 3 days prior) and release slot | Student |
| `GET` | `/api/mentor/bookings` | View incoming and scheduled shadowing sessions | Mentor |
| `PATCH`| `/api/mentor/bookings` | Approve, reject, or submit feedback on bookings | Mentor |
| `GET` | `/api/mentor/slots` | Fetch mentor's published availability slots | Mentor |
| `POST` | `/api/mentor/slots` | Publish a new virtual or in-person time slot | Mentor |
| `DELETE`| `/api/mentor/slots` | Remove an unbooked time slot | Mentor |
| `GET` | `/api/student/dashboard` | Aggregate student metrics, bookings, and saved profiles | Student |
| `GET` | `/api/admin/overview` | Fetch platform KPIs, verification queue, bookings, and reports | Admin |
| `GET` | `/api/admin/analytics` | Compute student vs. host tab clicks, retention curves, and user directory | Admin |
| `GET` | `/api/admin/monitoring` | Fetch server health, DB inventory, integrity audits, and system logs | Admin |
| `POST` | `/api/admin/monitoring` | Execute maintenance actions (health check, stale cleanup, resolve logs) | Admin |
| `POST` | `/api/admin/verify-mentor` | Approve or reject mentor verification credentials | Admin |
| `PATCH`| `/api/admin/reports` | Resolve or dismiss moderation reports | Admin |

---

## 📊 Observability, Telemetry & Structured Logging

CareerFind features a unified observability architecture built for production debuggability, error tracking, and scale without external vendor lock-in.

### Client-Side Telemetry Implementation (`src/lib/telemetry.ts`)

Lightweight, browser-safe telemetry utility backed by `POST /api/analytics/track`:
```ts
import { track, trackTabClick, sendRetentionHeartbeat, trackError, measure } from '@/lib/telemetry';

// 1. Track navigation/filter tab clicks (with optional unload-safe sendBeacon for external links)
trackTabClick('nav_build_resume', 'Build your Resume', {
  tabCategory: 'navigation',
  route: 'https://resumebuilder-omega-nine.vercel.app/',
  useBeacon: true,
});

// 2. Track named events with custom metadata
track('assessment_started', { totalSteps: 21 });
track('compare_career_added', { slug: 'ai-ml-engineer' });

// 3. Emit retention heartbeats & page views (used by AnalyticsTracker.tsx)
sendRetentionHeartbeat({ type: 'page_view', route: '/careers', durationDeltaSec: 12 });

// 4. Track errors with sanitized context (also forwarded to SystemLog)
trackError(err, { component: 'CareerComparisonVisualizer', action: 'render' });

// 5. Measure async execution duration
const data = await measure('fetch_recommendations', () => fetchRecommendations());
```

#### Event Catalog:
- `tab_clicked`: Recorded for every primary nav link (including `Build your Resume`), portal link, career dossier tab, and discovery filter via `trackTabClick` -> `TabClickEvent`.
- `session_start` / `session_heartbeat` / `page_view`: Emitted by [`AnalyticsTracker.tsx`](src/components/AnalyticsTracker.tsx) via `sendRetentionHeartbeat` -> `UserSession`.
- `assessment_started`: Triggered when question 1 is answered.
- `assessment_completed`: Emitted with `archetypeTitle` and recommendations count.
- `assessment_restarted`: User resets assessment.
- `compare_viewed`: Compare page accessed.
- `compare_career_added` / `compare_career_removed`: Careers modified in comparison tool.
- `booking_submitted` / `booking_confirmed`: Shadowing reservations.
- `error_encountered`: Centralized client-side error capture (`SystemLog`).

### Server-Side Structured Leveled Logger (`src/lib/logger.ts`)

- **Structured JSON-Ready Logging**: Emits timestamped, leveled logs (`debug`, `info`, `warn`, `error`) tagged by module name (e.g. `[API:Assessment]`, `[Prisma:SlowQuery]`, `[Auth]`).
- **Configurable Severity**: Controlled via the `LOG_LEVEL` environment variable (`debug`, `info`, `warn`, `error`). In production, defaults to `info` and higher; in development, captures full `debug` traces.
- **Safe Error Normalization**: The `formatError(err)` helper cleanly extracts error names, messages, and dev-only stack traces while preventing secret leaks.

```ts
import { logger, formatError } from '@/lib/logger';
const log = logger('API:Assessment');

log.info('Recommendation request received', { dimensionsCount: 21 });
log.error('Assessment computation failed', { error: formatError(err) });
```

### Database Performance & Slow Query Detection (`src/lib/prisma.ts`)

Integrated directly into the Prisma Client singleton:
```ts
// In development, automatically flags queries exceeding 200ms
client.$on('query', (e: { query: string; duration: number }) => {
  if (e.duration > 200) {
    log.warn('Slow Prisma query detected', {
      query: e.query,
      duration_ms: e.duration,
    });
  }
});
```

---

## 🛠️ Debugging, Error Handling & Recovery Architecture

### Automatic Chunk Load Error Recovery (`ChunkErrorRecovery.tsx`)

Next.js single-page applications can experience `ChunkLoadError` when a new build is deployed or local cache is stale. CareerFind includes a global recovery listener in [`src/components/ChunkErrorRecovery.tsx`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/src/components/ChunkErrorRecovery.tsx):
- Detects `ChunkLoadError` and script loading failures.
- Logs the error via `trackError(err, { context: 'ChunkLoadErrorRecovery' })`.
- Performs an automated session-debounced reload (max once per 10 seconds) to fetch updated chunks cleanly.

### Global Next.js Error Boundary (`global-error.tsx`)

A root error boundary in [`src/app/global-error.tsx`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/src/app/global-error.tsx) catches unhandled exceptions across server components:
- Logs error digest and details to telemetry.
- Renders an accessible fallback UI with **"Try Again"** (state reset) and **"Reload Page"** actions.

### Database Diagnostics & Inspection Scripts

CareerFind includes built-in scripts to inspect and repair database state:
```bash
# Verify SQLite table counts and database connectivity
node check_db.js

# Launch visual database browser
npx prisma studio
```

### Common Debugging Scenarios & Resolution Workflows

#### 1. Stale Git Index Lock on Windows
- **Symptom:** `fatal: Unable to create '.git/index.lock': Permission denied`.
- **Resolution:** Remove the stale lock file using PowerShell:
  ```powershell
  Remove-Item -Force .git/index.lock -ErrorAction SilentlyContinue
  ```

#### 2. Port Collision (`EADDRINUSE: 3000`)
- **Symptom:** `Error: listen EADDRINUSE: address already in use :::3000`.
- **Resolution:** Start Next.js on an alternate port:
  ```bash
  npx next dev -p 3001
  ```

#### 3. Database Schema Drift
- **Symptom:** Missing columns or relation mismatch errors in Prisma queries.
- **Resolution:**
  ```bash
  npx prisma db push
  npx prisma generate
  ```

---

## 🔌 Integrations Architecture

### Three.js Interactive 3D & Dual-Theme UI Layer
CareerFind integrates **Three.js** (`^0.187.0`) as a theme-reactive WebGL layer engineered for smooth performance and crisp readability in both **Dark** and **Light** modes:
- **Global Ambient 3D Backdrop ([`src/components/ThreeAmbientCanvas.tsx`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/src/components/ThreeAmbientCanvas.tsx))**: Dynamically mounted in [`src/app/layout.tsx`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/src/app/layout.tsx) via [`src/components/ThreeSceneMount.tsx`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/src/components/ThreeSceneMount.tsx) (`ssr: false`). Renders a soft-sprite 3D particle field and distant geometric wireframes with subtle pointer parallax, `prefers-reduced-motion` support, tab-visibility pausing, and full GPU resource disposal on unmount.
- **Interactive Hero Career Constellation ([`src/components/ThreeHeroConstellation.tsx`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/src/components/ThreeHeroConstellation.tsx))**: Embedded in the landing hero ([`src/app/page.tsx`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/src/app/page.tsx)), displaying three tilted orbital rings representing CareerFind's core career domains (Technology/Indigo, Business/Amber, Emerging/Emerald) with pulsing nodes and connecting filaments that respond to cursor motion.
- **Live Dark & Light Theme Synchronization ([`src/lib/useThemeMode.ts`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/src/lib/useThemeMode.ts))**: Observes `html.light` / `html.dark` class mutations and `'careerfind-theme-change'` events from [`Navbar.tsx`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/src/components/Navbar.tsx) to switch WebGL palettes, fog colors, opacity, and blending (`AdditiveBlending` in dark mode, `NormalBlending` in light mode) in real time without page reload.
- **High-Contrast Light Mode Design System ([`src/app/globals.css`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/src/app/globals.css))**: Coordinates semantic surface tokens, `.btn-contrast-cta` / solid / tinted buttons, `.banner-*` containers, and [`src/lib/categoryBadge.ts`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/src/lib/categoryBadge.ts) result badges for WCAG-compliant legibility across all routes.

### Recharts Visual Data Layer
- **Responsive Design**: All visualizations wrap in `<ResponsiveContainer width="100%" height={...}>`.
- **Theme-Aware Tooltips & Palettes**: Powered by `useThemeMode()` (`chartPalette`) so grid lines, axis ticks, legends, tooltips, and series colors automatically adapt between Dark and Light themes.
- **Accessible Colors**: Coordinated high-contrast color ramps across assessment results, side-by-side comparisons, and admin analytics dashboards.

### Prisma ORM & Embedded SQLite
- **Embedded Storage**: Stored at `prisma/dev.db`.
- **Singleton Connection Pool**: Attached to `globalThis` in development to prevent connection exhaustion during hot module reloading.

### Cookie-Based JWT Authentication
- **HTTP-Only Cookies**: Tokens cannot be accessed via client-side JavaScript (`document.cookie`), mitigating XSS token theft.
- **SameSite Protection**: Set to `Lax` to prevent Cross-Site Request Forgery (CSRF).

### Privacy-Enhanced YouTube Video Embeds
- Embeds load from `https://www.youtube-nocookie.com/embed/{id}`.
- Prevents YouTube from setting tracking cookies until the user plays the video.

### External Analytics & Observability Sinks
Both `logger.ts` and `telemetry.ts` feature clean single-dispatch functions:
- **Telemetry (`src/lib/telemetry.ts`)**: Replace `dispatch()` to route events to PostHog, Mixpanel, Datadog RUM, or Amplitude.
- **Logging (`src/lib/logger.ts`)**: Replace `emit()` to forward structured logs to Datadog, Sentry, Axiom, or Logtail.

---

## 🔧 Maintenance Practices & Operational Guide

### Adding & Modifying Career Profiles
1. Open the relevant file in `prisma/data/` (e.g. `prisma/data/techCareers.js`).
2. Define the new profile ensuring all 26 required fields are provided.
3. Sync the database:
   ```bash
   node prisma/seed.js
   ```

### Database Schema Migrations & Seeding
```bash
# Push schema updates
npx prisma db push

# Re-seed test mentors, careers, and videos
node prisma/seed.js
```

### Database Backups & Disaster Recovery
Because CareerFind uses SQLite, backing up the database requires copying the single file:
```bash
# Windows PowerShell Backup
Copy-Item "prisma\dev.db" "prisma\dev.db.backup"

# Linux / macOS Backup
cp prisma/dev.db prisma/dev.db.backup
```

### TypeScript Compile-Time Verification
Run type analysis across all pages, components, and libraries:
```bash
npx tsc --noEmit
```

### Production Build Optimization & Cache Strategy
```bash
# Clean build and compile production bundle
npm run build

# Start production server
npm run start
```

---

## ⚡ Performance & Page Optimization Architecture

CareerFind applies client-side, rendering, and server-side performance optimizations while preserving identical UI and business logic:

### 1. Debouncing, Throttling & Request Cancellation
- **Search Debouncing (`useDebouncedValue` in [`src/lib/perf.ts`](src/lib/perf.ts))**: Debounces search queries (`250ms` on [`/careers`](src/app/careers/page.tsx), [`/videos`](src/app/videos/page.tsx), and [`/shadowing`](src/app/shadowing/page.tsx); `180ms` in [`AdminUserDirectoryTab`](src/components/admin/AdminUserDirectoryTab.tsx) and [`AdminUserAnalyticsTab`](src/components/admin/AdminUserAnalyticsTab.tsx)) to prevent redundant API calls and table re-filtering on every keystroke.
- **`requestAnimationFrame` Throttling (`throttleRaf` in [`src/lib/perf.ts`](src/lib/perf.ts))**: Coalesces high-frequency `resize` and `ResizeObserver` events in [`Navbar`](src/components/Navbar.tsx), [`ThreeAmbientCanvas`](src/components/ThreeAmbientCanvas.tsx), and [`ThreeHeroConstellation`](src/components/ThreeHeroConstellation.tsx) to at most once per animation frame.
- **In-Flight Request Cancellation (`AbortController`)**: Cancels superseded fetches across route transitions and rapid filter/range changes in [`Navbar`](src/components/Navbar.tsx), [`careers/page.tsx`](src/app/careers/page.tsx), [`videos/page.tsx`](src/app/videos/page.tsx), [`shadowing/page.tsx`](src/app/shadowing/page.tsx), [`CareerDetailClient.tsx`](src/app/careers/%5Bslug%5D/CareerDetailClient.tsx), [`student/compare/page.tsx`](src/app/student/compare/page.tsx), [`student/dashboard/page.tsx`](src/app/student/dashboard/page.tsx), [`student/saved/page.tsx`](src/app/student/saved/page.tsx), and [`admin/dashboard/page.tsx`](src/app/admin/dashboard/page.tsx).

### 2. Code Splitting, Lazy Loading & Bundle Reduction
- **Client/Server Engine Separation ([`src/lib/assessmentQuestions.ts`](src/lib/assessmentQuestions.ts) & [`src/lib/assessmentEngine.ts`](src/lib/assessmentEngine.ts))**: Extracted client-facing `ASSESSMENT_QUESTIONS` and TypeScript interfaces from the 111KB server scoring engine so the `/assessment` client bundle excludes server-only scoring code.
- **Dynamic Route & Modal Splitting (`next/dynamic`)**: Lazy-loads [`AssessmentResultsView`](src/app/assessment/AssessmentResultsView.tsx) (warmed on the final questionnaire steps), [`pdfReportGenerator`](src/lib/pdfReportGenerator.ts) (imported on report download), heavy admin tabs ([`AdminUserAnalyticsTab`](src/components/admin/AdminUserAnalyticsTab.tsx), [`AdminUserDirectoryTab`](src/components/admin/AdminUserDirectoryTab.tsx), [`AdminMonitoringTab`](src/components/admin/AdminMonitoringTab.tsx)), and modals (`VideoModal`, `BookingModal`, `ShadowingAuthGate`) only when needed.
- **Native Image Lazy Loading**: Adds `loading="lazy"` and `decoding="async"` to YouTube thumbnail `<img>` elements across Home, Videos, Career Detail, Student Dashboard, and Saved Watchlist views.

### 3. Incremental Rendering, Memoization & Caching
- **Progressive Chunked Rendering (`useIncrementalSlice` in [`src/lib/perf.ts`](src/lib/perf.ts))**: Uses `IntersectionObserver` and React 18 `startTransition` to incrementally mount large grids and tables (careers, videos, mentors, suitability rankings, admin user directory, and diagnostic logs) without blocking initial layout or altering visuals.
- **React Memoization (`React.memo`, `useMemo`, `useCallback`)**: Memoizes [`CareerCard`](src/components/CareerCard.tsx), [`ProfileAvatar`](src/components/ProfileAvatar.tsx), [`CareerComparisonVisualizer`](src/components/CareerComparisonVisualizer.tsx), `VideoCard`, `MentorCard`, admin tab views, `useThemeMode` palettes, `Set`-based saved/bookmarked lookups, and parsed career JSON/chart datasets.
- **Client & Server Response Caching**:
  - **Client TTL Cache (`cachedFetchJson` / `invalidateFetchCache` in [`src/lib/perf.ts`](src/lib/perf.ts))**: Caches GET responses with automatic in-flight deduplication and invalidation after mutations (saves, bookmarks, video submissions, bookings).
  - **Server TTL Cache ([`src/lib/serverCache.ts`](src/lib/serverCache.ts))**: Caches catalog queries in [`/api/careers`](src/app/api/careers/route.ts), [`/api/videos`](src/app/api/videos/route.ts), and [`/api/assessment`](src/app/api/assessment/route.ts), paired with `?fields=card` slim field projection for `/careers`, React `cache()` request deduplication and parallel queries in [`careers/[slug]/page.tsx`](src/app/careers/%5Bslug%5D/page.tsx), and pruned queries in [`/api/student/dashboard`](src/app/api/student/dashboard/route.ts).

### 4. Web Workers, WebGL & Reflow/Repaint Optimization
- **Web Worker Offloading ([`src/lib/pdfReportGenerator.ts`](src/lib/pdfReportGenerator.ts))**: Runs SVG radar chart and printable HTML report assembly inside a dedicated Blob Web Worker (`generateAssessmentReportHtmlInWorker`) with synchronous fallback so report generation does not block the main UI thread.
- **WebGL Render Loop & Allocation Control ([`ThreeAmbientCanvas.tsx`](src/components/ThreeAmbientCanvas.tsx), [`ThreeHeroConstellation.tsx`](src/components/ThreeHeroConstellation.tsx))**: Reuses `THREE.Matrix4` (`invRoot`), precomputed theme color palettes, and `FogExp2` instances to prevent per-frame GC churn; suspends `requestAnimationFrame` when the browser tab is hidden (`visibilitychange`) or when the hero canvas is scrolled off-screen (`IntersectionObserver`); renders a single static frame for `prefers-reduced-motion`; and caps ambient backdrop pixel ratio at `1.5`.
- **Listener Lifecycle Optimization ([`AnalyticsTracker.tsx`](src/components/AnalyticsTracker.tsx))**: Tracks route changes via `pathnameRef` so heartbeat intervals and `visibilitychange` / `pagehide` listeners attach once per mount.

---

## 🔍 Search Engine Optimization (SEO) & Answer Engine Optimization (AEO)

CareerFind is engineered for organic search discoverability (Google, Bing) as well as AI answer and generative search engines (ChatGPT, Perplexity, Claude) without altering application UX or visual styling.

### 1. Technical SEO & Crawlability
- **Dynamic XML Sitemap ([`src/app/sitemap.ts`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/src/app/sitemap.ts))**: Automatically indexes all public discovery routes (`/`, `/careers`, `/assessment`, `/videos`, `/student/compare`, `/shadowing`, `/about`) alongside all career dossier pages (`/careers/[slug]`) queried from SQLite via Prisma.
- **Robots Directives ([`src/app/robots.ts`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/src/app/robots.ts))**: Permits crawling of public career guides, tools, and `/llms.txt` while blocking private dashboards, authentication pages, and API routes (`/api/`, `/admin/`, `/student/dashboard`, `/student/saved`, `/mentor/`, `/auth/`).
- **Canonical URLs & Metadata Base ([`src/lib/seo.ts`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/src/lib/seo.ts), [`src/app/layout.tsx`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/src/app/layout.tsx))**: Configures `metadataBase` (from `NEXT_PUBLIC_SITE_URL` / `SITE_URL`), title templates (`%s | CareerFind`), self-referencing canonical URLs on every public route, and `noindex, nofollow` metadata wrappers on private/auth route segments.
- **Compression, Image Formats & API Indexing Headers ([`next.config.mjs`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/next.config.mjs))**: Enables HTTP compression, disables `X-Powered-By`, configures AVIF/WebP image delivery with `remotePatterns`, adds `X-Content-Type-Options: nosniff` and `Referrer-Policy`, and sets `X-Robots-Tag: noindex, nofollow` on `/api/:path*`.
- **Resource Preconnections**: Root layout `<head>` preconnects to `images.unsplash.com` and `img.youtube.com` and DNS-prefetches `www.youtube.com` to improve LCP.

### 2. On-Page & Dynamic Route Metadata
- **Dynamic Career Metadata (`generateMetadata` in [`src/app/careers/[slug]/page.tsx`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/src/app/careers/%5Bslug%5D/page.tsx))**: Generates unique `<title>`, `<meta name="description">`, keywords, canonical URLs, Open Graph (`article`), and Twitter/X Cards populated from each career's compensation range, typical work environment, and demand outlook (with `noIndex: true` when a slug is not found).
- **Route-Level Metadata Wrappers**: Dedicated `layout.tsx` metadata wrappers provide unique titles, descriptions, canonicals, `googleBot` rich-preview directives (`max-image-preview: large`, `max-snippet: -1`, `max-video-preview: -1`), and social previews for `/careers`, `/assessment`, `/videos`, `/student/compare`, and `/shadowing`, while enforcing `noindex, nofollow` (`nocache: true`) on `/auth/*`, `/student/dashboard`, `/student/saved`, `/mentor/*`, and `/admin/dashboard`.
- **Social Sharing & Manifest Assets**: Includes [`src/app/opengraph-image.tsx`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/src/app/opengraph-image.tsx) (`1200x630` dynamic OG card), [`src/app/icon.svg`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/src/app/icon.svg), and [`src/app/manifest.ts`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/src/app/manifest.ts) (`/manifest.webmanifest`).

### 3. Structured Data (Schema.org JSON-LD) & AEO / GEO
- **Global Graph (`Organization` + `WebSite`)**: Embedded in [`src/app/layout.tsx`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/src/app/layout.tsx), including `knowsAbout` entity topics and a `SearchAction` schema targeting `/careers?search={search_term_string}`.
- **Public Page & FAQ Schemas**: Public discovery routes inject `WebPage`, `CollectionPage` (`/careers`, `/videos`), or `AboutPage` (`/about`) alongside `BreadcrumbList`, while `/`, `/about`, and `/assessment` emit factual `FAQPage` schemas covering career matching, Day-in-the-Life documentaries, job shadowing, and Trust & Safety protocols.
- **Career Dossier Rich Schemas**: Every `/careers/[slug]` page emits `WebPage`, `Occupation` (with `MonetaryAmountDistribution` entry & senior salary ranges, `educationRequirements`, `skills`, and `responsibilities`), `BreadcrumbList`, factual career `FAQPage`, and `VideoObject` schemas for linked documentaries.
- **AI Answer Engine Index ([`src/app/llms.txt/route.ts`](file:///c:/Users/abhi%20vivobook/Desktop/CarrerFind/src/app/llms.txt/route.ts))**: Exposes `/llms.txt` (`text/plain`) dynamically from Prisma with structured platform capabilities, canonical links, salary ranges, and demand outlooks for every career profile so LLM/answer engines can parse and cite CareerFind accurately.

---

## 🛡️ Trust, Safety & In-Person Protocols

1. **Host Verification Protocol**: Practitioners must verify professional identity and credentials before receiving verified status.
2. **Approved Environments Only**: In-person shadowing occurs exclusively in authorized corporate or institutional workspaces.
3. **Confidentiality & Non-Disclosure (NDA)**: Digital agreements prevent unauthorized disclosure of proprietary systems or client data.
4. **Moderation & Incident Escalation**: Direct administrative review workflows for safety reports.

---

## 👥 Platform Roles: Student / Professional, Host / Mentor & Admin

CareerFind provides a unified **Sign In / Sign Up** experience at [`/auth/login`](http://localhost:3000/auth/login) (supporting **Email + Password** and **Continue with Google**; `/auth/register` redirects there automatically). After signing in, the navigation bar automatically assigns your role icon, portal link, and workspace tools based on your account role:

### 1. Student / Professional (`STUDENT`)
Designed for college students, graduates, and working professionals exploring career paths or transitions:
- **Career Assessment & Matches (`/assessment`)**: Complete the 21-question assessment to receive archetype insights, visual analytics, and ranked suitability scores across all careers.
- **Career Library & Comparison (`/careers`, `/student/compare`)**: Inspect detailed career dossiers and compare 2 to 4 professions side by side.
- **Saved Portfolio & Watchlist (`/student/saved`)**: Bookmark target careers and Day-in-the-Life documentaries for quick access.
- **Job Shadowing Booking (`/shadowing`)**: Sign in as a Student / Professional to browse verified industry hosts and book 1-on-1 virtual or in-person shadowing sessions.
- **Student Hub (`/student/dashboard`)**: Track exploration progress, assessment recommendations, saved careers/videos, and upcoming or completed shadowing bookings.

### 2. Host / Mentor (`MENTOR`)
Designed for verified industry practitioners and domain leaders who host learners for real-world job shadowing:
- **Mentor Portal (`/mentor/dashboard`)**: View host ratings, review incoming student shadowing requests, approve or decline bookings, and record post-session feedback.
- **Availability Management (`/mentor/availability`)**: Publish and manage virtual (`ONE_ON_ONE`, `WEBINAR`) or in-person (`IN_PERSON`, `SEMINAR`) shadowing time slots with meeting links, locations, and capacity controls.
- **Verified Host Profile**: Appear in the Job Shadowing Marketplace and relevant `/careers/[slug]` **Job Shadowing** tabs once verified.

### 3. Admin (`ADMIN`)
Designed for platform administrators overseeing analytics, user engagement, system reliability, and Trust & Safety at [`/admin/dashboard`](http://localhost:3000/admin/dashboard) (protected by server-side `ADMIN` role authorization):
- **All Platform Analytics & KPIs**: View executive summary metrics including Total Users (Students + Hosts), Tracked Tab Clicks (split by Students vs. Host/Mentors), Average Retention Span and Session Duration, Mentor Verification Queue count, Unresolved Errors & Safety Reports count, and real-time System Health status (`HEALTHY` / `ATTENTION` / `DEGRADED`).
- **User Clicks & Tab Telemetry**: Filter by time window (`Last 7 Days`, `Last 14 Days`, `Last 30 Days`, `All Time`) and tab category (`navigation`, `career_detail`, `portal`, `discovery_filter`), inspect grouped Student vs. Host/Mentor tab-click comparison bar charts, view Top Tab Leaderboards (Overall, Most Clicked by Students, Most Clicked by Host/Mentors with audience share % and unique user counts), track Daily Tab Clicks Trends, browse the Complete Tab-by-Tab Click Breakdown table, and export analytics as CSV.
- **User Retention & Engagement Tracking**: Analyze role-separated retention metrics for Students and Host/Mentors — Active vs. Registered user counts, Average & Max Retention Span (days), Average & Median Session Duration, Multi-Day Return Rate %, DAU / WAU / MAU, Weekly Stickiness %, Avg Clicks/Session, Cohort Retention Curves (Day 1, Day 3, Day 7, Day 14, Day 30), Session Duration Distribution buckets (`< 2 min`, `2–10 min`, `10–20 min`, `20+ min`), and the searchable/sortable **User Directory & Retention** table showing each individual user's sessions, tab clicks, average session time, retention period, most clicked tab, and last active date.
- **Website Monitoring, Integrity Audits & Maintenance**: Monitor live SQLite query latency, server uptime, Node.js runtime, heap/RSS memory, tracked events, Database Inventory counts, Platform Integrity Checks (hosts with 0 open slots, careers missing video embeds, stale pending bookings, unresolved error logs), diagnostic logs (`ALL`, `ERROR`, `WARN`, `INFO`), and run maintenance actions (*Run Health Check*, *Cleanup Stale Bookings*, *Clear Resolved Logs*, *Audit JSON* export).
- **Verification, Bookings & Moderation Oversight**: Approve or reject pending Host/Mentor identity verifications, inspect platform job shadowing bookings, and resolve or dismiss safety & content reports.

### Sample Pre-Seeded Accounts (`password123`)

| Role | Name | Title / Focus | Email |
| :--- | :--- | :--- | :--- |
| 🎓 **Student / Professional** | **Alex Chen** | Undergraduate CS & CogSci @ UC Berkeley | `alex.chen@university.edu` |
| 💼 **Mentor** | **Dr. Priya Sharma** | Staff AI Engineer @ Google DeepMind | `priya.sharma@deepmind.com` |
| 💼 **Mentor** | **Marcus Vance** | Lead Forward Deployed Engineer @ Palantir | `marcus.vance@palantir.com` |
| 💼 **Mentor** | **Aarav Mehta** | Global Brand Director @ Unilever Ecosystem | `aarav.brand@unilever.com` |
| 💼 **Mentor** | **Natasha Roy** | Screen Actor & Voice Artist @ Motion Pictures | `natasha.actor@cinema.com` |
| 💼 **Mentor** | **Vikram Rathore** | High-Performance Athletic Director | `vikram.coach@athletics.org` |
| 💼 **Mentor** | **Rajeshwar Singh** | Principal Operations Director Retd. @ IRMS | `rajeshwar.irms@railways.gov.in` |

---

## 💻 Complete Step-by-Step Local Setup & Execution Guide

### Prerequisites
- **Node.js**: `v18.17.0+`, `v20.x`, or `v22.x`
- **Package Manager**: `npm` or `pnpm`
- **Git**: Installed and configured on your PATH

### Step 1: Clone the Repository
```bash
git clone https://github.com/AbhinavPandey12/CarrerFind---Best-Carrer-for-You.git
cd CarrerFind---Best-Carrer-for-You
```

### Step 2: Install Project Dependencies
```bash
npm install
```

### Step 3: Initialize SQLite Database & Push Prisma Schema
```bash
npx prisma db push
```

### Step 4: Seed Comprehensive Data
```bash
node prisma/seed.js
```

### Step 5: Start the Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### Step 6: Verify TypeScript & Build for Production
```bash
# Verify static typing
npx tsc --noEmit

# Compile production bundle
npm run build
```

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
