import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Mail, Send, X } from 'lucide-react';

export const FEEDBACK_EMAIL = 'ishapcha770@gmail.com';

type FeedbackTopic =
  | 'Question'
  | 'Comment / Feedback'
  | 'Suggest an Office Suite'
  | 'Report a Broken Link'
  | 'Other';

const TOPICS: FeedbackTopic[] = [
  'Question',
  'Comment / Feedback',
  'Suggest an Office Suite',
  'Report a Broken Link',
  'Other',
];

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({ open, onClose }) => {
  const [topic, setTopic] = useState<FeedbackTopic>('Question');
  const [senderName, setSenderName] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setSubmitted(false);
    setCopiedEmail(false);
    setCopiedMessage(false);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const composedSubject = useMemo(() => {
    const custom = subject.trim();
    return custom ? `[OfficeIndex · ${topic}] ${custom}` : `[OfficeIndex] ${topic}`;
  }, [subject, topic]);

  const composedBody = useMemo(() => {
    const parts: string[] = [];
    if (senderName.trim()) {
      parts.push(`From: ${senderName.trim()}`);
    }
    parts.push(`Topic: ${topic}`);
    parts.push('');
    parts.push(message.trim());
    return parts.join('\n');
  }, [senderName, topic, message]);

  const mailtoHref = useMemo(() => {
    const params = new URLSearchParams({
      subject: composedSubject,
      body: composedBody,
    });
    return `mailto:${FEEDBACK_EMAIL}?${params.toString().replace(/\+/g, '%20')}`;
  }, [composedSubject, composedBody]);

  if (!open) return null;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(FEEDBACK_EMAIL);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const handleCopyFullMessage = async () => {
    try {
      await navigator.clipboard.writeText(
        `To: ${FEEDBACK_EMAIL}\nSubject: ${composedSubject}\n\n${composedBody}`
      );
      setCopiedMessage(true);
      window.setTimeout(() => setCopiedMessage(false), 2000);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setError('Please enter your question, comment, or feedback before sending.');
      return;
    }
    setError(null);

    const anchor = document.createElement('a');
    anchor.href = mailtoHref;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    setSubmitted(true);
  };

  const handleResetForm = () => {
    setSubject('');
    setMessage('');
    setSubmitted(false);
    setError(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full sm:max-w-lg bg-white dark:bg-slate-950 border-t sm:border border-slate-200 dark:border-slate-800 rounded-t-2xl sm:rounded-lg overflow-hidden flex flex-col max-h-[92dvh] sm:max-h-[90vh] pb-safe">
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0" aria-hidden="true">
          <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* Header */}
        <div className="px-5 py-3.5 sm:py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
          <div>
            <h2
              id="feedback-modal-title"
              className="font-display text-lg font-bold text-slate-950 dark:text-white"
            >
              Feedback &amp; Questions
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Send questions, comments, broken link reports, or suite suggestions directly.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close feedback form"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-1 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-900 rounded-md transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Direct Email Header Strip */}
        <div className="px-5 py-3 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Mail className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
            <span className="text-slate-600 dark:text-slate-400">Direct email:</span>
            <a
              href={`mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent('[OfficeIndex] Question / Comment')}`}
              className="font-mono font-medium text-blue-600 dark:text-blue-400 hover:underline truncate"
            >
              {FEEDBACK_EMAIL}
            </a>
          </div>
          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer shrink-0"
          >
            {copiedEmail ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy email</span>
              </>
            )}
          </button>
        </div>

        {/* Body */}
        {submitted ? (
          <div className="p-5 space-y-4 overflow-y-auto">
            <div className="p-4 rounded-lg bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 space-y-1.5">
              <div className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                Email draft opened for {FEEDBACK_EMAIL}
              </div>
              <p className="text-xs text-emerald-800/90 dark:text-emerald-300/90 leading-relaxed">
                Your email app should open with your message pre-filled. If you use webmail or no
                mail app opened, use the direct link or copy the message below.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <a
                href={mailtoHref}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors whitespace-nowrap"
              >
                <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Open Email Draft</span>
              </a>
              <button
                type="button"
                onClick={handleCopyFullMessage}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                {copiedMessage ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <span>Message Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>Copy Message</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={handleResetForm}
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer min-h-[36px]"
              >
                Write another message
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 min-h-[40px] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
            <div className="p-5 space-y-4 overflow-y-auto flex-1">
              {error && (
                <div
                  role="alert"
                  className="px-3.5 py-2.5 rounded-md bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300"
                >
                  {error}
                </div>
              )}

              <div>
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Topic
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {TOPICS.map((item) => {
                    const active = topic === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setTopic(item)}
                        className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-950 dark:border-slate-100'
                            : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="feedback-name"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Your Name <span className="text-slate-400 font-normal">(optional)</span>
                  </label>
                  <input
                    id="feedback-name"
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Alex"
                    className="w-full px-3 py-2 min-h-[42px] text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="feedback-subject"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Subject <span className="text-slate-400 font-normal">(optional)</span>
                  </label>
                  <input
                    id="feedback-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Suggestion for iOS"
                    className="w-full px-3 py-2 min-h-[42px] text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="feedback-message"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Question or Comment
                </label>
                <textarea
                  id="feedback-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your question, comment, bug report, or a free office suite to add…"
                  className="w-full px-3 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600 resize-y"
                />
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 min-h-[44px] sm:min-h-0 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[44px] sm:min-h-0 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Send to {FEEDBACK_EMAIL}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
