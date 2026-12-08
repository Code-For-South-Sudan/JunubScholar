import { Link } from 'react-router-dom';

export function TermsPage() {
  return (
    <section className="info-page">
      <div className="wrap info-wrap legal-copy">
        <span className="eyebrow">JunubScholar · Policies</span>
        <h1>Terms &amp; Conditions</h1>
        <p className="info-lead">These terms explain how you may use JunubScholar, a scholarship and education opportunity platform by Code for South Sudan (C4SS).</p>
        <p><b>Last updated: 8 December 2026</b></p>

        <h2>1. Using the service</h2>
        <p>You may browse public scholarship listings without an account. An account is needed for features such as saving opportunities, tracking applications, and receiving recommendations based on profile preferences. By using the service or creating an account, you agree to these terms and the Privacy Policy.</p>
        <p>Provide accurate account information and keep your password and account access private. You are responsible for activity through your account. Contact us promptly if you believe someone has accessed it without permission.</p>

        <h2>2. Scholarship information</h2>
        <p>JunubScholar helps students discover and organise education opportunities. We work to present clear information and link to official sources where available, but providers may change eligibility rules, funding, deadlines, or application steps. Listings may be incomplete or out of date.</p>
        <p>Always confirm current details with the scholarship provider before relying on a listing or applying. JunubScholar does not award scholarships, decide admissions, represent a provider, or guarantee that an application will be accepted or funded. Saved listings, recommendations, and application tracking tools help you organise your search; they do not submit an application to a provider.</p>

        <h2>3. Accounts and user activity</h2>
        <p>You may use account features only for your own account. Do not impersonate another person, share misleading information, interfere with another user’s account, or attempt to access systems or records without authorization. You remain responsible for meeting each provider’s own application requirements and deadlines.</p>

        <h2>4. Acceptable use</h2>
        <p>Use JunubScholar lawfully and respectfully. Do not disrupt or probe the service, introduce malicious code, scrape or overload the platform, upload content you have no right to share, or use the service to harass, deceive, or harm others. We may restrict access or remove content when reasonably necessary to protect users, the service, or the accuracy of listings.</p>

        <h2>5. External websites</h2>
        <p>Listings may link to websites operated by scholarship providers or other organisations. Those websites have their own terms, content, and privacy practices. C4SS does not control them and is not responsible for their availability or changes. Review the provider’s information before sharing personal details or submitting an application.</p>

        <h2>6. Service availability and changes</h2>
        <p>We may update, suspend, or discontinue features or listings as the service develops, including when needed for maintenance, security, or accuracy. We will make reasonable efforts to keep information useful, but do not guarantee uninterrupted access or that every listing will remain available.</p>

        <h2>7. Limitation</h2>
        <p>To the extent permitted by applicable law, C4SS is not responsible for indirect loss arising from your use of the service, reliance on a third-party listing, or an application decision made by a provider. Nothing in these terms excludes a responsibility that cannot legally be excluded.</p>

        <h2>8. Changes to these terms</h2>
        <p>We may revise these terms as JunubScholar changes. The current version and its update date will be published on this page. Continued use after a change takes effect means you accept the revised terms; if you do not agree, stop using the account features.</p>

        <h2>9. Contact</h2>
        <p>For questions about these terms or JunubScholar, email <a href="mailto:code4ssd@gmail.com">code4ssd@gmail.com</a>.</p>
        <Link className="text-link" to="/">Return to JunubScholar <span aria-hidden="true">→</span></Link>
      </div>
    </section>
  );
}

export function PrivacyPage() {
  return (
    <section className="info-page">
      <div className="wrap info-wrap legal-copy">
        <span className="eyebrow">JunubScholar · Policies</span>
        <h1>Privacy Policy</h1>
        <p className="info-lead">This policy describes the information JunubScholar uses to provide scholarship discovery and student account features, and the choices available to you.</p>
        <p><b>Last updated: 8 December 2026</b></p>

        <h2>1. Information you provide</h2>
        <p>If you create an account, we collect your name, email address, and password. Passwords are stored as one-way hashes, not as readable passwords. If you choose to complete your profile, we may also store education preferences and background details such as study level, fields of interest, preferred destinations, funding preferences, and academic information.</p>
        <p>When you use student tools, we store the scholarships you save, the application progress and notes you choose to track, and related account activity. If you contact us by email, we receive the information you include in your message.</p>

        <h2>2. Information collected through use</h2>
        <p>JunubScholar uses an essential browser cookie to keep you signed in. The cookie is HttpOnly, which means ordinary page scripts cannot read it. Signing out invalidates the active session. The application does not use advertising or analytics cookies at this time.</p>
        <p>For security and administration, the service may record account and content actions, such as sign-in, content review, and scholarship updates. Hosting and infrastructure providers may process standard technical information needed to deliver and protect the service.</p>

        <h2>3. How we use information</h2>
        <ul>
          <li>To create and secure accounts and provide profile, saved opportunity, application tracking, and dashboard features.</li>
          <li>To suggest opportunities using the preferences in your profile and the information in published listings.</li>
          <li>To manage, verify, and publish scholarship information and protect the service from misuse.</li>
          <li>To respond to support requests and send password reset instructions when that service is configured.</li>
        </ul>
        <p>Recommendations are generated from the profile and listing details available to JunubScholar. They are suggestions to support your search, not a guarantee of eligibility, admission, or funding.</p>

        <h2>4. Who may process information</h2>
        <p>Authorized C4SS administrators may access account or activity information when needed to operate and protect the service. JunubScholar relies on service providers for database, application hosting, and infrastructure services. If password reset email is enabled, an email delivery provider may process the recipient address and message needed to send it. Providers process information to deliver their services under their own terms.</p>
        <p>Scholarship information that is published on the site is visible to visitors. Student account details, profile preferences, saved items, and application notes are not displayed as public listing content.</p>

        <h2>5. Storage and international processing</h2>
        <p>Account and scholarship information is stored in MongoDB. Depending on the hosting and database configuration, service providers may store or process information in countries other than the one where you live. Provider locations and settings depend on the deployment selected by C4SS.</p>

        <h2>6. Retention and your choices</h2>
        <p>We keep account and service information while it is needed to provide and secure JunubScholar, meet operational requirements, and address disputes or misuse. The platform does not currently offer a self-service account deletion control. To ask a question, request correction, or request deletion of your account information, email <a href="mailto:code4ssd@gmail.com">code4ssd@gmail.com</a>. We will review the request and explain any information that must be retained for security or other applicable requirements.</p>
        <p>You can review and update the profile details available in your account. You can also remove saved opportunities and tracked applications through the student tools.</p>

        <h2>7. Security</h2>
        <p>JunubScholar uses safeguards that include hashed passwords, restricted administrator access, session controls, and request limits for sensitive account actions. No online service can guarantee absolute security. Protect your sign-in details and contact us if you suspect unauthorized access.</p>

        <h2>8. Children and young users</h2>
        <p>JunubScholar is intended for people exploring post-secondary education opportunities. If you are under the age at which you can consent to online services where you live, use the service with the involvement of a parent or guardian.</p>

        <h2>9. Updates to this policy</h2>
        <p>We may update this policy when JunubScholar or its service providers change. The current version and its update date will be posted here. Material changes will be reflected on this page.</p>

        <h2>10. Contact</h2>
        <p>For privacy questions or requests, email <a href="mailto:code4ssd@gmail.com">code4ssd@gmail.com</a>.</p>
        <Link className="text-link" to="/">Return to JunubScholar <span aria-hidden="true">→</span></Link>
      </div>
    </section>
  );
}

