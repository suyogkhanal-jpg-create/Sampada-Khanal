import { ArrowUpRight, Github, Linkedin, MoveUpRight } from "lucide-react";

export default function Footer({ portfolio }) {
  const socials = portfolio?.socialLinks || {};
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <a className="brand footer-brand" href="#home"><span className="brand-mark">s<span>.</span></span><span>SAMPADA <b>KHANAL</b></span></a>
        <p>Thoughtful design. Quality-driven development.<br />Always learning, always building.</p>
        <div className="footer-socials">
          {socials.github && <a href={socials.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={18} /></a>}
          {socials.linkedin && <a href={socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={18} /></a>}
          {socials.instagram && <a href={socials.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><MoveUpRight size={18} /></a>}
          <a href="#home" aria-label="Back to top"><ArrowUpRight size={18} /></a>
        </div>
      </div>
      <div className="container footer-bottom"><span>© {new Date().getFullYear()} Sampada Khanal</span><span>Designed with intention <i>✳</i></span></div>
    </footer>
  );
}
