import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { ProjectTypeValue } from "../data/portfolio";
import {
  continueEstimateFlow,
  generateStudioAssistantReply,
  getDefaultQuickActions,
  INITIAL_CONVERSATION_STATE,
  startEstimateFlow,
  submitLeadDetails,
  type AssistantAction,
  type ConversationState,
  type LeadSummary,
} from "../utils/studioAssistantEngine";
import { EDITORIAL_EASE } from "./MotionPrimitives";

interface ChatMessage {
  id: string;
  role: "user" | "emad";
  text: string;
  actions?: AssistantAction[];
  leadSummary?: LeadSummary;
  sent?: boolean;
}

interface PrefillPayload {
  projectType?: ProjectTypeValue;
  budget?: string;
  timeline?: string;
  note?: string;
  name?: string;
  email?: string;
}

interface StudioAssistantWidgetProps {
  onOpenProject: (projectId: string) => void;
  onPrefillContact: (payload: PrefillPayload) => void;
}

interface LeadFormDraft {
  name: string;
  email: string;
  details: string;
}

const EMPTY_LEAD_FORM: LeadFormDraft = {
  name: "",
  email: "",
  details: "",
};

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "welcome",
    role: "emad",
    text: "Hi, I’m Emad Khan! Ask me about my projects, skills, pricing, or timelines — in English or Roman Urdu — or let’s put together a quick project estimate.",
    actions: getDefaultQuickActions("en"),
  },
];

export function StudioAssistantWidget({
  onOpenProject,
  onPrefillContact,
}: StudioAssistantWidgetProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [conversationState, setConversationState] = useState<ConversationState>(
    INITIAL_CONVERSATION_STATE
  );
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [leadForm, setLeadForm] = useState<LeadFormDraft>(EMPTY_LEAD_FORM);
  const [sendingSummaryId, setSendingSummaryId] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const typingTimerRef = useRef<number | null>(null);

  const showInlineLeadForm =
    conversationState.estimateStep === "leadCapture" &&
    !conversationState.estimatePaused &&
    !isTyping;

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isOpen, isTyping, showInlineLeadForm, sendError]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }
    };
  }, []);

  function appendEmadReply(
    text: string,
    actions?: AssistantAction[],
    leadSummary?: LeadSummary
  ) {
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
    }
    setIsTyping(true);
    typingTimerRef.current = window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: "emad",
          text,
          actions,
          leadSummary,
        },
      ]);
      setIsTyping(false);
    }, 180);
  }

  function handleUserMessage(rawText: string) {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    setSendError(null);
    setMessages((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: "user",
        text: trimmed,
      },
    ]);
    setInput("");

    const response = generateStudioAssistantReply(trimmed, conversationState);
    setConversationState(response.nextState);
    appendEmadReply(response.text, response.actions, response.leadSummary);
  }

  function handleStartEstimate() {
    setSendError(null);
    setLeadForm(EMPTY_LEAD_FORM);
    const userLabel =
      conversationState.lang === "ur"
        ? "Mujhe apne project ka estimate chahiye"
        : "I’d like to get a project estimate";

    setMessages((prev) => [
      ...prev,
      {
        id: `u-est-${Date.now()}`,
        role: "user",
        text: userLabel,
      },
    ]);

    const response = startEstimateFlow(conversationState);
    setConversationState(response.nextState);
    appendEmadReply(response.text, response.actions, response.leadSummary);
  }

  function handleContinueEstimate() {
    setSendError(null);
    const userLabel =
      conversationState.lang === "ur"
        ? "Estimate continue karein"
        : "Continue estimate";

    setMessages((prev) => [
      ...prev,
      {
        id: `u-cont-${Date.now()}`,
        role: "user",
        text: userLabel,
      },
    ]);

    const response = continueEstimateFlow(conversationState);
    setConversationState(response.nextState);
    appendEmadReply(response.text, response.actions, response.leadSummary);
  }

  function handleLeadFormSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!leadForm.name.trim() || !leadForm.email.trim() || !leadForm.details.trim()) {
      return;
    }

    setSendError(null);
    const userSummaryText = `${leadForm.name.trim()} (${leadForm.email.trim()})\n${leadForm.details.trim()}`;
    setMessages((prev) => [
      ...prev,
      {
        id: `u-lead-${Date.now()}`,
        role: "user",
        text: userSummaryText,
      },
    ]);

    const response = submitLeadDetails(conversationState, leadForm);
    setConversationState(response.nextState);
    setLeadForm(EMPTY_LEAD_FORM);
    appendEmadReply(response.text, response.actions, response.leadSummary);
  }

  async function handleSendSummaryDirectly(messageId: string, summary: LeadSummary) {
    setSendError(null);
    setSendingSummaryId(messageId);

    try {
      const response = await fetch(
        "https://formsubmit.co/ajax/emadkhan.yousufzai@gmail.com",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            name: summary.name,
            email: summary.email,
            projectType: summary.projectLabel,
            scale: summary.scaleLabel,
            extras: summary.extrasLabel,
            urgency: summary.urgencyLabel,
            roughEstimate: summary.estimatedRangePkr,
            typicalTimeline: summary.estimatedTimeline,
            details: summary.details,
            _subject: `New project estimate from ${summary.name}`,
            _template: "table",
          }),
        }
      );

      if (!response.ok) {
        setSendError(
          conversationState.lang === "ur"
            ? "Send nahi ho saka — aap Contact Form ya emadkhan.yousufzai@gmail.com par bhej sakte hain."
            : "Couldn’t send right now — please use the Contact Form or email emadkhan.yousufzai@gmail.com."
        );
        return;
      }

      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, sent: true } : m))
      );

      const confirmText =
        conversationState.lang === "ur"
          ? "Shukriya! Mujhe aap ki project summary mil gayi hai. Main review kar ke jald hi aap ke email par reply karunga."
          : "Got it — I’ve received your project summary and I’ll review it and reply to your email soon!";

      appendEmadReply(confirmText, [
        {
          label: conversationState.lang === "ur" ? "Projects dekhein" : "See projects",
          type: "jump-section",
          payload: "#work",
          tone: "green",
        },
        {
          label: conversationState.lang === "ur" ? "Naya estimate" : "Start another estimate",
          type: "start-estimate",
          tone: "coral",
        },
      ]);
    } catch {
      setSendError(
        conversationState.lang === "ur"
          ? "Connection ka masla hai — aap Contact Form ya email se bhej sakte hain."
          : "Connection issue — you can also send this via the Contact Form or email."
      );
    } finally {
      setSendingSummaryId(null);
    }
  }

  function handleOpenSummaryInContactForm(summary: LeadSummary) {
    onPrefillContact({
      projectType: summary.projectTypeValue,
      budget: summary.suggestedBudget,
      timeline: summary.suggestedTimeline,
      name: summary.name,
      email: summary.email,
      note: summary.formattedText,
    });
    setIsOpen(false);
  }

  function handleActionClick(action: AssistantAction) {
    if (action.type === "quick-reply" && action.payload) {
      handleUserMessage(action.payload);
      return;
    }
    if (action.type === "start-estimate") {
      handleStartEstimate();
      return;
    }
    if (action.type === "continue-estimate") {
      handleContinueEstimate();
      return;
    }
    if (action.type === "open-project" && action.payload) {
      onOpenProject(action.payload);
      return;
    }
    if (action.type === "jump-section" && action.payload) {
      const target = document.querySelector(action.payload);
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
      setIsOpen(false);
      return;
    }
    if (action.type === "prefill-contact") {
      onPrefillContact({
        projectType: action.projectType,
        budget: action.budget,
        timeline: action.timeline,
        note: action.note,
        name: action.name,
        email: action.email,
      });
      setIsOpen(false);
    }
  }

  function handleResetChat() {
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
    }
    setIsTyping(false);
    setConversationState(INITIAL_CONVERSATION_STATE);
    setLeadForm(EMPTY_LEAD_FORM);
    setSendingSummaryId(null);
    setSendError(null);
    setMessages(INITIAL_MESSAGES);
    setInput("");
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    handleUserMessage(input);
  }

  return (
    <div className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-40 flex flex-col items-end gap-gutter-sm md:gap-gutter-md">
      <AnimatePresence>
        {isOpen ? (
          <motion.div
            key="chat-panel"
            id="chat-panel"
            role="dialog"
            aria-label="Chat with Emad Khan"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 14, scale: 0.95 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 10, scale: 0.96 }
            }
            transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            className="origin-bottom-right w-[calc(100vw-2rem)] max-w-80 sm:w-80 md:w-96 bg-surface-container-lowest rounded-xl border border-outline-variant shadow-lg overflow-hidden flex flex-col"
          >
            <div className="bg-primary text-on-primary px-gutter-md py-gutter-sm md:py-gutter-md flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full bg-secondary-container shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-title text-title-md text-on-primary leading-tight truncate">
                    Emad Khan
                  </p>
                  <p className="font-body text-body-sm text-on-primary-container truncate">
                    English &amp; Roman Urdu · Karachi
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleResetChat}
                  aria-label="Reset conversation"
                  title="Reset conversation"
                  className="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-primary"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    refresh
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close chat panel"
                  className="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-primary"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
            </div>

            <div
              ref={scrollContainerRef}
              className="p-gutter-md flex flex-col gap-gutter-sm bg-surface max-h-80 overflow-y-auto"
            >
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                  className="flex flex-col gap-gutter-xs"
                >
                  <div
                    className={`rounded-lg p-gutter-sm font-body text-body-sm whitespace-pre-line ${
                      msg.role === "user"
                        ? "bg-primary text-on-primary self-end max-w-[85%]"
                        : "bg-surface-container-low text-on-surface border border-outline-variant max-w-[95%]"
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.leadSummary ? (
                    <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-gutter-sm flex flex-col gap-gutter-xs max-w-[95%]">
                      <div className="flex items-center justify-between gap-2 pb-1 border-b border-outline-variant">
                        <span className="font-label text-label-md text-secondary uppercase tracking-wider">
                          {conversationState.lang === "ur" ? "Project Summary" : "Lead Summary"}
                        </span>
                        {msg.sent ? (
                          <span className="px-2 py-0.5 rounded-full bg-green-tint text-on-green-tint font-label text-label-md">
                            {conversationState.lang === "ur" ? "Sent" : "Sent"}
                          </span>
                        ) : null}
                      </div>

                      <dl className="flex flex-col gap-1 font-body text-body-sm text-on-surface-variant">
                        <div>
                          <dt className="inline font-label text-on-surface">Name: </dt>
                          <dd className="inline">{msg.leadSummary.name}</dd>
                        </div>
                        <div>
                          <dt className="inline font-label text-on-surface">Email: </dt>
                          <dd className="inline break-all">{msg.leadSummary.email}</dd>
                        </div>
                        <div>
                          <dt className="inline font-label text-on-surface">Project: </dt>
                          <dd className="inline">{msg.leadSummary.projectLabel}</dd>
                        </div>
                        <div>
                          <dt className="inline font-label text-on-surface">Scale: </dt>
                          <dd className="inline">{msg.leadSummary.scaleLabel}</dd>
                        </div>
                        <div>
                          <dt className="inline font-label text-on-surface">Extras: </dt>
                          <dd className="inline">{msg.leadSummary.extrasLabel}</dd>
                        </div>
                        <div>
                          <dt className="inline font-label text-on-surface">Speed: </dt>
                          <dd className="inline">{msg.leadSummary.urgencyLabel}</dd>
                        </div>
                        <div>
                          <dt className="inline font-label text-on-surface">Rough Estimate: </dt>
                          <dd className="inline text-primary font-medium">
                            {msg.leadSummary.estimatedRangePkr}
                          </dd>
                        </div>
                        <div>
                          <dt className="inline font-label text-on-surface">Timeline: </dt>
                          <dd className="inline">{msg.leadSummary.estimatedTimeline}</dd>
                        </div>
                        <div>
                          <dt className="inline font-label text-on-surface">Notes: </dt>
                          <dd className="inline">{msg.leadSummary.details}</dd>
                        </div>
                      </dl>

                      {sendError ? (
                        <p className="font-body text-label-md text-secondary pt-1" role="alert">
                          {sendError}
                        </p>
                      ) : null}

                      <div className="flex flex-wrap gap-1.5 pt-2 border-t border-outline-variant">
                        {!msg.sent ? (
                          <button
                            type="button"
                            disabled={sendingSummaryId === msg.id}
                            onClick={() =>
                              handleSendSummaryDirectly(msg.id, msg.leadSummary!)
                            }
                            className="inline-flex items-center gap-1 px-gutter-sm py-1 rounded-full bg-primary text-on-primary font-label text-label-md hover:bg-primary-container disabled:opacity-50 whitespace-nowrap"
                          >
                            <span>
                              {sendingSummaryId === msg.id
                                ? conversationState.lang === "ur"
                                  ? "Bhej raha hoon..."
                                  : "Sending..."
                                : conversationState.lang === "ur"
                                  ? "Abhi bhejein"
                                  : "Send directly"}
                            </span>
                            <span
                              className="material-symbols-outlined text-body-sm"
                              aria-hidden="true"
                            >
                              send
                            </span>
                          </button>
                        ) : null}

                        <button
                          type="button"
                          onClick={() => handleOpenSummaryInContactForm(msg.leadSummary!)}
                          className="px-gutter-sm py-1 rounded-full bg-green-tint text-on-green-tint font-label text-label-md hover:opacity-90 whitespace-nowrap"
                        >
                          {conversationState.lang === "ur"
                            ? "Contact Form mein kholein"
                            : "Open in Contact Form"}
                        </button>

                        <a
                          href={`mailto:emadkhan.yousufzai@gmail.com?subject=${encodeURIComponent(
                            `Project Inquiry — ${msg.leadSummary.projectLabel}`
                          )}&body=${encodeURIComponent(msg.leadSummary.formattedText)}`}
                          className="px-gutter-sm py-1 rounded-full bg-coral-tint text-on-coral-tint font-label text-label-md hover:opacity-90 whitespace-nowrap"
                        >
                          {conversationState.lang === "ur" ? "Email app" : "Email directly"}
                        </a>
                      </div>
                    </div>
                  ) : null}

                  {msg.actions && msg.actions.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {msg.actions.map((action) => {
                        const chipClass = `px-gutter-sm py-1 rounded-full font-label text-label-md transition-opacity hover:opacity-90 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                          action.tone === "primary"
                            ? "bg-primary text-on-primary"
                            : action.tone === "coral"
                              ? "bg-coral-tint text-on-coral-tint"
                              : "bg-green-tint text-on-green-tint"
                        }`;

                        if (action.type === "open-url" && action.payload) {
                          return (
                            <a
                              key={`${msg.id}-${action.label}`}
                              href={action.payload}
                              target="_blank"
                              rel="noreferrer"
                              className={chipClass}
                            >
                              {action.label}
                            </a>
                          );
                        }

                        return (
                          <button
                            key={`${msg.id}-${action.label}`}
                            type="button"
                            onClick={() => handleActionClick(action)}
                            className={chipClass}
                          >
                            {action.label}
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </motion.div>
              ))}

              {isTyping ? (
                <div className="bg-green-tint rounded-lg px-gutter-sm py-1.5 text-on-green-tint font-body text-body-sm self-start">
                  {conversationState.lang === "ur" ? "Likh raha hoon…" : "Typing…"}
                </div>
              ) : null}

              {showInlineLeadForm ? (
                <form
                  onSubmit={handleLeadFormSubmit}
                  className="bg-surface-container-lowest rounded-lg border border-outline-variant p-gutter-sm flex flex-col gap-gutter-sm"
                >
                  <input
                    type="text"
                    required
                    value={leadForm.name}
                    onChange={(e) =>
                      setLeadForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder={
                      conversationState.lang === "ur" ? "Aap ka naam" : "Your name"
                    }
                    aria-label="Your name"
                    className="w-full rounded-md bg-surface border border-outline-variant px-gutter-sm py-1.5 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-primary"
                  />
                  <input
                    type="email"
                    required
                    value={leadForm.email}
                    onChange={(e) =>
                      setLeadForm((prev) => ({ ...prev, email: e.target.value }))
                    }
                    placeholder={
                      conversationState.lang === "ur" ? "Aap ka email" : "Your email"
                    }
                    aria-label="Your email"
                    className="w-full rounded-md bg-surface border border-outline-variant px-gutter-sm py-1.5 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-primary"
                  />
                  <textarea
                    rows={2}
                    required
                    value={leadForm.details}
                    onChange={(e) =>
                      setLeadForm((prev) => ({ ...prev, details: e.target.value }))
                    }
                    placeholder={
                      conversationState.lang === "ur"
                        ? "Project ke baare mein thori details..."
                        : "A few details about your project..."
                    }
                    aria-label="Project details"
                    className="w-full rounded-md bg-surface border border-outline-variant px-gutter-sm py-1.5 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-primary"
                  />

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onPrefillContact({
                          projectType:
                            conversationState.estimate.projectKind === "webapp" &&
                            conversationState.estimate.isDashboard
                              ? "dashboard"
                              : conversationState.estimate.projectKind === "webapp" ||
                                  conversationState.estimate.projectKind === "ecommerce"
                                ? "webapp"
                                : "website",
                        });
                        setIsOpen(false);
                      }}
                      className="font-label text-label-md text-on-surface-variant hover:text-primary underline underline-offset-2 whitespace-nowrap"
                    >
                      {conversationState.lang === "ur" ? "Full form use karein" : "Use full form"}
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 px-gutter-md py-1.5 rounded-full bg-primary text-on-primary font-label text-label-md hover:bg-primary-container whitespace-nowrap"
                    >
                      <span>
                        {conversationState.lang === "ur"
                          ? "Summary banayein"
                          : "Prepare summary"}
                      </span>
                      <span
                        className="material-symbols-outlined text-body-sm"
                        aria-hidden="true"
                      >
                        arrow_forward
                      </span>
                    </button>
                  </div>
                </form>
              ) : null}
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-gutter-sm bg-surface-container-lowest border-t border-outline-variant flex items-center gap-gutter-xs"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  conversationState.lang === "ur"
                    ? "English ya Roman Urdu mein poochein..."
                    : "Ask in English or Roman Urdu..."
                }
                aria-label="Write a message"
                className="flex-1 rounded-full bg-surface border border-outline-variant px-gutter-md py-1.5 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send message"
                className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center hover:bg-primary-container disabled:opacity-50 transition-colors shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  send
                </span>
              </button>
            </form>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.button
        type="button"
        whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.03 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
        transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
        onClick={() => {
          setIsOpen((prev) => {
            const next = !prev;
            if (next) {
              window.setTimeout(() => inputRef.current?.focus(), 60);
            }
            return next;
          });
        }}
        aria-expanded={isOpen}
        aria-controls="chat-panel"
        className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-secondary text-on-secondary font-label text-label-md md:text-label-lg shadow-md hover:shadow-lg hover:opacity-95 transition-[opacity,box-shadow] duration-state-change whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
      >
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
          {isOpen ? "close" : "chat_bubble"}
        </span>
        <span>{isOpen ? "Close chat" : "Chat with me"}</span>
      </motion.button>
    </div>
  );
}
