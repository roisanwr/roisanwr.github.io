import { useState } from 'react';
import { profile } from '../data/profile';
import { tunnelProjects } from '../data/flightTimeline';
import { flightState } from '../lib/flightState';
import { flightAudio } from '../utils/sound';

interface JourneyContactProps {
  onOpenIndex: () => void;
  onReturnToFlight: () => void;
}

export function JourneyContact({ onOpenIndex, onReturnToFlight }: JourneyContactProps) {
  const [copied, setCopied] = useState(false);
  const [launched, setLaunched] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      window.location.href = `mailto:${profile.contact.email}`;
    }
  };

  const handleLaunchAircraft = () => {
    flightAudio.playEnter();
    flightState.launch = performance.now();
    setLaunched(true);
    window.setTimeout(() => {
      flightState.launch = 0;
      setLaunched(false);
    }, 4200);
  };

  return (
    <div className="editorial-band">
      <section id="journey" className="editorial-section">
        <div className="editorial-container">
          <div className="profile-split">
            <div className="profile-copy">
              <p className="section-index">ABOVE 35,000 FT // BACKGROUND &amp; JOURNEY</p>
              <h2 className="section-heading">
                Engineering full-stack systems alongside local AI and 3D craft.
              </h2>
              {profile.bio.map((paragraph) => (
                <p key={paragraph} className="body-copy">
                  {paragraph}
                </p>
              ))}

              <div className="education-block">
                <p className="eyebrow-mono">Education</p>
                <p className="edu-school">{profile.education.institution}</p>
                <p className="edu-degree">{profile.education.degree}</p>
                <p className="edu-meta">
                  GPA {profile.education.gpa} | Expected {profile.education.graduation}
                </p>
              </div>
            </div>

            <div className="profile-aside">
              <figure className="portrait-frame">
                <img
                  src={profile.photo}
                  alt="Portrait of Taqiyuddin Rois Anwar"
                  width={540}
                  height={660}
                  loading="lazy"
                />
                <figcaption>
                  <span>{profile.fullName}</span>
                  <span>{profile.location}</span>
                </figcaption>
              </figure>
            </div>
          </div>

          <div className="experience-block">
            <div className="block-header-row">
              <div>
                <p className="section-index">EXPERIENCE</p>
                <h2 className="section-subheading">Where I have built and taught</h2>
              </div>
              <div className="block-header-actions">
                <button type="button" className="btn-outline" onClick={onReturnToFlight}>
                  Fly Tunnel Again
                </button>
                <button type="button" className="btn-outline" onClick={onOpenIndex}>
                  Flight Manifest ({tunnelProjects.length})
                </button>
              </div>
            </div>

            <ol className="experience-list">
              {profile.experiences.map((exp) => (
                <li key={exp.id} className="experience-row">
                  <div className="exp-meta">
                    <span className="exp-period">{exp.period}</span>
                    <span className="exp-location">{exp.location}</span>
                  </div>
                  <div className="exp-content">
                    <h3>{exp.company}</h3>
                    <p className="exp-role">{exp.role}</p>
                    <ul className="exp-bullets">
                      {exp.highlights.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="recognition-skills-grid">
            <div className="skills-column">
              <p className="section-index">CAPABILITIES</p>
              <h2 className="section-subheading">Core Technical Stack</h2>
              <div className="skill-groups">
                {profile.skills.map((group) => (
                  <div key={group.category} className="skill-group">
                    <h3>{group.category}</h3>
                    <ul>
                      {group.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div className="recognition-column">
              <p className="section-index">RECOGNITION &amp; LEADERSHIP</p>
              <h2 className="section-subheading">Milestones</h2>
              <ul className="recognition-list">
                {profile.recognitions.map((rec) => (
                  <li key={rec.title} className="recognition-item">
                    <span className="rec-year">{rec.year}</span>
                    <h3>{rec.title}</h3>
                    <p className="rec-org">{rec.organization}</p>
                    <p className="rec-detail">{rec.detail}</p>
                  </li>
                ))}
              </ul>

              <div className="languages-row">
                <h3>Languages</h3>
                <p>{profile.languages.join(' | ')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="contact" className="contact-section">
        <div className="editorial-container contact-inner">
          <div>
            <p className="section-index">NEXT DESTINATION // CONTACT</p>
            <h2 className="contact-heading">
              Ready to launch your next system, AI product, or 3D web experience?
            </h2>
            <p className="contact-copy">{profile.availability}.</p>
          </div>

          <div className="contact-actions">
            <a
              href={`mailto:${profile.contact.email}`}
              className="btn-solid"
              onClick={handleLaunchAircraft}
            >
              Email {profile.contact.email}
            </a>
            <a
              href={profile.contact.cvUrl}
              download="Taqiyuddin-Rois-Anwar-CV.pdf"
              className="btn-outline"
            >
              Download CV (PDF)
            </a>
            <button type="button" className="btn-outline" onClick={handleCopyEmail}>
              {copied ? 'Email Copied' : 'Copy Email Address'}
            </button>
            <button type="button" className="btn-outline" onClick={handleLaunchAircraft}>
              {launched ? 'Aircraft Launched' : 'Launch Jet to Sun'}
            </button>
          </div>

          <div className="visually-hidden" aria-live="polite">
            {copied ? 'Email address copied to clipboard.' : ''}
          </div>

          <footer className="site-footer">
            <p>
              {profile.fullName} | {profile.location}
            </p>
            <ul className="social-links">
              <li>
                <a href={profile.contact.githubUrl} target="_blank" rel="noopener noreferrer">
                  GitHub
                </a>
              </li>
              <li>
                <a href={profile.contact.linkedinUrl} target="_blank" rel="noopener noreferrer">
                  LinkedIn
                </a>
              </li>
              <li>
                <a href={profile.contact.whatsappUrl} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              </li>
              <li>
                <a href={profile.contact.instagramUrl} target="_blank" rel="noopener noreferrer">
                  Instagram
                </a>
              </li>
            </ul>
          </footer>
        </div>
      </section>
    </div>
  );
}
