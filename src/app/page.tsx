
"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { translations } from "@/lib/translations";

import {
  ArrowUpRight,
  ArrowRight,
  BrainCircuit,
  GraduationCap,
  Code2,
  Bot,
  Sparkles,
  Workflow,
  Globe2,
  Menu,
  X,
  Mail,
  MapPin,
  MessageCircle,
  Send,
  Zap,
  Layers,
  Cpu,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";

const EMAIL = "ranasaifryk@gmail.com";

const serviceIcons = [
  GraduationCap,
  Code2,
  BrainCircuit,
];

const solutionIcons = [
  Bot,
  Workflow,
  Layers,
  Cpu,
];

const technologies = [
  "OpenAI",
  "Python",
  "Next.js",
  "TypeScript",
  "LangChain",
  "Gemini",
  "React",
  "PostgreSQL",
  "AI Agents",
  "Cloud Computing",
];

type ChatMessage = {
  role: "user" | "bot";
  text: string;
};

export default function Home() {
  const [urdu, setUrdu] = useState(false);
  const [menu, setMenu] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  const [chatOpen, setChatOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [inquiryLoading, setInquiryLoading] =
    useState(false);

  const [inquiryStatus, setInquiryStatus] =
    useState("");

  const [inquirySuccess, setInquirySuccess] =
    useState(false);

  const [messages, setMessages] =
    useState<ChatMessage[]>([]);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const requestInProgress = useRef(false);
  const inquiryInProgress = useRef(false);

  const t = urdu
    ? translations.ur
    : translations.en;

  useEffect(() => {
    document.documentElement.lang = urdu
      ? "ur"
      : "en";
  }, [urdu]);

  useEffect(() => {
    if (chatOpen) {
      chatEndRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [messages, loading, chatOpen]);

  const navigation = [
    { label: t.home, href: "#home" },
    { label: t.about, href: "#about" },
    { label: t.services, href: "#services" },
    { label: t.agentic, href: "#agentic" },
    { label: t.solutions, href: "#solutions" },
  ];

  async function sendMessage(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    const value = message.trim();

    if (
      !value ||
      loading ||
      requestInProgress.current ||
      value.length > 1000
    ) return;

    requestInProgress.current = true;

    const history = messages.slice(-6);

    setMessages((previous) => [
      ...previous,
      { role: "user", text: value },
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          message: value,
          history,
        }),

        signal: AbortSignal.timeout(35000),
      });

      const data = await response.json();

      if (response.status === 429) {
        setMessages((previous) => [
          ...previous,
          { role: "bot", text: t.rateLimit },
        ]);
        return;
      }

      if (
        !response.ok ||
        typeof data.reply !== "string" ||
        !data.reply.trim()
      ) {
        throw new Error("AI request failed");
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "bot",
          text: data.reply.trim(),
        },
      ]);

    } catch {
      setMessages((previous) => [
        ...previous,
        { role: "bot", text: t.chatError },
      ]);

    } finally {
      setLoading(false);
      requestInProgress.current = false;
    }
  }

  async function submitInquiry(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (
      inquiryLoading ||
      inquiryInProgress.current
    ) return;

    inquiryInProgress.current = true;

    const form = e.currentTarget;
    const data = new FormData(form);

    setInquiryLoading(true);
    setInquiryStatus("");
    setInquirySuccess(false);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          service: data.get("service"),
          message: data.get("message"),
        }),

        signal: AbortSignal.timeout(60000),
      });

      const result = await response.json();

      if (response.status === 429) {
        setInquiryStatus("rate");
        return;
      }

      if (!response.ok || !result.success) {
        throw new Error("Inquiry failed");
      }

      setInquirySuccess(true);
      setInquiryStatus("success");

      form.reset();

    } catch {
      setInquirySuccess(false);
      setInquiryStatus("error");

    } finally {
      setInquiryLoading(false);
      inquiryInProgress.current = false;
    }
  }

  return (
    <main
      dir={urdu ? "rtl" : "ltr"}
      className={urdu ? "urdu-mode" : ""}
    >
      {/* NAVBAR */}

      <header className="navbar">
        <div className="nav-inner">
          <a href="#home" className="brand" dir="ltr">
            <div className="brand-icon">
              <BrainCircuit size={26} />
            </div>

            <div>
              <strong>
                Empowerix<span> AI</span>
              </strong>
              <small>{t.tagline}</small>
            </div>
          </a>

          <nav className="desktop-nav">
            {navigation.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="language-btn"
              onClick={() => setUrdu(!urdu)}
              aria-label="Change language"
            >
              <Globe2 size={16} />
              {urdu ? "EN" : "اردو"}
            </button>

            <a
              className="btn btn-small desktop-cta"
              href="#contact"
            >
              {t.getStarted}
              <ArrowUpRight size={15} />
            </a>

            <button
              type="button"
              className="mobile-toggle"
              onClick={() => setMenu(!menu)}
              aria-label="Toggle navigation"
              aria-expanded={menu}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        {menu && (
          <nav className="mobile-nav">
            {navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenu(false)}
              >
                {item.label}
              </a>
            ))}

            <a
              href="#contact"
              onClick={() => setMenu(false)}
            >
              {t.contact}
            </a>
          </nav>
        )}
      </header>

      {/* HERO */}

      <section id="home" className="hero">
        <div className="hero-grid" />
        <div className="hero-glow" />

        <div className="container hero-layout">
          <motion.div
            className="hero-content"
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="eyebrow">
              <span className="live-dot" />
              {t.heroBadge}
            </div>

            <h1>
              {t.heroLine1}
              <br />
              {t.heroLine2}
              <br />
              <span>{t.heroLine3}</span>
            </h1>

            <p>{t.heroDescription}</p>

            <div className="hero-buttons">
              <a href="#services" className="btn">
                {t.exploreServices}
                <ArrowUpRight size={18} />
              </a>

              <a href="#contact" className="btn-outline">
                {t.partner}
                <ArrowRight size={17} />
              </a>
            </div>

            <div className="hero-location">
              <MapPin size={15} />
              {t.location}
            </div>
          </motion.div>

          <div className="hero-visual" dir="ltr">
            <div className="orb-ring ring-one" />
            <div className="orb-ring ring-two" />
            <div className="orb-ring ring-three" />

            <motion.div
              className="ai-core"
              animate={{ y: [0, -12, 0] }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <BrainCircuit
                size={95}
                strokeWidth={1.2}
              />
              <span>EMPOWERIX</span>
              <small>INTELLIGENCE ENGINE</small>
            </motion.div>

            <div className="floating-node node-one">
              <GraduationCap size={21} />
              {t.learning}
            </div>

            <div className="floating-node node-two">
              <Code2 size={21} />
              {t.development}
            </div>

            <div className="floating-node node-three">
              <Zap size={21} />
              {t.automation}
            </div>

            <div className="floating-node node-four">
              <Bot size={21} />
              {t.agents}
            </div>
          </div>
        </div>
      </section>

      {/* TECHNOLOGY MARQUEE */}

      <section className="technology-strip">
        <p>{t.technology}</p>

        <div className="marquee" dir="ltr">
          <div className="marquee-track">
            {[
              ...technologies,
              ...technologies,
            ].map((tech, i) => (
              <div className="tech-item" key={i}>
                <Sparkles size={16} />
                {tech}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT */}

      <section id="about" className="section">
        <div className="container about-layout">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="section-label">
              {t.aboutLabel}
            </div>

            <h2>
              {t.aboutTitle}{" "}
              <span>{t.aboutHighlight}</span>
            </h2>

            <p className="section-description">
              {t.aboutDescription}
            </p>

            <a href="#services" className="text-link">
              {t.discover}
              <ArrowRight size={18} />
            </a>
          </motion.div>

          <div className="about-features">
            {t.pillars.map((pillar, i) => (
              <div
                className="about-feature"
                key={i}
              >
                <span className="feature-number">
                  0{i + 1}
                </span>

                <div>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.text}</p>
                </div>

                <ChevronRight size={20} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES */}

      <section
        id="services"
        className="section alternate"
      >
        <div className="container">
          <div className="section-heading">
            <div className="section-label">
              {t.servicesLabel}
            </div>

            <h2>
              {t.servicesTitle}{" "}
              <span>{t.servicesHighlight}</span>
            </h2>

            <p>{t.servicesDescription}</p>
          </div>

          <div className="services-grid">
            {t.serviceCards.map((service, i) => {
              const Icon = serviceIcons[i];

              return (
                <motion.article
                  className="service-card"
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ y: -7 }}
                >
                  <div className="card-top">
                    <div className="service-icon">
                      <Icon size={29} />
                    </div>
                    <span>0{i + 1}</span>
                  </div>

                  <h3>{service.title}</h3>
                  <p>{service.description}</p>

                  <div className="service-list">
                    {service.items.map((item) => (
                      <div key={item}>
                        <CheckCircle2 size={16} />
                        {item}
                      </div>
                    ))}
                  </div>

                  <a
                    href="#contact"
                    className="text-link"
                  >
                    {t.exploreMore}
                    <ArrowUpRight size={16} />
                  </a>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* AGENTIC AI */}

      <section id="agentic" className="section">
        <div className="container">
          <div className="section-heading">
            <div className="section-label">
              {t.agenticLabel}
            </div>

            <h2>
              {t.agenticTitle}{" "}
              <span>{t.agenticHighlight}</span>
            </h2>

            <p>{t.agenticDescription}</p>
          </div>

          <div className="workflow-panel">
            <div className="workflow-tabs">
              {t.steps.map((step, i) => (
                <button
                  type="button"
                  key={i}
                  className={
                    activeStep === i
                      ? "workflow-tab active"
                      : "workflow-tab"
                  }
                  onClick={() => setActiveStep(i)}
                  aria-pressed={activeStep === i}
                >
                  <span>0{i + 1}</span>
                  {step.title}
                </button>
              ))}
            </div>

            <motion.div
              key={activeStep}
              className="workflow-content"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <div className="workflow-icon">
                <Workflow size={48} />
              </div>

              <div>
                <div className="section-label">
                  {t.step} 0{activeStep + 1}
                </div>

                <h3>
                  {t.steps[activeStep].title}
                </h3>

                <p>
                  {t.steps[activeStep].text}
                </p>
              </div>
            </motion.div>

            <div className="workflow-progress">
              {t.steps.map((_, i) => (
                <div
                  key={i}
                  className={
                    i <= activeStep
                      ? "complete"
                      : ""
                  }
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SOLUTIONS */}

      <section
        id="solutions"
        className="section alternate"
      >
        <div className="container">
          <div className="section-heading">
            <div className="section-label">
              {t.solutionsLabel}
            </div>

            <h2>
              {t.solutionsTitle}{" "}
              <span>{t.solutionsHighlight}</span>
            </h2>

            <p>{t.solutionsDescription}</p>
          </div>

          <div className="solutions-grid">
            {t.solutionCards.map((solution, i) => {
              const Icon = solutionIcons[i];

              return (
                <motion.article
                  className="solution-card"
                  key={i}
                  whileHover={{ y: -5 }}
                >
                  <div className="service-icon">
                    <Icon size={27} />
                  </div>

                  <h3>{solution.title}</h3>
                  <p>{solution.text}</p>

                  <a
                    href="#contact"
                    className="text-link"
                  >
                    {t.discuss}
                    <ArrowUpRight size={16} />
                  </a>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* CONTACT */}

      <section id="contact" className="section">
        <div className="container contact-layout">
          <div>
            <div className="section-label">
              {t.contactLabel}
            </div>

            <h2>
              {t.contactTitle}{" "}
              <span>{t.contactHighlight}</span>
            </h2>

            <p className="section-description">
              {t.contactDescription}
            </p>

            <div className="contact-info">
              <div>
                <div className="service-icon">
                  <MapPin size={22} />
                </div>

                <div>
                  <small>{t.ourLocation}</small>
                  <p>{t.location}</p>
                </div>
              </div>

              <div>
                <div className="service-icon">
                  <Mail size={22} />
                </div>

                <div>
                  <small>{t.emailUs}</small>

                  <a
                    href={`mailto:${EMAIL}`}
                    dir="ltr"
                  >
                    {EMAIL}
                  </a>
                </div>
              </div>
            </div>
          </div>

          <form
            className="contact-form"
            onSubmit={submitInquiry}
          >
            <h3>{t.inquiry}</h3>

            <label>
              {t.fullName}

              <input
                name="name"
                placeholder={t.namePlaceholder}
                autoComplete="name"
                maxLength={100}
                required
              />
            </label>

            <label>
              {t.emailAddress}

              <input
                name="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                maxLength={254}
                dir="ltr"
                required
              />
            </label>

            <label>
              {t.interestedIn}

              <select
                name="service"
                defaultValue=""
                required
              >
                <option value="" disabled>
                  {t.selectService}
                </option>

                {t.serviceCards.map((service, i) => (
                  <option
                    key={i}
                    value={
                      translations.en.serviceCards[i]
                        .title
                    }
                  >
                    {service.title}
                  </option>
                ))}

                <option value="General Inquiry">
                  {t.generalInquiry}
                </option>
              </select>
            </label>

            <label>
              {t.yourMessage}

              <textarea
                name="message"
                placeholder={t.messagePlaceholder}
                rows={4}
                maxLength={3000}
                required
              />
            </label>

            <button
              type="submit"
              className="btn"
              disabled={inquiryLoading}
            >
              {inquiryLoading
                ? t.sending
                : t.sendInquiry}

              <Send size={17} />
            </button>

            {inquiryStatus && (
              <div
                role="status"
                className={`inquiry-status ${
                  inquirySuccess
                    ? "success"
                    : "error"
                }`}
              >
                {inquiryStatus === "success"
                  ? t.inquirySuccess
                  : inquiryStatus === "rate"
                  ? t.rateLimit
                  : t.inquiryError}
              </div>
            )}

            <small className="form-note">
              {t.formNote}
            </small>
          </form>
        </div>
      </section>

      {/* FOOTER */}

      <footer className="footer">
        <div className="container footer-grid">
          <div>
            <a
              href="#home"
              className="brand"
              dir="ltr"
            >
              <div className="brand-icon">
                <BrainCircuit size={25} />
              </div>

              <div>
                <strong>
                  Empowerix<span> AI</span>
                </strong>
                <small>{t.tagline}</small>
              </div>
            </a>

            <p>{t.footerDescription}</p>
          </div>

          <div>
            <h4>{t.quickLinks}</h4>
            <a href="#about">{t.about}</a>
            <a href="#services">{t.services}</a>
            <a href="#agentic">{t.agentic}</a>
            <a href="#contact">{t.contact}</a>
          </div>

          <div>
            <h4>{t.ourServices}</h4>

            {t.serviceCards.map((service, i) => (
              <a key={i} href="#services">
                {service.title}
              </a>
            ))}
          </div>

          <div>
            <h4>{t.getInTouch}</h4>
            <p>{t.location}</p>

            <a
              href={`mailto:${EMAIL}`}
              dir="ltr"
            >
              {EMAIL}
            </a>
          </div>
        </div>

        <div className="container footer-bottom">
          <p>© 2026 Empowerix AI. {t.rights}</p>
          <span>{t.footerTagline}</span>
        </div>
      </footer>

      {/* AI CHATBOT */}

      {chatOpen && (
        <motion.div
          className="chat-window"
          initial={{
            opacity: 0,
            y: 20,
            scale: 0.97,
          }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
          }}
          transition={{ duration: 0.25 }}
          role="dialog"
          aria-label={t.assistant}
        >
          <div className="chat-header">
            <Bot size={26} />

            <div>
              <strong>{t.assistant}</strong>
              <small>{t.assistantSubtitle}</small>
            </div>

            <button
              type="button"
              onClick={() => setChatOpen(false)}
              aria-label="Close chat"
            >
              <X size={20} />
            </button>
          </div>

          <div
            className="chat-messages"
            aria-live="polite"
            aria-busy={loading}
          >
            <div className="chat-message bot">
              {t.welcome}
            </div>

            {messages.map((item, i) => (
              <div
                key={i}
                className={`chat-message ${item.role}`}
                dir="auto"
              >
                {item.role === "bot" ? (
                  <ReactMarkdown>
                    {item.text}
                  </ReactMarkdown>
                ) : (
                  item.text
                )}
              </div>
            ))}

            {loading && (
              <div
                className="chat-message bot typing-indicator"
                aria-label={t.thinking}
              >
                <span />
                <span />
                <span />
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          <form
            className="chat-input"
            onSubmit={sendMessage}
          >
            <input
              value={message}
              onChange={(e) =>
                setMessage(e.target.value)
              }
              placeholder={
                loading ? t.thinking : t.ask
              }
              aria-label={t.ask}
              maxLength={1000}
              disabled={loading}
              autoComplete="off"
              dir="auto"
            />

            <button
              type="submit"
              aria-label="Send message"
              disabled={
                loading || !message.trim()
              }
            >
              <Send size={19} />
            </button>
          </form>
        </motion.div>
      )}

      {/* FLOATING CHAT BUTTON */}

      <motion.button
        type="button"
        className="chat-launcher"
        onClick={() => setChatOpen(!chatOpen)}
        aria-label={
          chatOpen
            ? "Close assistant"
            : "Open assistant"
        }
        aria-expanded={chatOpen}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
      >
        {chatOpen ? (
          <X size={26} />
        ) : (
          <MessageCircle size={27} />
        )}
      </motion.button>
    </main>
  );
}
