import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowUpRight, Bell, BookOpen, Check, ChevronDown, ChevronRight,
  CircleHelp, Code2, ExternalLink, FileText, FolderKanban, Github, Image, LayoutDashboard,
  LogOut, Mail, Menu, MessageSquare, Pencil, Plus, Search, Settings, Shield, Sparkles,
  Trash2, Upload, UserRound, X
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api, assetUrl, uploadFile } from "../../services/api.js";

const navItems = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "portfolio", label: "Portfolio", icon: UserRound },
  { id: "skills", label: "Skills", icon: Sparkles },
  { id: "education", label: "Education", icon: BookOpen },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "interests", label: "Interests", icon: Code2 },
  { id: "messages", label: "Messages", icon: MessageSquare }
];

const resourceFields = {
  skills: [
    { name: "name", label: "Skill name", required: true, max: 80 },
    { name: "category", label: "Category", max: 60 },
    { name: "level", label: "Self-assessed progress (optional, 1–100)", type: "number", min: 1, max: 100 },
    { name: "icon", label: "Icon name (optional)", max: 80 },
    { name: "order", label: "Display order", type: "number", max: 999 }
  ],
  education: [
    { name: "degree", label: "Degree or qualification", required: true, max: 120 },
    { name: "institution", label: "Institution", required: true, max: 120 },
    { name: "period", label: "Period (optional)", max: 60 },
    { name: "description", label: "Description", type: "textarea", max: 500 }
  ],
  projects: [
    { name: "title", label: "Project title", required: true, max: 120 },
    { name: "description", label: "Description", type: "textarea", max: 1000 },
    { name: "technologies", label: "Technologies (comma-separated)", max: 500 },
    { name: "githubUrl", label: "GitHub repository URL", max: 500 },
    { name: "demoUrl", label: "Live demo URL", max: 500 },
    { name: "placeholder", label: "Mark as an example placeholder", type: "checkbox" }
  ],
  interests: [
    { name: "name", label: "Interest", required: true, max: 80 },
    { name: "icon", label: "Icon name (optional)", max: 80 },
    { name: "description", label: "Short description (optional)", type: "textarea", max: 240 }
  ]
};

function formSchema(fields) {
  const shape = {};
  fields.forEach((field) => {
    if (field.type === "checkbox") shape[field.name] = z.boolean().optional();
    else if (field.type === "number") shape[field.name] = z.preprocess((value) => value === "" || value === undefined ? undefined : Number(value), z.number().min(field.min ?? 0).max(field.max).optional());
    else {
      let value = z.string().trim().max(field.max);
      if (field.required) value = value.min(1, "This field is required.");
      if (field.name.endsWith("Url")) value = value.refine((entry) => !entry || /^https?:\/\//i.test(entry), "Enter a URL starting with http:// or https://.");
      shape[field.name] = value.optional();
    }
  });
  return z.object(shape);
}

function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(onClose, 4200);
    return () => clearTimeout(timer);
  }, [toast, onClose]);
  return toast ? <div className={`toast ${toast.type === "error" ? "toast-error" : ""}`} role="status"><span>{toast.type === "error" ? <CircleHelp size={17} /> : <Check size={17} />}</span>{toast.message}<button onClick={onClose} aria-label="Dismiss notification"><X size={15} /></button></div> : null;
}

function ResourceModal({ type, record, onClose, onSave }) {
  const fields = resourceFields[type];
  const schema = useMemo(() => formSchema(fields), [fields]);
  const defaults = useMemo(() => ({
    ...record,
    technologies: Array.isArray(record?.technologies) ? record.technologies.join(", ") : "",
    level: record?.level ?? "",
    order: record?.order ?? 0,
    placeholder: record?.placeholder ?? false
  }), [record]);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema), defaultValues: defaults });
  const [upload, setUpload] = useState(null);
  const singular = type === "education" ? "education entry" : type.slice(0, -1);
  async function submit(values) {
    if (type === "projects") values.technologies = values.technologies ? values.technologies.split(",").map((value) => value.trim()).filter(Boolean) : [];
    await onSave(values, upload);
  }
  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-header"><div><span className="eyebrow"><i /> PORTFOLIO CONTENT</span><h2 id="modal-title">{record?._id ? "Edit" : "Add"} {singular}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={19} /></button></div>
        <form className="modal-form" onSubmit={handleSubmit(submit)}>
          {fields.map((field) => <div className="admin-field" key={field.name}>
            {field.type === "checkbox" ? <label className="checkbox-label"><input type="checkbox" {...register(field.name)} /><span>{field.label}</span></label> : <label>{field.label}{field.type === "textarea" ? <textarea rows={4} maxLength={field.max} {...register(field.name)} /> : <input type={field.type || "text"} maxLength={field.max} {...register(field.name)} />}</label>}
            {errors[field.name] && <small className="field-error">{errors[field.name].message}</small>}
          </div>)}
          {type === "projects" && <div className="admin-field"><label>Project image (optional)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setUpload(event.target.files?.[0] || null)} /></label><small>Maximum 5 MB. You can also add an image after saving a new project.</small></div>}
          <div className="modal-actions"><button className="admin-button admin-button-quiet" type="button" onClick={onClose}>Cancel</button><button className="admin-button admin-button-primary" disabled={isSubmitting}>{isSubmitting ? "Saving…" : "Save changes"}</button></div>
        </form>
      </section>
    </div>
  );
}

export default function AdminDashboard() {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [portfolio, setPortfolio] = useState(null);
  const [stats, setStats] = useState(null);
  const [records, setRecords] = useState([]);
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState("");
  const [modalRecord, setModalRecord] = useState(undefined);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [toast, setToast] = useState(null);
  const [savingPortfolio, setSavingPortfolio] = useState(false);
  const [uploading, setUploading] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const navigate = useNavigate();

  const notify = useCallback((message, type = "success") => setToast({ message, type }), []);
  const refreshStats = useCallback(async () => {
    const result = await api("/dashboard/stats");
    setStats(result);
  }, []);
  const refreshPortfolio = useCallback(async () => {
    const result = await api("/portfolio");
    setPortfolio(result.portfolio);
  }, []);
  const refreshMessages = useCallback(async (query = "") => {
    const result = await api(`/contact${query ? `?search=${encodeURIComponent(query)}` : ""}`);
    setMessages(result.messages);
  }, []);
  const refreshRecords = useCallback(async (collection) => {
    const result = await api(`/${collection}`);
    setRecords(result[collection]);
  }, []);

  useEffect(() => {
    let active = true;
    api("/auth/me").then((result) => {
      if (active) setAdmin(result.admin);
    }).catch(() => {
      if (active) navigate("/admin/login", { replace: true });
    }).finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [navigate]);

  useEffect(() => {
    if (!admin) return;
    if (activeTab === "overview") {
      refreshStats().catch((err) => notify(err.message, "error"));
      refreshPortfolio().catch((err) => notify(err.message, "error"));
    } else if (activeTab === "portfolio") refreshPortfolio().catch((err) => notify(err.message, "error"));
    else if (activeTab === "messages") refreshMessages(search).catch((err) => notify(err.message, "error"));
    else if (resourceFields[activeTab]) refreshRecords(activeTab).catch((err) => notify(err.message, "error"));
  }, [activeTab, admin, refreshMessages, refreshPortfolio, refreshRecords, refreshStats, notify]);

  useEffect(() => {
    if (activeTab !== "messages" || !admin) return undefined;
    const timer = setTimeout(() => refreshMessages(search).catch((err) => notify(err.message, "error")), 250);
    return () => clearTimeout(timer);
  }, [activeTab, admin, search, refreshMessages, notify]);

  async function logout() {
    try {
      await api("/auth/logout", { method: "POST" });
      navigate("/", { replace: true });
    } catch (err) { notify(err.message, "error"); }
  }

  async function saveResource(type, values, file) {
    try {
      const collection = type;
      const isEdit = Boolean(modalRecord?._id);
      const result = await api(`/${collection}${isEdit ? `/${modalRecord._id}` : ""}`, {
        method: isEdit ? "PUT" : "POST",
        body: JSON.stringify(values)
      });
      const record = result[type.slice(0, -1)];
      setModalRecord(undefined);
      if (file && type === "projects" && record?._id) {
        try {
          await uploadFile("project-image", file, { projectId: record._id });
        } catch (uploadError) {
          await Promise.all([refreshRecords(collection), refreshStats()]);
          notify(`Project saved, but its image was not uploaded: ${uploadError.message}`, "error");
          return;
        }
      }
      await Promise.all([refreshRecords(collection), refreshStats()]);
      notify(`${type === "education" ? "Education" : type.slice(0, -1)} ${isEdit ? "updated" : "added"}.`);
    } catch (err) { notify(err.message, "error"); }
  }

  async function removeRecord(type, record) {
    if (!window.confirm(`Delete “${record.title || record.degree || record.name}”? This cannot be undone.`)) return;
    try {
      await api(`/${type}/${record._id}`, { method: "DELETE" });
      await Promise.all([refreshRecords(type), refreshStats()]);
      notify("Item deleted.");
    } catch (err) { notify(err.message, "error"); }
  }

  async function savePortfolio(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const values = Object.fromEntries(formData.entries());
    values.socialLinks = {
      github: values.github || "", linkedin: values.linkedin || "",
      instagram: values.instagram || "", email: values.email || ""
    };
    delete values.github; delete values.linkedin; delete values.instagram; delete values.email;
    setSavingPortfolio(true);
    try {
      await api("/portfolio", { method: "PUT", body: JSON.stringify(values) });
      await refreshPortfolio();
      notify("Portfolio profile updated.");
    } catch (err) { notify(err.message, "error"); }
    finally { setSavingPortfolio(false); }
  }

  async function handleUpload(kind, file) {
    if (!file) return;
    setUploading(kind);
    try {
      await uploadFile(kind, file);
      await refreshPortfolio();
      notify(kind === "cv" ? "CV uploaded." : "Profile image uploaded.");
    } catch (err) { notify(err.message, "error"); }
    finally { setUploading(""); }
  }

  async function updateRead(message) {
    try {
      await api(`/contact/${message._id}`, { method: "PUT", body: JSON.stringify({ read: !message.read }) });
      await Promise.all([refreshMessages(search), refreshStats()]);
      if (selectedMessage?._id === message._id) setSelectedMessage({ ...message, read: !message.read });
      notify(message.read ? "Message marked unread." : "Message marked as read.");
    } catch (err) { notify(err.message, "error"); }
  }

  async function deleteMessage(message) {
    if (!window.confirm(`Delete the message from ${message.name}? This cannot be undone.`)) return;
    try {
      await api(`/contact/${message._id}`, { method: "DELETE" });
      setSelectedMessage(null);
      await Promise.all([refreshMessages(search), refreshStats()]);
      notify("Message deleted.");
    } catch (err) { notify(err.message, "error"); }
  }

  async function changePassword(event) {
    event.preventDefault();
    setPasswordError("");
    const form = new FormData(event.currentTarget);
    const currentPassword = form.get("currentPassword");
    const newPassword = form.get("newPassword");
    if (newPassword.length < 12) { setPasswordError("Use at least 12 characters for your new password."); return; }
    if (newPassword !== form.get("confirmPassword")) { setPasswordError("The new passwords do not match."); return; }
    try {
      await api("/auth/change-password", { method: "PUT", body: JSON.stringify({ currentPassword, newPassword }) });
      await api("/auth/logout", { method: "POST" });
      navigate("/admin/login", { replace: true });
    } catch (err) { setPasswordError(err.message); }
  }

  if (checking || !admin) return <div className="loading-screen"><div className="loader-mark">s<span>.</span></div><div className="loader-line" /><span>Opening your workspace</span></div>;

  const activeLabel = navItems.find((item) => item.id === activeTab)?.label || "Settings";
  const filteredRecords = records.filter((record) => JSON.stringify(record).toLowerCase().includes(search.toLowerCase()));
  const chartData = stats ? [
    { name: "Projects", total: stats.projects },
    { name: "Skills", total: stats.skills },
    { name: "Education", total: stats.education },
    { name: "Interests", total: stats.interests },
    { name: "Messages", total: stats.messages }
  ] : [];
  const cardStats = [
    { label: "Projects", value: stats?.projects || 0, icon: FolderKanban, color: "violet" },
    { label: "Skills", value: stats?.skills || 0, icon: Sparkles, color: "blue" },
    { label: "Education", value: stats?.education || 0, icon: BookOpen, color: "green" },
    { label: "Messages", value: stats?.messages || 0, icon: Mail, color: "amber", note: `${stats?.unreadMessages || 0} unread` }
  ];

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${sidebarOpen ? "admin-sidebar-open" : ""}`}>
        <div className="sidebar-brand-row"><Link to="/" className="brand"><span className="brand-mark">s<span>.</span></span><span>SAMPADA <b>KHANAL</b></span></Link><button className="sidebar-close icon-button" onClick={() => setSidebarOpen(false)} aria-label="Close navigation"><X size={18} /></button></div>
        <div className="sidebar-workspace"><span className="workspace-avatar">SK</span><span><b>Personal portfolio</b><small>ADMIN WORKSPACE</small></span><ChevronDown size={15} /></div>
        <span className="sidebar-label">WORKSPACE</span>
        <nav className="sidebar-nav" aria-label="Dashboard navigation">
          {navItems.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => { setActiveTab(id); setSidebarOpen(false); }} className={activeTab === id ? "active" : ""}><Icon size={18} /><span>{label}</span>{id === "messages" && stats?.unreadMessages > 0 && <i className="nav-unread">{stats.unreadMessages}</i>}</button>)}
        </nav>
        <span className="sidebar-label sidebar-bottom-label">PREFERENCES</span>
        <button className={`sidebar-nav-item ${activeTab === "settings" ? "active" : ""}`} onClick={() => { setActiveTab("settings"); setSidebarOpen(false); }}><Settings size={18} /><span>Settings</span></button>
        <div className="sidebar-bottom"><div className="sidebar-help"><span><CircleHelp size={17} /></span><b>Need a hand?</b><small>Edit your public story from Portfolio, then manage each collection from its own section.</small></div><div className="sidebar-user"><span className="user-avatar">{admin.email.slice(0, 1).toUpperCase()}</span><span><b>{admin.email}</b><small>Administrator</small></span><button onClick={logout} aria-label="Sign out"><LogOut size={17} /></button></div></div>
      </aside>
      {sidebarOpen && <button className="sidebar-scrim" onClick={() => setSidebarOpen(false)} aria-label="Close navigation overlay" />}
      <main className="admin-main">
        <header className="admin-topbar"><div className="topbar-left"><button className="mobile-menu icon-button" onClick={() => setSidebarOpen(true)} aria-label="Open navigation"><Menu size={20} /></button><div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><b>{activeLabel}</b></div></div><div className="topbar-right"><span className="dashboard-date">{new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }).format(new Date())}</span><button className="icon-button topbar-bell" onClick={() => setActiveTab("messages")} aria-label="View messages"><Bell size={18} />{stats?.unreadMessages > 0 && <i />}</button><Link to="/" className="view-site-link">View site <ArrowUpRight size={14} /></Link></div></header>
        <div className="admin-content">
          {activeTab === "overview" && <section>
            <div className="dashboard-welcome"><div><span className="eyebrow"><i /> YOUR CREATIVE WORKSPACE</span><h1>Good to see you, <span>{admin.email.split("@")[0]}.</span></h1><p>Here’s what’s happening with your portfolio today.</p></div><Link to="/" className="admin-button admin-button-quiet">View live portfolio <ExternalLink size={15} /></Link></div>
            <div className="stats-grid">{cardStats.map(({ label, value, icon: Icon, color, note }) => <article className="stat-card" key={label}><div className={`stat-icon ${color}`}><Icon size={18} /></div><span className="stat-label">{label}</span><div className="stat-value-row"><b>{value}</b>{note && <span>{note}</span>}</div><div className="stat-footer"><span>Live portfolio data</span><ArrowUpRight size={14} /></div></article>)}</div>
            <div className="dashboard-panels"><section className="admin-panel analytics-panel"><div className="panel-heading"><div><h2>Content overview</h2><p>A quick look at your published portfolio content.</p></div><span className="panel-chip"><i /> LIVE</span></div><div className="chart-wrap">{chartData.length ? <ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} margin={{ top: 18, right: 8, left: -25, bottom: 0 }}><CartesianGrid stroke="#252736" strokeDasharray="4 5" vertical={false} /><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#8b8da0", fontSize: 11 }} dy={8} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#77798b", fontSize: 10 }} /><Tooltip cursor={{ fill: "#ffffff08" }} contentStyle={{ background: "#171925", border: "1px solid #303247", borderRadius: 10, color: "#fff" }} /><Bar dataKey="total" fill="url(#chartGradient)" radius={[5, 5, 0, 0]} maxBarSize={42} /><defs><linearGradient id="chartGradient" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stopColor="#6d55e8" /><stop offset="100%" stopColor="#a58dff" /></linearGradient></defs></BarChart></ResponsiveContainer> : <div className="chart-empty">Loading portfolio insights…</div>}</div></section>
              <section className="admin-panel recent-panel"><div className="panel-heading"><div><h2>Recent messages</h2><p>Latest notes from your visitors.</p></div><button className="text-action" onClick={() => setActiveTab("messages")}>View all <ArrowUpRight size={13} /></button></div><div className="recent-list">{(stats?.recentMessages || []).map((message) => <button className="recent-message" key={message._id} onClick={async () => { try { const result = await api("/contact"); setMessages(result.messages); setSearch(""); setSelectedMessage(result.messages.find((item) => item._id === message._id) || null); setActiveTab("messages"); } catch (err) { notify(err.message, "error"); } }}><span className={`message-avatar ${!message.read ? "unread" : ""}`}>{message.name.slice(0, 1).toUpperCase()}</span><span className="recent-message-copy"><b>{message.name}</b><small>{message.subject}</small></span><time>{new Date(message.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</time></button>)}{!stats?.recentMessages?.length && <div className="empty-state compact"><MessageSquare size={21} /><span>No messages yet.</span></div>}</div></section></div>
            <div className="admin-tip"><Sparkles size={18} /><div><b>Your portfolio, your story.</b><span>Keep your skills and social links current so visitors see the most up-to-date version of you.</span></div><button onClick={() => setActiveTab("portfolio")}>Edit profile <ArrowRight size={14} /></button></div>
          </section>}

          {activeTab === "portfolio" && portfolio && <section>
            <PageIntro title="Your profile" description="Manage the story, image, and links visitors see on your portfolio." />
            <div className="profile-editor-grid"><form className="admin-panel portfolio-form" onSubmit={savePortfolio}><div className="panel-heading"><div><h2>Profile details</h2><p>Your name, headline, and introduction.</p></div><UserRound size={18} /></div>
              <label className="admin-field">Full name<input name="fullName" defaultValue={portfolio.fullName} maxLength="100" required /></label>
              <label className="admin-field">Professional headline<input name="headline" defaultValue={portfolio.headline} maxLength="180" required /></label>
              <label className="admin-field">About me<textarea name="about" rows={7} defaultValue={portfolio.about} maxLength="3000" required /></label>
              <div className="panel-divider" /><div className="panel-heading social-heading"><div><h2>Social links</h2><p>Only links with a value are shown publicly.</p></div><Github size={18} /></div>
              <label className="admin-field">GitHub URL<input name="github" type="url" defaultValue={portfolio.socialLinks?.github || ""} placeholder="https://github.com/username" /></label>
              <label className="admin-field">LinkedIn URL<input name="linkedin" type="url" defaultValue={portfolio.socialLinks?.linkedin || ""} placeholder="https://linkedin.com/in/username" /></label>
              <label className="admin-field">Instagram URL<input name="instagram" type="url" defaultValue={portfolio.socialLinks?.instagram || ""} placeholder="https://instagram.com/username" /></label>
              <label className="admin-field">Contact email<input name="email" type="email" defaultValue={portfolio.socialLinks?.email || ""} placeholder="you@example.com" /></label>
              <div className="modal-actions"><button className="admin-button admin-button-primary" disabled={savingPortfolio}>{savingPortfolio ? "Saving…" : "Save profile changes"}<Check size={15} /></button></div>
            </form>
              <div className="profile-uploads"><section className="admin-panel upload-panel"><div className="panel-heading"><div><h2>Profile image</h2><p>JPEG, PNG, or WebP · max 5 MB</p></div><Image size={19} /></div><div className="profile-image-preview">{portfolio.profileImage ? <img src={assetUrl(portfolio.profileImage)} alt="Current profile" /> : <span>SK</span>}</div><label className="admin-button admin-button-quiet upload-label"><Upload size={15} />{uploading === "profile" ? "Uploading…" : "Upload image"}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={Boolean(uploading)} onChange={(event) => handleUpload("profile", event.target.files?.[0])} /></label></section>
                <section className="admin-panel upload-panel cv-panel"><div className="panel-heading"><div><h2>Curriculum vitae</h2><p>PDF document · max 5 MB</p></div><FileText size={19} /></div><div className="cv-status">{portfolio.cvUrl ? <><span className="cv-status-icon"><Check size={18} /></span><span><b>CV is available</b><small>Visitors can download your latest CV.</small></span><a href={assetUrl(portfolio.cvUrl)} target="_blank" rel="noreferrer" aria-label="View CV"><ExternalLink size={16} /></a></> : <><span className="cv-status-icon muted"><FileText size={18} /></span><span><b>No CV uploaded</b><small>Add your CV when it’s ready.</small></span></>}</div><label className="admin-button admin-button-quiet upload-label"><Upload size={15} />{uploading === "cv" ? "Uploading…" : portfolio.cvUrl ? "Replace CV" : "Upload CV"}<input type="file" accept="application/pdf" disabled={Boolean(uploading)} onChange={(event) => handleUpload("cv", event.target.files?.[0])} /></label></section></div>
            </div>
          </section>}

          {resourceFields[activeTab] && <section>
            <PageIntro title={`Manage ${activeLabel.toLowerCase()}`} description={`Keep your ${activeLabel.toLowerCase()} current. Changes appear on your public portfolio right away.`} action={<button className="admin-button admin-button-primary" onClick={() => setModalRecord(null)}><Plus size={16} /> Add {activeTab === "education" ? "entry" : activeTab.slice(0, -1)}</button>} />
            <div className="admin-panel records-panel"><div className="records-toolbar"><div className="records-total"><b>{records.length}</b> {activeLabel.toLowerCase()} <span>· Sorted by most recent</span></div><label className="admin-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${activeLabel.toLowerCase()}…`} /></label></div>
              {filteredRecords.length ? <div className="records-list">{filteredRecords.map((record, index) => <RecordRow key={record._id} type={activeTab} record={record} index={index} onEdit={() => setModalRecord(record)} onDelete={() => removeRecord(activeTab, record)} />)}</div> : <div className="empty-state"><span className="empty-state-icon"><Search size={20} /></span><h3>{records.length ? "No matching items" : `No ${activeLabel.toLowerCase()} yet`}</h3><p>{records.length ? "Try another search term." : "Add your first item to show it on the public portfolio."}</p>{!records.length && <button className="admin-button admin-button-primary" onClick={() => setModalRecord(null)}><Plus size={15} /> Add first item</button>}</div>}
            </div>
          </section>}

          {activeTab === "messages" && <section><PageIntro title="Messages" description="Conversations from visitors who reached out through your portfolio." /><div className="admin-panel messages-panel"><div className="records-toolbar"><div className="records-total"><b>{stats?.unreadMessages || 0}</b> unread <span>· {stats?.messages || 0} total</span></div><label className="admin-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, subject…" /></label></div><div className="messages-layout"><div className="message-list">{messages.map((message) => <button className={`message-row ${!message.read ? "message-row-unread" : ""} ${selectedMessage?._id === message._id ? "message-row-active" : ""}`} key={message._id} onClick={() => setSelectedMessage(message)}><span className="message-avatar">{message.name.slice(0, 1).toUpperCase()}</span><span className="message-row-copy"><b>{message.name}</b><small>{message.subject}</small><small>{message.message}</small></span><time>{new Date(message.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</time></button>)}{!messages.length && <div className="empty-state compact"><Mail size={21} /><span>{search ? "No matching messages." : "Your inbox is quiet for now."}</span></div>}</div>
                <div className="message-detail">{selectedMessage ? <><div className="detail-header"><span className="message-avatar">{selectedMessage.name.slice(0, 1).toUpperCase()}</span><div><h2>{selectedMessage.name}</h2><a href={`mailto:${selectedMessage.email}`}>{selectedMessage.email} <ArrowUpRight size={12} /></a></div><button className="icon-button detail-close" onClick={() => setSelectedMessage(null)} aria-label="Close message"><X size={17} /></button></div><div className="detail-subject"><span>SUBJECT</span><h3>{selectedMessage.subject}</h3><time>{new Date(selectedMessage.createdAt).toLocaleString()}</time></div><div className="detail-message">{selectedMessage.message}</div><div className="detail-actions"><a className="admin-button admin-button-primary" href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(`Re: ${selectedMessage.subject}`)}`}><Mail size={15} /> Reply by email</a><button className="admin-button admin-button-quiet" onClick={() => updateRead(selectedMessage)}>{selectedMessage.read ? "Mark unread" : "Mark as read"}</button><button className="admin-button admin-button-danger" onClick={() => deleteMessage(selectedMessage)}><Trash2 size={15} /> Delete</button></div></> : <div className="message-detail-empty"><MessageSquare size={24} /><b>Select a message</b><span>Choose one from your inbox to read it.</span></div>}</div></div></div></section>}

          {activeTab === "settings" && <section><PageIntro title="Account settings" description="Keep your administrator account secure." /><div className="settings-grid"><section className="admin-panel settings-card"><div className="panel-heading"><div><h2>Change password</h2><p>Choose a strong password with at least 12 characters.</p></div><Shield size={19} /></div><form className="settings-form" onSubmit={changePassword}><label className="admin-field">Current password<input type="password" name="currentPassword" autoComplete="current-password" required /></label><label className="admin-field">New password<input type="password" name="newPassword" autoComplete="new-password" minLength="12" required /></label><label className="admin-field">Confirm new password<input type="password" name="confirmPassword" autoComplete="new-password" minLength="12" required /></label>{passwordError && <div className="form-error">{passwordError}</div>}<button className="admin-button admin-button-primary">Update password <ArrowUpRight size={15} /></button></form></section><section className="admin-panel settings-card settings-account"><div className="panel-heading"><div><h2>Account</h2><p>Your administrator access details.</p></div><UserRound size={19} /></div><div className="account-line"><span>Signed in as</span><b>{admin.email}</b></div><div className="account-line"><span>Access level</span><b>Administrator</b></div><div className="account-security"><Shield size={17} /><span>Authenticated with a secure, HTTP-only session cookie.</span></div><button className="admin-button admin-button-quiet" onClick={logout}><LogOut size={15} /> Sign out</button></section></div></section>}
        </div>
        <footer className="admin-footer"><span>© {new Date().getFullYear()} Sampada Khanal</span><span>Private workspace · <Link to="/">View public site <ArrowUpRight size={12} /></Link></span></footer>
      </main>
      {modalRecord !== undefined && resourceFields[activeTab] && <ResourceModal type={activeTab} record={modalRecord} onClose={() => setModalRecord(undefined)} onSave={(values, file) => saveResource(activeTab, values, file)} />}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

function PageIntro({ title, description, action }) {
  return <div className="page-intro"><div><span className="eyebrow"><i /> CONTENT MANAGEMENT</span><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

function RecordRow({ type, record, index, onEdit, onDelete }) {
  const title = record.title || record.degree || record.name;
  const summary = type === "skills" ? `${record.category || "Technology"}${record.level ? ` · Progress ${record.level}%` : ""}` :
    type === "education" ? record.institution : type === "projects" ? (record.description || "No description provided.") : (record.description || "Portfolio interest");
  return <article className="record-row"><span className="record-number">{String(index + 1).padStart(2, "0")}</span><span className={`record-icon record-${type}`}>{type === "projects" ? <FolderKanban size={17} /> : type === "education" ? <BookOpen size={17} /> : type === "skills" ? <Sparkles size={17} /> : <Code2 size={17} />}</span><div className="record-copy"><h3>{title}{type === "projects" && record.placeholder && <span className="record-placeholder">EXAMPLE</span>}</h3><p>{summary}</p>{type === "projects" && record.technologies?.length > 0 && <div className="record-tags">{record.technologies.slice(0, 4).map((tag) => <span key={tag}>{tag}</span>)}</div>}</div><div className="record-actions"><button className="icon-button" onClick={onEdit} aria-label={`Edit ${title}`}><Pencil size={16} /></button><button className="icon-button delete-icon" onClick={onDelete} aria-label={`Delete ${title}`}><Trash2 size={16} /></button></div></article>;
}
