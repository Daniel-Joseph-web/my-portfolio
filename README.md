<div align="center">

# `> JOSEPH DANIEL_`

### COMPUTER ENGINEERING STUDENT | BUILDER | TECHNOLOGY ENTHUSIAST

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=20&duration=2500&pause=700&color=FF7A18&center=true&vCenter=true&width=650&lines=Exploring+the+world+of+Embedded+Systems;Building+with+Arduino+%26+ESP32;Connecting+Hardware+%2B+Software;Learning+IoT%2C+Robotics+%26+AI;Turning+ideas+into+working+systems." alt="Animated introduction" />

[![Portfolio](https://img.shields.io/badge/PORTFOLIO-FF7A18?style=for-the-badge&logo=vercel&logoColor=white)](https://daniel-joseph-portfolio.vercel.app)
[![LinkedIn](https://img.shields.io/badge/LINKEDIN-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/joseph-daniel-104b14296)
[![GitHub](https://img.shields.io/badge/GITHUB-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Daniel-Joseph-web)

</div>

---

<div align="center">

### `> SYSTEM PROFILE_`

<img src="https://img.shields.io/badge/NAME-Joseph_Daniel-0B0B0D?style=flat-square&labelColor=FF7A18" alt="Name — Joseph Daniel" />
<img src="https://img.shields.io/badge/EDUCATION-Computer_Engineering_%C2%B7_OAU-0B0B0D?style=flat-square&labelColor=FF7A18" alt="Education — Computer Engineering, Obafemi Awolowo University" />
<br/>
<img src="https://img.shields.io/badge/FOCUS-Hardware_%2B_Software_Integration-0B0B0D?style=flat-square&labelColor=FF7A18" alt="Focus — hardware plus software integration" />
<img src="https://img.shields.io/badge/INTERESTS-Embedded_%C2%B7_IoT_%C2%B7_Robotics_%C2%B7_AI-0B0B0D?style=flat-square&labelColor=FF7A18" alt="Interests — embedded systems, IoT, robotics and AI" />

<br/><br/>

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=15&duration=2000&pause=800&color=FF7A18&center=true&vCenter=true&width=520&height=32&lines=Learn.+Build.+Test.+Improve.;%24+status%3A+continuously+building%E2%80%A6" alt="Animated mindset — Learn. Build. Test. Improve. Status: continuously building." />

</div>

## `01 / ABOUT_ME`

I'm a Computer Engineering student at **Obafemi Awolowo University (OAU)** interested in building technology that connects the physical and digital worlds.

I enjoy understanding how hardware and software interact, solving practical problems, and turning engineering ideas into working systems.

My current learning journey focuses on:

- Embedded systems and microcontroller programming.
- Internet of Things (IoT) and connected devices.
- Robotics and automation.
- Software development.
- Artificial Intelligence and intelligent systems.

I believe engineering is more than writing code or connecting components. It is about understanding a problem, designing a system, testing assumptions and improving the solution.

## `02 / TECH_STACK`

**Currently working with and exploring:**

| Area | Technologies |
|---|---|
| Programming Languages | C / C++ · TypeScript · Python |
| Embedded & Microcontrollers | Arduino, ESP32 |
| Electronics | Sensors, GPIO, PWM, UART, I2C, SPI |
| Software & Web Development | Next.js, React, Node.js, REST APIs |
| Backend & Databases | Supabase, PostgreSQL, Firebase |
| Simulation | Wokwi |
| Tools & Workflow | Git, GitHub, VS Code, Docker, Vercel |
| Interests | IoT, Robotics, AI |

*The software side is not theoretical — this portfolio and its owner-managed CMS are built with Next.js, TypeScript, Supabase and Firebase (see `05 / PORTFOLIO_SITE`).*

## `03 / PROJECTS`

### Arduino Smart Parking System

**Completed practical project**

An Arduino-based parking management system built using:

- Arduino Uno
- Ultrasonic sensors
- Servo motor
- I2C LCD
- LEDs and buzzer

The system detects vehicles, monitors parking occupancy and controls an automated entrance gate.

### ESP32 Smart Parking / IoT

**Learning and development**

Exploring how ESP32-based systems can monitor parking spaces and communicate sensor information to a remote dashboard.

Focus areas include sensor management, state-based logic, connectivity and real-time monitoring.

## `04 / CURRENT_MISSION`

```bash
$ whoami
Joseph Daniel

$ current_focus
Embedded Systems + IoT

$ learning
ESP32 | System Design | Robotics | Software Development

$ objective
Build practical engineering solutions.
```

## `05 / PORTFOLIO_SITE`

This repository is the code behind **[daniel-joseph-portfolio.vercel.app](https://daniel-joseph-portfolio.vercel.app)** — a personal portfolio website with a built-in, owner-managed CMS.

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) + React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Content & Auth | Supabase (Postgres, Auth, Storage) |
| Sessions | Firebase Admin (Google sign-in → httpOnly session cookies) |
| Icons | lucide-react, simple-icons |
| Deployment | Vercel |

**What it includes:**

- A public home page that renders published portfolio content only.
- A private `/admin` CMS — Google sign-in allowlisted to the owner's email and verified server-side with Firebase Admin, editable site settings, project management, media uploads and a messages inbox.
- A dynamic **GitHub engineering workspace** fed live from the public GitHub REST API — statistics, language distribution, recent activity, a repository explorer and a terminal-style commit log, cached server-side for 30 minutes with graceful loading, empty and error states.
- A contact form backed by server-side validation, with honeypot spam filtering, a 20-second timeout and a prefilled `mailto:` fallback so a message is never lost when storage fails.
- Authorization enforced in both server actions and PostgreSQL row-level security — no service-role keys in client code.
- Clearly marked local defaults when Supabase credentials are not configured.

**Run it locally:**

```bash
git clone https://github.com/Daniel-Joseph-web/my-portfolio.git
cd my-portfolio
npm ci
cp .env.example .env.local
# Set the Supabase project URL, publishable key, site URL and admin email.
npm run dev
```

**Database:** schema, policies and the public media bucket live in `supabase/migrations/` — apply with the Supabase CLI (`supabase db push`) or the SQL editor.

> If your database was created before `20261231000000_fix_contact_email_check.sql`, apply that migration. An earlier version of the `contact_messages` email check used `\.` instead of `[.]`, which required every address to contain a literal backslash — so the form rejected every real submission with `23514`.

**Contact notifications (optional):** messages are always stored in `contact_messages` and readable at `/admin/messages`. To also receive them by email, set:

| Variable | Purpose |
|---|---|
| `RESEND_API_KEY` | Resend API key used to send the notification |
| `CONTACT_NOTIFICATION_EMAIL` | Where new-message notifications are delivered |
| `CONTACT_FROM_EMAIL` | Verified sender, e.g. `Portfolio <enquiries@yourdomain.com>` (defaults to Resend's onboarding sender) |

Leave them unset and the form still works — it simply skips the email step.

**Checks:**

```bash
npm run lint
npm run typecheck
npm run build
```

## `06 / GITHUB_ANALYTICS`

<div align="center">

<img height="170" src="https://github-readme-stats.vercel.app/api?username=Daniel-Joseph-web&show_icons=true&theme=transparent&hide_border=true&title_color=FF7A18&icon_color=FF7A18&text_color=FFFFFF&rank_icon=github" alt="GitHub statistics" />

<img height="170" src="https://github-readme-stats.vercel.app/api/top-langs/?username=Daniel-Joseph-web&layout=compact&theme=transparent&hide_border=true&title_color=FF7A18&text_color=FFFFFF" alt="Most used languages" />

<img src="https://streak-stats.demolab.com?user=Daniel-Joseph-web&theme=dark&hide_border=true&ring=FF7A18&fire=FF7A18&currStreakLabel=FF7A18" alt="GitHub contribution streak" />

</div>

## `07 / CONNECT`

I'm interested in learning, collaborating, building projects and connecting with people working across engineering and technology.

- **Portfolio:** https://daniel-joseph-portfolio.vercel.app
- **LinkedIn:** https://www.linkedin.com/in/joseph-daniel-104b14296
- **GitHub:** https://github.com/Daniel-Joseph-web

---

<div align="center">

### `BUILD • EXPERIMENT • ENGINEER`

<img src="https://capsule-render.vercel.app/api?type=waving&color=FF7A18&height=100&section=footer" width="100%" alt="Orange animated-style footer" />

</div>
