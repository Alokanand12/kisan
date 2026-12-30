import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Bot, MessageCircle, Send, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { acquireOverlayScrollLock } from '../../utils/overlayScrollLock';
import './HelpAssistant.css';

const QUICK_QUESTIONS = [
  ['farmerRegisterQ', 'farmerRegisterA', '/register?role=farmer'],
  ['listingQ', 'listingA', '/farmer-dashboard'],
  ['orderQ', 'orderA', '/marketplace'],
  ['trackingQ', 'trackingA', '/customer-dashboard/tracking'],
  ['calculatorQ', 'calculatorA', '/tools?tab=profit'],
  ['supportQ', 'supportA', '/customer-dashboard/help'],
  ['traceQ', 'traceA', '/marketplace'],
];

function findAnswerKey(question) {
  const text = question.toLowerCase();
  if (text.includes('farmer') || text.includes('किसान')) return 'farmerRegisterA';
  if (text.includes('list') || text.includes('listing') || text.includes('सूची') || text.includes('जोड़')) return 'listingA';
  if (text.includes('track') || text.includes('ट्रैक') || text.includes('स्थिति')) return 'trackingA';
  if (text.includes('calculator') || text.includes('लाभ') || text.includes('कैलकुलेटर')) return 'calculatorA';
  if (text.includes('support') || text.includes('सहायता') || text.includes('संपर्क')) return 'supportA';
  if (text.includes('trace') || text.includes('qr') || text.includes('ट्रेस')) return 'traceA';
  if (text.includes('order') || text.includes('buy') || text.includes('ऑर्डर') || text.includes('खरीद')) return 'orderA';
  return null;
}

export default function HelpAssistant() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState([{ id: 'welcome', key: 'helpWelcome', role: 'assistant' }]);
  const messageCount = useRef(0);
  const messageEndRef = useRef(null);
  const containerRef = useRef(null);

  const clearChatHistoryMarker = () => {
    if (window.history.state?.kisanSetuChatbot) {
      const nextState = { ...window.history.state };
      delete nextState.kisanSetuChatbot;
      window.history.replaceState(nextState, '', window.location.href);
    }
  };

  const closeChat = () => {
    setOpen(false);
    clearChatHistoryMarker();
  };
  const closeChatViaHistory = () => {
    setOpen(false);
    if (window.history.state?.kisanSetuChatbot) {
      window.history.back();
    } else {
      clearChatHistoryMarker();
    }
  };

  useEffect(() => {
    if (open) messageEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, open]);

  useEffect(() => {
    if (!open) return undefined;
    const releaseScrollLock = acquireOverlayScrollLock();
    window.dispatchEvent(new CustomEvent('ks-overlay-open', { detail: 'chatbot' }));

    if (!window.history.state?.kisanSetuChatbot) {
      window.history.pushState(
        { ...window.history.state, kisanSetuChatbot: true },
        '',
        window.location.href,
      );
    }

    const handleSystemBack = () => {
      setOpen(false);
      clearChatHistoryMarker();
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeChatViaHistory();
    };

    window.addEventListener('popstate', handleSystemBack);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('popstate', handleSystemBack);
      document.removeEventListener('keydown', handleKeyDown);
      releaseScrollLock();
      clearChatHistoryMarker();
    };
  }, [open]);

  useEffect(() => {
    const handleOtherOverlayOpen = (event) => {
      if (event.detail !== 'chatbot') setOpen(false);
    };

    window.addEventListener('ks-overlay-open', handleOtherOverlayOpen);
    return () => window.removeEventListener('ks-overlay-open', handleOtherOverlayOpen);
  }, []);

  const send = (question, answerKey) => {
    const text = question.trim();
    if (!text) return;
    const match = QUICK_QUESTIONS.find((item) => item[1] === answerKey);
    const inferred = answerKey || findAnswerKey(text);
    const destination = match?.[2];
    messageCount.current += 1;
    const userMessage = { id: `user-${messageCount.current}`, role: 'user', text };
    const answer = {
      id: `assistant-${messageCount.current}`,
      role: 'assistant',
      text: t(inferred ? `special.${inferred}` : 'special.noAnswer'),
      to: destination,
    };
    setMessages((current) => [...current, userMessage, answer]);
    setDraft('');
    setOpen(true);
  };

  const submit = (event) => {
    event.preventDefault();
    send(draft);
  };

  return createPortal(
    <div className="ks-help" ref={containerRef}>
      {open && (
        <>
          <button
            type="button"
            className="ks-help__backdrop"
            onClick={closeChatViaHistory}
            aria-label={t('special.close')}
          />
          <section className="ks-help__panel" role="dialog" aria-modal="true" aria-labelledby="ks-help-title">
            <header className="ks-help__header">
              <span className="ks-help__avatar"><Bot size={19} /></span>
              <div><h2 id="ks-help-title">{t('special.helpTitle')}</h2><small>{t('special.assistant')} · {t('common.demonstration')}</small></div>
              <button type="button" className="ks-help__close" onClick={closeChatViaHistory} aria-label={t('special.close')}><X size={18} /></button>
            </header>
            <div className="ks-help__messages" aria-live="polite">
              {messages.map((message) => (
                <article className={`ks-help__message ks-help__message--${message.role}`} key={message.id}>
                  <span>{message.role === 'user' ? t('special.user') : t('special.assistant')}</span>
                  <p>{message.text || t(`special.${message.key}`)}</p>
                  {message.to && <Link to={message.to} onClick={closeChat}>{t('special.openPage')}</Link>}
                </article>
              ))}
              <div ref={messageEndRef} />
            </div>
            <div className="ks-help__suggestions">
              <small>{t('special.suggestedQuestions')}</small>
              <div>{QUICK_QUESTIONS.map(([questionKey, answerKey]) => (
                <button type="button" key={questionKey} onClick={() => send(t(`special.${questionKey}`), answerKey)}>{t(`special.${questionKey}`)}</button>
              ))}</div>
            </div>
            <form className="ks-help__form" onSubmit={submit}>
              <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={t('special.helpPlaceholder')} aria-label={t('special.helpPlaceholder')} />
              <button type="submit" disabled={!draft.trim()} aria-label={t('special.sendMessage')}><Send size={17} /></button>
            </form>
          </section>
        </>
      )}
      <button
        type="button"
        className={`ks-help__launcher${open ? ' is-open' : ''}`}
        onClick={() => {
          if (open) closeChatViaHistory();
          else setOpen(true);
        }}
        aria-expanded={open}
        aria-label={t('special.helpButton')}
      >
        {open ? <X size={20} /> : <MessageCircle size={20} />}
        <span>{t('special.helpButton')}</span>
      </button>
    </div>,
    document.body
  );
}
