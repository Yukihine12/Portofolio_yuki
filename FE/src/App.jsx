import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import {
  Download,
  ExternalLink,
  Award,
  BookOpen,
  Briefcase,
  Cpu,
  Mail,
  MessageSquare,
  ChevronRight,
  FileText
} from 'lucide-react';
import portrait from './assets/portrait.jpg';
import fallbackProfile from './fallbacks/profile.json';
import fallbackSkills from './fallbacks/skills.json';
import fallbackEducation from './fallbacks/education.json';
import fallbackCertifications from './fallbacks/certifications.json';
import fallbackExperience from './fallbacks/experience.json';
import fallbackProjects from './fallbacks/projects.json';

// --- INTRO ANIMATION COMPONENT ---
const IntroAnimation = ({ onComplete }) => {
  // 4 words x 600ms + 600ms hold = 3s total
  const words = ["MUQTADA HASBY ABDALLA", "CLOUD ENGINEER", "BACKEND DEVELOPER", "DATA ENGINEER"];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index >= words.length) {
      const timer = setTimeout(() => {
        onComplete();
      }, 600);
      return () => clearTimeout(timer);
    }

    const wordTimer = setTimeout(() => {
      setIndex(prev => prev + 1);
    }, 600);

    return () => clearTimeout(wordTimer);
  }, [index]);

  return (
    <div className="intro-container">
      <div className="intro-grid"></div>
      <button type="button" className="intro-skip" onClick={onComplete}>
        Skip intro
      </button>
      <div className="intro-text-wrapper">
        <AnimatePresence mode="wait">
          {index < words.length && (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -15, scale: 1.05 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
            >
              <h1 className="intro-title text-accent">{words[index]}</h1>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// --- APP COMPONENT ---
function App() {
  const [showIntro, setShowIntro] = useState(() => {
    const visited = sessionStorage.getItem('visited');
    return !visited;
  });

  const [portfolioData, setPortfolioData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('skills');
  const [selectedCert, setSelectedCert] = useState(null);
  const tabContentRef = useRef(null);
  const tabBarRef = useRef(null);
  const tabChangedByUser = useRef(false);

  const handleTabChange = (id) => {
    if (id === activeTab) return;
    tabChangedByUser.current = true;
    setActiveTab(id);
  };

  // Cursor spotlight: feeds pointer position to CSS variables (mouse only, skipped for reduced motion)
  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canHover || reduceMotion) return;

    const root = document.documentElement;
    let frame = 0;
    let x = 0;
    let y = 0;

    const apply = () => {
      root.style.setProperty('--mx', `${x}px`);
      root.style.setProperty('--my', `${y}px`);
      frame = 0;
    };
    const onMove = (e) => {
      x = e.clientX;
      y = e.clientY;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      root.style.removeProperty('--mx');
      root.style.removeProperty('--my');
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      if (frame) cancelAnimationFrame(frame);
      onLeave();
    };
  }, []);

  // Bring the newly selected section into view after a tab switch (not on first load)
  useEffect(() => {
    if (!tabChangedByUser.current) return;
    tabChangedByUser.current = false;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // On small screens the tab bar is the only switcher, so keep it in view; otherwise target the content
    const tabBar = tabBarRef.current;
    const target = tabBar && tabBar.offsetParent !== null ? tabBar : tabContentRef.current;
    target?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start'
    });
  }, [activeTab]);

  // Fetch compiled data from Express BE or local JSON fallbacks
  useEffect(() => {
    const fetchData = async () => {
      const defaultData = {
        profile: fallbackProfile,
        skills: fallbackSkills,
        education: fallbackEducation,
        certifications: fallbackCertifications,
        experience: fallbackExperience,
        projects: fallbackProjects
      };

      // In production (GitHub Pages), use JSON fallbacks directly to prevent Chrome Private Network Access popup
      if (!import.meta.env.DEV) {
        setPortfolioData(defaultData);
        setLoading(false);
        return;
      }

      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);

        const res = await fetch('http://localhost:5000/api/portfolio-data', {
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (!res.ok) throw new Error('Failed to fetch from backend API');
        const json = await res.json();

        if (json.success && json.data) {
          setPortfolioData(json.data);
        } else {
          setPortfolioData(defaultData);
        }
      } catch (err) {
        setPortfolioData(defaultData);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleIntroComplete = () => {
    sessionStorage.setItem('visited', 'true');
    setShowIntro(false);
  };

  const getSocialIcon = (name) => {
    switch (name.toLowerCase()) {
      case 'linkedin':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-linkedin">
            <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
            <rect width="4" height="12" x="2" y="9" />
            <circle cx="4" cy="4" r="2" />
          </svg>
        );
      case 'github':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-github">
            <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
            <path d="M9 18c-4.51 2-5-2-7-2" />
          </svg>
        );
      case 'instagram':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-instagram">
            <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
          </svg>
        );
      default:
        return <ExternalLink size={20} />;
    }
  };

  const getSkillIcon = (skillName) => {
    const name = skillName.toLowerCase();
    if (name.includes('google cloud') || name.includes('gcp')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/googlecloud/googlecloud-original.svg';
    if (name.includes('docker')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/docker/docker-original.svg';
    if (name.includes('kubernetes')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/kubernetes/kubernetes-plain.svg';
    if (name.includes('terraform')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/terraform/terraform-original.svg';
    if (name.includes('vercel')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vercel/vercel-original.svg';
    if (name.includes('heroku')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/heroku/heroku-original.svg';
    if (name.includes('html')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg';
    if (name.includes('css')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg';
    if (name.includes('tailwind')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tailwindcss/tailwindcss-original.svg';
    if (name.includes('react')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg';
    if (name.includes('node.js') || name.includes('nodejs')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg';
    if (name.includes('hapi')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg'; // Fallback to Node
    if (name.includes('rest api')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/express/express-original.svg';
    if (name.includes('express')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/express/express-original.svg';
    if (name.includes('python')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg';
    if (name.includes('supabase')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/supabase/supabase-original.svg';
    if (name.includes('javascript') || name.includes('js')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg';
    if (name.includes('postgresql')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postgresql/postgresql-original.svg';
    if (name.includes('mysql')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mysql/mysql-original.svg';
    if (name.includes('mariadb')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mariadb/mariadb-original.svg';
    if (name.includes('firestore') || name.includes('firebase')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/firebase/firebase-plain.svg';
    if (name.includes('mongodb')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mongodb/mongodb-original.svg';
    if (name.includes('linux')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/linux/linux-original.svg';
    if (name.includes('monitoring') || name.includes('prometheus') || name.includes('grafana')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/prometheus/prometheus-original.svg';
    if (name.includes('ci/cd')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/githubactions/githubactions-original.svg';
    if (name.includes('git')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/git/git-original.svg';
    return null;
  };


  if (showIntro) {
    return <IntroAnimation onComplete={handleIntroComplete} />;
  }

  if (loading) {
    return (
      <div className="intro-container">
        <p className="intro-subtitle">Syncing Data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="intro-container" style={{ gap: '20px' }}>
        <h2 style={{ color: 'red' }}>Initialization Failed</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()} className="btn-primary">
          Try Again
        </button>
      </div>
    );
  }

  const { profile, skills, experience, projects, education, certifications } = portfolioData;

  // Formatter for Certification Click
  const handleCertClick = (cert) => {
    if (cert.image_url) {
      setSelectedCert(cert);
    } else if (cert.link_public_profile) {
      window.open(cert.link_public_profile, '_blank');
    }
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="container">
      {/* 🧭 NAVIGATION BAR */}
      <nav className="navbar glass-card" aria-label="Primary">
        <button
          type="button"
          className="navbar-logo"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          MHA
        </button>
        <div className="navbar-links">
          {[
            { id: 'skills', label: 'Skills' },
            { id: 'education', label: 'Education' },
            { id: 'projects', label: 'Projects' },
            { id: 'certifications', label: 'Certifications' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => handleTabChange(item.id)}
              className={activeTab === item.id ? 'active' : ''}
              aria-current={activeTab === item.id ? 'true' : undefined}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button onClick={() => {
          sessionStorage.removeItem('visited');
          setShowIntro(true);
        }} className="btn-replay" title="Replay Intro Animation">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-rotate-ccw">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          Replay
        </button>
      </nav>

      {/* 🚀 HERO SECTION */}
      <section className="hero-grid">
        <div className="hero-info">
          <span className="hero-subtitle">Welcome to my space</span>
          <h1 className="hero-name text-heading">{profile.name}</h1>
          <h2 className="hero-title text-accent">{profile.title}</h2>
          <p className="hero-quote">"{profile.quote}"</p>
          <div className="hero-socials">
            {profile.social_links && profile.social_links.map((link, idx) => (
              <a
                key={idx}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="social-link"
                title={link.name}
              >
                {getSocialIcon(link.name)}
              </a>
            ))}
          </div>
        </div>
        <div className="hero-avatar-wrapper">
          <img src={portrait} alt={`Portrait of ${profile.name}`} className="hero-avatar" width="300" height="300" />
        </div>
      </section>

      {/* 💎 ABOUT ME */}
      <section className="about-section glass-card">
        <h2 className="section-title text-accent">About Me</h2>
        <p className="about-desc">{profile.about_me?.description}</p>
        <div className="cta-row">
          {profile.cv_download_url && (
            <a href={profile.cv_download_url} target="_blank" rel="noreferrer" className="btn-primary">
              <Download size={18} /> Download CV (ATS)
            </a>
          )}
          {profile.cv_resume_download_url && (
            <a href={profile.cv_resume_download_url} target="_blank" rel="noreferrer" className="btn-secondary">
              <Download size={18} /> Download Resume
            </a>
          )}
        </div>
      </section>

      {/* 🏷️ TABS NAVIGATION */}
      <div className="tabs-navigation" ref={tabBarRef}>
        {[
          { id: 'skills', label: 'Skills', icon: <Cpu size={16} /> },
          { id: 'education', label: 'Education', icon: <BookOpen size={16} /> },
          { id: 'projects', label: 'Projects', icon: <Briefcase size={16} /> },
          { id: 'certifications', label: 'Certifications', icon: <Award size={16} /> }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleTabChange(tab.id)}
            aria-current={activeTab === tab.id ? 'true' : undefined}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* 🌀 ACTIVE TAB CONTENT */}
      <main ref={tabContentRef} className="tab-content">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
          >
            {/* TAB: SKILLS & EXPERIENCE */}
            {activeTab === 'skills' && (
              <div className="skills-experience-layout">
                {/* Skills Grid */}
                <div className="skills-wrapper">
                  {skills && Object.entries(skills).map(([category, items]) => (
                    <div key={category} className="skills-category glass-card">
                      <h3 className="skills-category-title">
                        {category.replace('_', ' & ').toUpperCase()}
                      </h3>
                      <div className="skills-list">
                        {items.map((skill, sIdx) => {
                          const iconUrl = getSkillIcon(skill);
                          return (
                            <span key={sIdx} className="skill-tag">
                              {iconUrl && <img src={iconUrl} alt="" />}
                              {skill}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: EDUCATION */}
            {activeTab === 'education' && (
              <div className="education-sections">
                {/* Formal Education */}
                <div>
                  <h3 className="education-column-title text-accent">Formal Education</h3>
                  {education?.formal && education.formal.map((edu, idx) => (
                    <div key={idx} className="education-card glass-card">
                      <h4 className="education-institution">{edu.institution}</h4>
                      <p className="education-degree">{edu.degree}</p>
                      <span className="education-period">{edu.period}</span>
                    </div>
                  ))}
                </div>

                {/* Non-Formal Education */}
                <div>
                  <h3 className="education-column-title text-accent">Non-Formal & Bootcamps</h3>
                  {education?.non_formal && education.non_formal.map((edu, idx) => (
                    <div key={idx} className="education-card glass-card">
                      <h4 className="education-institution">{edu.program}</h4>
                      <p className="education-degree">{edu.path}</p>
                      <span className="education-period">{edu.period}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: PROJECTS */}
            {activeTab === 'projects' && (
              <div className="projects-grid">
                {projects?.projects && projects.projects.map((proj, idx) => (
                  <div key={idx} className="project-card glass-card">
                    <h3 className="project-title">{proj.title}</h3>
                    <div className="project-tech">
                      {proj.tech && proj.tech.map((t, tIdx) => (
                        <span key={tIdx} className="project-tech-badge">{t}</span>
                      ))}
                    </div>
                    <p className="project-desc">{proj.desc}</p>
                  </div>
                ))}
              </div>
            )}

            {/* TAB: CERTIFICATIONS */}
            {activeTab === 'certifications' && (
              <div className="certifications-grid">
                {certifications?.certifications && certifications.certifications.map((cert, idx) => {
                  const isClickable = cert.image_url || cert.link_public_profile;
                  return (
                    <div
                      key={idx}
                      className={`cert-card glass-card ${isClickable ? 'clickable' : ''}`}
                      onClick={() => handleCertClick(cert)}
                      {...(isClickable && {
                        role: 'button',
                        tabIndex: 0,
                        onKeyDown: (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleCertClick(cert);
                          }
                        }
                      })}
                    >
                      <div>
                        <div className="cert-icon-wrapper">
                          <Award size={32} />
                        </div>
                        <h3 className="cert-title">{cert.title}</h3>
                        <p className="cert-issuer">{cert.issuer}</p>
                      </div>

                      <div className="cert-footer">
                        <span className="cert-date">{cert.date || 'Active credential'}</span>
                        {cert.image_url && (
                          <span className="cert-link">
                            View Certificate <FileText size={14} />
                          </span>
                        )}
                        {!cert.image_url && cert.link_public_profile && (
                          <span className="cert-link">
                            Verify Credential <ExternalLink size={14} />
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* 🕒 EXPERIENCE (always visible, below the tabs) */}
      <section className="experience-section" aria-labelledby="experience-title">
        <h2 id="experience-title" className="timeline-title text-accent">Community & Professional Experience</h2>
        <div className="timeline">
          {experience && experience.map((exp, idx) => (
            <div key={idx} className="timeline-item">
              <div className="timeline-dot"></div>
              <div className="timeline-card glass-card">
                <div className="timeline-header">
                  <div>
                    <h3 className="timeline-role">{exp.title}</h3>
                    <span className="timeline-company">{exp.company}</span>
                  </div>
                  <span className="timeline-date">{exp.date}</span>
                </div>
                <p className="timeline-desc">{exp.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ✉️ CONTACT ME SECTION */}
      <section className="contact-section">
        <div className="contact-card glass-card">
          <h2 className="contact-title text-accent">Contact Me</h2>
          <p className="contact-subtitle">I'm currently looking for new opportunities and collaborations. Let's build something scalable together!</p>
          <div className="contact-buttons">
            <a
              href={`https://wa.me/6285158982966?text=Halo%20Muqtada%2C%20saya%20melihat%20portofolio%20Anda%20dan%20tertarik%20untuk%20berkolaborasi.`}
              target="_blank"
              rel="noreferrer"
              className="btn-primary"
            >
              <MessageSquare size={18} /> Chat via WhatsApp
            </a>
            <a
              href="mailto:muqtadahasbyabdalla@gmail.com?subject=Collaboration%20Inquiry"
              className="btn-secondary"
              title="Email: muqtadahasbyabdalla@gmail.com"
            >
              <Mail size={18} /> muqtadahasbyabdalla@gmail.com
            </a>
          </div>
        </div>
      </section>

      {/* 👣 FOOTER */}
      <footer className="footer">
        <p className="footer-text">
          &copy; 2026 Muqtada Hasby Abdalla
        </p>
      </footer>

      {/* 🖼️ CERTIFICATE LIGHTBOX MODAL */}
      <AnimatePresence>
        {selectedCert && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCert(null)}
          >
            <motion.div
              className="modal-content"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button className="modal-close" aria-label="Close certificate" onClick={() => setSelectedCert(null)}>X</button>
              <img src={selectedCert.image_url} alt={selectedCert.title} className="modal-image" />
              <div className="modal-caption">
                <h3 className="modal-cert-title">{selectedCert.title}</h3>
                <p className="modal-cert-issuer">{selectedCert.issuer}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </MotionConfig>
  );
}

export default App;
