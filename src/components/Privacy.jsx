import { SITE, getFormEndpoint } from '../config/site.js';
import { isValidMeasurementId } from '../lib/analytics.js';
import Link from './Link.jsx';

/* Privacy policy. Sections that depend on configuration (form delivery, contact email,
   analytics) appear only when that feature is switched on in config/site.js, so the
   policy always describes what the website actually does. */
export const PRIVACY_UPDATED = '7 December 2026';

export default function Privacy({ site = SITE }) {
  const email = site.contact.email;
  const formspree = Boolean(getFormEndpoint(site));
  const analytics = isValidMeasurementId(site.analyticsId);
  const contactUs = email
    ? <>email us at <a href={`mailto:${email}`}>{email}</a></>
    : <>write to us through the <Link to="/contact/#contact-form">enquiry form</Link></>;

  return (
    <section className="section legal">
      <div className="container legal-body">
        <p className="legal-updated">Last updated: {PRIVACY_UPDATED}</p>

        <h2>1. Who we are</h2>
        <p>
          This website is operated by Everis, a private company limited by shares registered in Abu Dhabi Global
          Market (ADGM) under number 39949, with its registered office at Unit PC-1, Level 7, Al Maryah Tower, Abu
          Dhabi Global Market Square, Al Maryah Island, Abu Dhabi, United Arab Emirates. Everis is responsible for
          the personal data described in this policy. To ask a question about it, {contactUs}.
        </p>

        <h2>2. Information we collect</h2>
        <p><strong>Information you give us.</strong> When you use the enquiry form, we collect what you enter:</p>
        <ul>
          <li>your name and email address;</li>
          <li>your organisation, if you add it;</li>
          <li>the type of enquiry and your message.</li>
        </ul>
        <p>Please do not include confidential or sensitive personal information in an enquiry.</p>
        <p>
          <strong>Information collected automatically.</strong> Our hosting provider records basic technical data when
          pages are requested, such as IP address, browser type, the page requested and the time of the request. These
          logs are used to deliver the website, keep it secure and fix problems.
        </p>

        <h2>3. Cookies and analytics</h2>
        <p>This website does not use advertising cookies or tracking pixels, and we do not build profiles of visitors.</p>
        {analytics ? (
          <>
            <p>
              When you first visit, a banner asks whether you accept analytics cookies. Only if you click
              <strong> Accept</strong> do we use <strong>Google Analytics 4</strong> to measure how the website is used:
              pages viewed, how visitors arrived, general location at city or country level, device and browser type,
              and actions such as sending the enquiry form. Google Analytics sets first-party cookies
              (<code>_ga</code> and <code>_ga_&lt;id&gt;</code>) that last up to 2 years.
            </p>
            <p>
              Google Signals and advertising features are turned off, and we do not use this data to identify you or for
              advertising. If you click <strong>Decline</strong>, or your browser sends a Global Privacy Control signal,
              Google Analytics is not loaded and no analytics cookies are set. You can change your choice at any time
              with the &ldquo;Cookie settings&rdquo; link at the bottom of every page. Your choice is stored in your
              browser&rsquo;s local storage.
            </p>
          </>
        ) : (
          <p>We do not use analytics tools.</p>
        )}

        <h2>4. How we use your information</h2>
        <p>We use enquiry information only to:</p>
        <ul>
          <li>read and reply to your enquiry;</li>
          <li>assess and discuss the project, acquisition or investment opportunity you raise; and</li>
          <li>keep a record of our correspondence.</li>
        </ul>
        <p>We do not sell personal information or use it for marketing without your consent.</p>

        <h2>5. Legal basis</h2>
        <p>
          We process enquiry information because it is in our legitimate interests to respond to and assess the
          enquiries we receive, or to take steps at your request before entering into an agreement.
          {analytics && ' We use Google Analytics only with your consent, which you can withdraw at any time.'}
        </p>

        <h2>6. Who we share it with</h2>
        <p>We share personal information only with service providers that help us run this website, acting on our instructions:</p>
        <ul>
          {formspree && <li><strong>Formspree</strong>, which receives enquiry-form submissions and forwards them to us by email;</li>}
          <li><strong>Vercel</strong>, which hosts the website and keeps the technical request logs described above;</li>
          <li>our email provider, which stores the messages we send and receive{analytics ? ';' : '.'}</li>
          {analytics && <li><strong>Google</strong> (Google Analytics), only if you accept analytics cookies.</li>}
        </ul>
        <p>We may also disclose information if required by law or a competent authority, or to protect our legal rights.</p>

        <h2>7. International transfers</h2>
        <p>
          Our service providers may process information outside the United Arab Emirates, including in the United
          States. Where this happens, we rely on the providers&rsquo; contractual commitments to protect it.
        </p>

        <h2>8. How long we keep it</h2>
        <p>
          We keep enquiries for as long as we need them to respond and follow up, and for no longer than 24 months
          after our last contact with you unless a business relationship follows. Hosting logs are kept by our hosting
          provider for a short period in line with its own policies.
        </p>

        <h2>9. Your rights</h2>
        <p>
          Under the ADGM Data Protection Regulations 2021 you may ask to access, correct or delete your personal data,
          to restrict or object to how we use it, and to receive a copy of it. To make a request, {contactUs}. You also
          have the right to complain to the ADGM Office of Data Protection.
        </p>

        <h2>10. Changes to this policy</h2>
        <p>We may update this policy, for example when we add features to the website. The date at the top shows when it last changed.</p>
      </div>
    </section>
  );
}
