export const TERMS_METADATA = {
  title: 'Terms and Conditions',
  platform: 'The Verity — Secure Examination & LMS Platform',
  institution: 'Cavite State University (CvSU)',
  effectiveDate: 'December 1, 2026',
  lastUpdated: 'December 1, 2026',
  governingLaw: 'Republic of the Philippines (including RA 10173 Data Privacy Act of 2012)',
};

export const TERMS_SECTIONS = [
  {
    id: 'acceptance',
    number: '1',
    title: 'Acceptance of Terms',
    paragraphs: [
      'By creating an account, verifying your email, signing in (including via Google Sign-In), or accessing The Verity desktop application or web platform ("Platform"), you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions and applicable Cavite State University (CvSU) academic, IT, and examination policies.',
      'If you do not agree to these Terms, you must not register for, access, or use the Platform.',
    ],
  },
  {
    id: 'eligibility',
    number: '2',
    title: 'Eligibility & Institutional Accounts',
    bullets: [
      'Official CvSU Email Requirement: Access is restricted to authorized students, faculty members (Teachers/Instructors), and Administrators holding an active @cvsu.edu.ph email account.',
      'Role-Based Access: Students may join classrooms, take assessments, and submit coursework; Teachers may manage classes, proctor exams, and grade work (subject to Administrator approval where enabled); Administrators oversee users, policies, and audit logs.',
      'Accurate Identity: You must provide accurate registration information and never impersonate another student, instructor, or administrator.',
    ],
  },
  {
    id: 'security',
    number: '3',
    title: 'Account Security & Verification',
    bullets: [
      'Email & SSO Verification: Registration requires a time-limited 6-digit OTP sent to your @cvsu.edu.ph email or authentication via an authorized @cvsu.edu.ph Google account.',
      'Credential Confidentiality: You are responsible for safeguarding your password and session credentials and for all actions performed under your account.',
      'Session Monitoring: Concurrent or multiple logins on the same account may be flagged or restricted by system security policies.',
    ],
  },
  {
    id: 'proctoring',
    number: '4',
    title: 'Secure Examination, Kiosk Lockdown & Proctoring',
    paragraphs: [
      'To uphold academic integrity during examinations and laboratory activities, you consent to automated security and monitoring controls when enabled by your Institution or Instructor:',
    ],
    bullets: [
      'Kiosk & Environment Controls: Task-switching and system shortcut restrictions (e.g., Alt+Tab and Windows key locks), single-monitor enforcement, virtual machine blocking, and clipboard copy/paste restrictions.',
      'Integrity Telemetry: Logging of tab exits, window focus loss, extended inactivity/cognitive pauses, multiple-login alerts, code-editing playback history, and submission timestamps.',
      'Violation Thresholds: Exceeding configured violation limits may alert your instructor, generate audit records, or restrict/terminate an assessment session under CvSU academic rules.',
    ],
  },
  {
    id: 'compiler',
    number: '5',
    title: 'Code Editor & Sandbox Compiler',
    bullets: [
      'Academic Purpose: The integrated code editor and C#/.NET compiler sandbox may only be used for authorized coursework and examinations.',
      'Prohibited Code: You must not execute code designed to bypass sandbox controls, probe host/server systems, exhaust resources, or interfere with other users.',
      'Automated Scanning: Code submissions may be automatically scanned for restricted APIs or unsafe patterns prior to execution.',
    ],
  },
  {
    id: 'conduct',
    number: '6',
    title: 'Acceptable Use & Prohibited Conduct',
    bullets: [
      'Do not share exam questions, test cases, starter code, or solutions during restricted assessments.',
      'Do not attempt to disable, tamper with, or reverse-engineer kiosk hooks, VM detection, security loggers, or access controls.',
      'Do not upload malicious files, scripts, or unauthorized content, or access classrooms and routes outside your role.',
    ],
  },
  {
    id: 'ip',
    number: '7',
    title: 'Academic Content & Intellectual Property',
    bullets: [
      'Course & Platform Materials: The Platform software and instructor-provided lectures, prompts, test cases, and rubrics remain the property of CvSU, instructors, or licensors for educational use only.',
      'Student Submissions: You retain authorship of your original work while granting CvSU and your instructors a non-exclusive license to store, compile, grade, audit, and archive submissions for academic evaluation and integrity review.',
    ],
  },
  {
    id: 'privacy',
    number: '8',
    title: 'Data Privacy (Republic Act No. 10173)',
    paragraphs: [
      'The Verity processes personal and academic information in compliance with the Philippine Data Privacy Act of 2012 (RA 10173) and CvSU data privacy guidelines.',
    ],
    bullets: [
      'Data Collected: Name, @cvsu.edu.ph email, role, account status, enrollments, code/file submissions, playback logs, grades, security/proctoring flags, and local/cloud sync records.',
      'Purpose: Used strictly for authentication, course delivery, grading, examination integrity, technical support, and institutional compliance.',
      'Your Rights: Under RA 10173, you have the right to be informed, access your data, request corrections, and contact CvSU Data Protection Officers or Platform Administrators regarding privacy concerns.',
    ],
  },
  {
    id: 'availability',
    number: '9',
    title: 'Availability, Offline Sync & Liability',
    bullets: [
      'Scheduled Maintenance: Platform access may pause during administrator-scheduled maintenance windows.',
      'Sync Responsibility: While local caching supports resilience, final submission validity requires successful synchronization with the server before assignment deadlines.',
      'Disclaimer: The Platform is provided "as is" and "as available"; CvSU and The Verity team are not liable for failures caused by local hardware issues, unstable internet, or unauthorized third-party software.',
    ],
  },
  {
    id: 'termination',
    number: '10',
    title: 'Suspension, Disciplinary Action & Governing Law',
    bullets: [
      'Account Suspension & Referral: Violations of these Terms or examination integrity may result in account suspension and referral to the CvSU Student Disciplinary Board or appropriate academic authority.',
      'Updates & Governing Law: Continued use following published updates constitutes acceptance. These Terms are governed by the laws of the Republic of the Philippines (including RA 10173 and RA 10175).',
    ],
  },
];
