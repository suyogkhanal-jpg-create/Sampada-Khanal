import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowDown, ArrowRight, ArrowUpRight, Atom, BookOpen, Braces, Bug, Code2,
  Database, Download, ExternalLink, Github, Globe2, Heart, Layers3, Linkedin,
  Mail, Monitor, Palette, Send, Sparkles, Terminal, X
} from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import { usePortfolio } from "../hooks/usePortfolio.js";
import { api, assetUrl } from "../services/api.js";

const skillIcons = [Palette, Bug, Terminal, Code2, Braces, Globe2, Layers3, Braces];
const interestIcons = [Atom, Globe2, Palette, Bug, Code2, Database, Sparkles, Monitor];
const customIcons = { atom: Atom, book: BookOpen, braces: Braces, bug: Bug, code: Code2, code2: Code2, database: Database, globe: Globe2, globe2: Globe2, layers: Layers3, monitor: Monitor, palette: Palette, sparkles: Sparkles, terminal: Terminal };
const transition = { duration: 0.55, ease: [0.22, 1, 0.36, 1] };
const reveal = { hidden: { opacity: 0, y: 22 }, visible: { opacity: 1, y: 0, transition } };

export default function HomePage() {
  const { data, loading, error } = usePortfolio();
  const [notice, setNotice] = useState("");
  const portfolio = data?.portfolio;
  const skills = data?.skills || [];
  const education = data?.education || [];
  const projects = data?.projects || [];
  const interests = data?.interests || [];

  useEffect(() => {
    const saved = localStorage.getItem("portfolio-theme");
    if (saved) document.documentElement.dataset.theme = saved;
  }, []);

  async function submitContact(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setNotice("Sending your message…");
    try {
      const response = await api("/contact", {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(formData.entries()))
      });
      form.reset();
      setNotice(response.message);
    } catch (err) {
      setNotice(err.message);
    }
  }

  if (loading && !data) return <div className="loading-screen"><div className="loader-mark">s<span>.</span></div><div className="loader-line" /><span>Gathering the good stuff</span></div>;

  return (
    <>
      <Navbar />
      <main>
        {error && <div className="api-notice" role="status">Portfolio data is temporarily unavailable. {error}</div>}
        <section className="hero-section" id="home">
          <div className="hero-grid container">
            <motion.div className="hero-copy" initial="hidden" animate="visible" variants={reveal}>
              <div className="availability"><span className="pulse-dot" /> OPEN TO LEARNING & COLLABORATION</div>
              <p className="hero-intro">HELLO, I'M <span>{portfolio?.fullName || "Sampada Khanal"}</span></p>
              <h1>Building Ideas Into <span className="gradient-text">Digital Experiences.</span></h1>
              <p className="hero-subtitle">{portfolio?.headline || "IT Student | Aspiring QA Engineer | UI/UX Enthusiast"}</p>
              <p className="hero-description">Curious by nature. Driven by thoughtful design and the details that make technology feel effortless.</p>
              <div className="hero-buttons">
                <a href="#projects" className="button button-primary">Explore my work <ArrowRight size={17} /></a>
                <a href="#contact" className="button button-quiet">Let's connect <ArrowUpRight size={16} /></a>
              </div>
              <div className="hero-socials">
                {portfolio?.socialLinks?.github && <a href={portfolio.socialLinks.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={18} /></a>}
                {portfolio?.socialLinks?.linkedin && <a href={portfolio.socialLinks.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={18} /></a>}
                <a href={portfolio?.socialLinks?.email ? `mailto:${portfolio.socialLinks.email}` : "#contact"} aria-label="Email"><Mail size={18} /></a>
                <span className="social-rule" /><span className="social-caption">LEARNING IN PUBLIC</span>
              </div>
            </motion.div>
            <motion.div className="hero-visual" initial={{ opacity: 0, scale: 0.93 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.12 }}>
              <div className="orbit orbit-one" /><div className="orbit orbit-two" />
              <div className="hero-portrait">
                {portfolio?.profileImage ? <img src={assetUrl(portfolio.profileImage)} alt={portfolio.fullName || "Sampada Khanal"} /> : <div className="portrait-placeholder"><span>SK</span><small>YOUR PORTRAIT</small></div>}
                <div className="portrait-label"><span className="status-green" /> CREATIVE MIND, QUALITY FOCUS</div>
              </div>
              <div className="float-chip chip-design"><Palette size={16} /><span>Design-minded</span></div>
              <div className="float-chip chip-code"><Bug size={16} /><span>Quality-first</span></div>
              <div className="hero-stamp"><span>LEARN</span><i>✳</i><span>CREATE</span><i>✳</i><span>REFINE</span></div>
            </motion.div>
          </div>
          <a href="#about" className="scroll-cue"><span>SCROLL TO EXPLORE</span><ArrowDown size={15} /></a>
          <div className="hero-bottom-line" />
        </section>

        <section className="section about-section" id="about">
          <div className="container about-layout">
            <div className="about-side">
              <SectionHeading eyebrow="A LITTLE ABOUT ME" title={<>Curiosity, with<br />a purpose.</>} />
              <div className="about-quote"><span>“</span><p>Good technology is not just what it does. It’s how it makes people feel.</p></div>
              <div className="about-image-wrap">
                {portfolio?.profileImage ? <img src={assetUrl(portfolio.profileImage)} alt="" /> : <div className="about-monogram">SK<span>.</span></div>}
                <div className="image-index">01 <span>/ 04</span></div>
              </div>
            </div>
            <div className="about-content">
              <span className="eyebrow"><i /> THE PERSON BEHIND THE PIXELS</span>
              <p className="about-lead">{portfolio?.about || "I am a Bachelor of Information Technology student at Phoenix College of Management. I am passionate about Information Technology, software development, and creative problem-solving. I enjoy exploring new technologies, learning new skills, designing user-friendly interfaces, and understanding software quality. My goal is to continuously improve my technical knowledge and create meaningful digital experiences."}</p>
              <p className="about-support">I’m drawn to the intersection of design and technology: understanding a problem, shaping a clear solution, and testing the details until they feel right. Every new skill is another way to turn a thoughtful idea into something useful.</p>
              <div className="about-facts">
                <div><span className="fact-number">01</span><span><b>Curious learner</b><small>Always exploring what’s next</small></span></div>
                <div><span className="fact-number">02</span><span><b>Detail-oriented</b><small>Quality in every interaction</small></span></div>
              </div>
              <a className={`button button-outline ${!portfolio?.cvUrl ? "button-disabled" : ""}`} href={portfolio?.cvUrl || "#contact"} target={portfolio?.cvUrl ? "_blank" : undefined} rel="noreferrer">
                {portfolio?.cvUrl ? "Download my CV" : "CV coming soon"} <Download size={16} />
              </a>
            </div>
          </div>
        </section>

        <section className="section skills-section" id="skills">
          <div className="container">
            <SectionHeading eyebrow="WHAT I’M LEARNING" title={<>A toolkit in<br /><span className="gradient-text">the making.</span></>} text="Building a thoughtful foundation across design, software quality, and development." />
            <div className="skill-grid">
              {skills.map((skill, index) => {
                const Icon = customIcons[String(skill.icon || "").toLowerCase()] || skillIcons[index % skillIcons.length];
                return <motion.article className="skill-card" key={skill._id || skill.name} variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.18 }} custom={index}>
                  <div className="skill-card-top"><span className="skill-icon"><Icon size={20} /></span><span className="skill-index">0{index + 1}</span></div>
                  <h3>{skill.name}</h3>
                  <p>{skill.category || "Technology"}</p>
                  {skill.level != null && <div className="skill-meter"><i style={{ width: `${skill.level}%` }} /></div>}
                </motion.article>;
              })}
              {!skills.length && <p className="empty-copy">Skills will appear here soon.</p>}
            </div>
            <div className="skills-note"><span className="note-sparkle">✳</span><span>These are skills I’m actively developing — not a claim of mastery.</span></div>
          </div>
        </section>

        <section className="section education-section" id="education">
          <div className="container education-layout">
            <div>
              <SectionHeading eyebrow="THE FOUNDATION" title={<>Learning with<br />intention.</>} text="A growing foundation in technology, problem-solving, and the craft of building for people." />
              <div className="education-ornament"><BookOpen size={23} /><span>KNOWLEDGE IN PROGRESS</span><i /></div>
            </div>
            <div className="education-timeline">
              {education.map((item, index) => <motion.article className="education-card" key={item._id || index} variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                <div className="timeline-marker"><span>{String(index + 1).padStart(2, "0")}</span></div>
                <div className="education-card-body"><span className="education-period">{item.period || "CURRENT STUDIES"}</span><h3>{item.degree}</h3><p className="education-school">{item.institution}</p>{item.description && <p className="education-description">{item.description}</p>}</div>
                <ArrowUpRight size={18} className="education-arrow" />
              </motion.article>)}
              {!education.length && <div className="education-card"><div className="timeline-marker"><span>01</span></div><div className="education-card-body"><span className="education-period">CURRENT STUDIES</span><h3>Bachelor of Information Technology</h3><p className="education-school">Phoenix College of Management</p></div></div>}
            </div>
          </div>
        </section>

        <section className="section projects-section" id="projects">
          <div className="container">
            <div className="projects-heading-row"><SectionHeading eyebrow="SELECTED WORK" title={<>Ideas in<br /><span className="gradient-text">progress.</span></>} text="A space for meaningful work. Real projects will appear here as they take shape." /><span className="project-count">{String(projects.length).padStart(2, "0")} <i>ENTRIES</i></span></div>
            <div className="project-grid">
              {projects.map((project, index) => <motion.article className="project-card" key={project._id || project.title} variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.16 }}>
                <div className="project-image">
                  {project.image ? <img src={assetUrl(project.image)} alt="" /> : <div className="project-art"><div className="project-art-grid" /><div className="project-art-symbol">{index % 2 === 0 ? <Layers3 size={50} /> : <Code2 size={50} />}</div><span className="project-art-number">0{index + 1}</span></div>}
                  {project.placeholder && <span className="placeholder-tag"><Sparkles size={12} /> EXAMPLE — REPLACE WITH YOUR WORK</span>}
                </div>
                <div className="project-card-content"><div className="project-meta"><span>PROJECT {String(index + 1).padStart(2, "0")}</span><span>{project.placeholder ? "PLACEHOLDER" : "FEATURED"}</span></div><h3>{project.title}</h3><p>{project.description}</p>
                  <div className="project-tech">{(project.technologies || []).map((tech) => <span key={tech}>{tech}</span>)}</div>
                  <div className="project-links">{project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer"><Github size={15} /> Repository <ExternalLink size={13} /></a>}{project.demoUrl && <a href={project.demoUrl} target="_blank" rel="noreferrer"><Globe2 size={15} /> Live preview <ExternalLink size={13} /></a>}{!project.githubUrl && !project.demoUrl && <span className="project-link-placeholder"><X size={14} /> Links will be added with a real project</span>}</div>
                </div>
              </motion.article>)}
              {!projects.length && <div className="project-empty"><span><Layers3 size={24} /></span><h3>Room for what’s next</h3><p>Project stories will be shared here as they’re ready.</p></div>}
            </div>
          </div>
        </section>

        <section className="interests-section" id="interests">
          <div className="container interests-layout"><div><SectionHeading eyebrow="ALWAYS EXPLORING" title={<>Things that<br />spark my curiosity.</>} text="The questions and ideas that keep me learning." /></div>
            <div className="interest-grid">{interests.map((interest, index) => { const Icon = customIcons[String(interest.icon || "").toLowerCase()] || interestIcons[index % interestIcons.length]; return <motion.div className="interest-card" key={interest._id || interest.name} variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true }}><span className="interest-icon"><Icon size={19} /></span><div><h3>{interest.name}</h3>{interest.description && <p>{interest.description}</p>}</div><ArrowUpRight size={15} className="interest-arrow" /></motion.div>; })}</div>
          </div>
        </section>

        <section className="section contact-section" id="contact">
          <div className="container contact-layout">
            <div className="contact-copy"><SectionHeading eyebrow="HAVE SOMETHING IN MIND?" title={<>Let’s make<br /><span className="gradient-text">it meaningful.</span></>} text="Have an idea, a question, or just want to talk about technology? My inbox is open." />
              <a className="contact-email" href={portfolio?.socialLinks?.email ? `mailto:${portfolio.socialLinks.email}` : "#contact-form"}>{portfolio?.socialLinks?.email || "Send a message"} <ArrowUpRight size={17} /></a>
              <div className="contact-note"><span className="pulse-dot" /> A thoughtful note is always welcome</div>
            </div>
            <form className="contact-form" id="contact-form" onSubmit={submitContact}>
              <div className="form-row"><label>Full name<input name="name" placeholder="Jane Smith" minLength="2" maxLength="100" required /></label><label>Email address<input name="email" type="email" placeholder="jane@example.com" maxLength="254" required /></label></div>
              <label>Subject<input name="subject" placeholder="What would you like to talk about?" minLength="2" maxLength="160" required /></label>
              <label>Your message<textarea name="message" placeholder="A little context goes a long way…" minLength="10" maxLength="5000" rows="5" required /></label>
              <div className="contact-submit-row"><button className="button button-primary" type="submit">Send message <Send size={15} /></button><span className="form-notice" role="status">{notice}</span></div>
            </form>
          </div>
        </section>
        <div className="closing-band"><div className="container"><Sparkles size={17} /><span>BUILT WITH CURIOSITY, CARE & THOUGHTFUL DETAILS</span><Heart size={15} /></div></div>
      </main>
      <Footer portfolio={portfolio} />
    </>
  );
}
