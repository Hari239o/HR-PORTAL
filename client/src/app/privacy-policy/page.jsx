import Link from 'next/link';

export const metadata = {
  title: 'Privacy Policy | GEONIXA EMS',
  description: 'Privacy Policy for GEONIXA EMS - Employee Management & Attendance Portal.',
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-10 space-y-6 text-slate-700 leading-relaxed">
        <div className="border-b border-slate-200 pb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">GEONIXA EMS</p>
          <h1 className="text-3xl font-bold text-slate-900 mt-1">Privacy Policy</h1>
          <p className="text-sm text-slate-500 mt-2">Last updated: December 3, 2026</p>
        </div>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">1. Overview</h2>
          <p>
            This Privacy Policy describes how <strong>Geonixa</strong> (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;)
            collects, uses, stores, and protects employee and user information within the{' '}
            <strong>GEONIXA EMS</strong> mobile application and web portal (
            <span className="text-blue-600">https://ems.geonixa.com</span>).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">2. Information We Collect</h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Account &amp; Profile Information:</strong> Name, work email address, employee ID, department,
              designation, and profile photo used for authentication and HR administration.
            </li>
            <li>
              <strong>Location Data (Foreground Only):</strong> Precise and approximate GPS coordinates are accessed
              strictly in the foreground only when an employee taps <em>Check-In</em> or <em>Check-Out</em> to verify
              attendance within the designated office geofence radius. We do not track location in the background.
            </li>
            <li>
              <strong>Documents &amp; Attachments:</strong> Files, leave/expense proofs, or onboarding documents
              voluntarily uploaded by employees through the portal.
            </li>
            <li>
              <strong>Device &amp; Notification Tokens:</strong> Device identifier (for account security pairing) and
              Firebase Cloud Messaging (FCM) push tokens to deliver attendance reminders and HR updates.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">3. How We Use Information</h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Verify office attendance check-in/check-out and calculate work hours and leaves.</li>
            <li>Manage employee onboarding, payroll records, tasks, and HR approvals.</li>
            <li>Send real-time work notifications, reminders, and announcements.</li>
            <li>Protect company accounts from unauthorized device access.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">4. Data Sharing &amp; Third-Party Services</h2>
          <p>
            We do <strong>not</strong> sell or rent personal data or display third-party advertisements. Data is
            processed only by trusted infrastructure providers strictly to operate the service:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>Supabase:</strong> Encrypted PostgreSQL database and private file storage.</li>
            <li><strong>Vercel:</strong> Application hosting and serverless API delivery over HTTPS/TLS.</li>
            <li><strong>Google Firebase (FCM) &amp; Knock:</strong> Push and in-app notification delivery.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">5. Data Security &amp; Retention</h2>
          <p>
            All network communication between the GEONIXA EMS app and our servers is encrypted in transit via HTTPS.
            Passwords are hashed using industry-standard bcrypt encryption. Employee records are retained for the
            duration of employment and applicable statutory HR compliance periods, or deleted upon authorized HR request.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">6. Contact Us</h2>
          <p>
            For privacy questions, data access, or account deletion requests, please contact our HR team at{' '}
            <a href="mailto:hr@geonixa.com" className="text-blue-600 underline">
              hr@geonixa.com
            </a>.
          </p>
        </section>

        <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-sm">
          <Link href="/login" className="text-blue-600 font-medium hover:underline">
            &larr; Back to Sign In
          </Link>
          <span className="text-slate-400">GEONIXA EMS</span>
        </div>
      </div>
    </main>
  );
}
