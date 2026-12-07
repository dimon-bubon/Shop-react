import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api';
import { Link } from '../router';
import { GREETING, QUICK_REPLIES, getReply } from '../data/chatKnowledge';
import { SITE } from '../data/site';
import { useAuth } from '../context/AuthContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { ChatIcon, CloseIcon, SendIcon, TrashIcon } from './Icons';

// Плавающий чат поддержки. История сообщений хранится в localStorage,
// поэтому после перезагрузки страницы переписка не пропадает.
const STORAGE_KEY = 'shop.chat.v1';
const EMPTY = [];
const REPLY_DELAY_MS = 700; // «бот печатает»

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const timeOf = (iso) => new Date(iso).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

export default function ChatWidget() {
  const { user } = useAuth();
  const [stored, setMessages] = useLocalStorage(STORAGE_KEY, EMPTY);
  const messages = Array.isArray(stored) ? stored : EMPTY;

  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState('');
  const logRef = useRef(null);
  const inputRef = useRef(null);
  const launcherRef = useRef(null);
  const timers = useRef([]);

  const push = useCallback(
    (message) => setMessages((prev) => [...(Array.isArray(prev) ? prev : []), { id: newId(), at: new Date().toISOString(), ...message }]),
    [setMessages]
  );

  // Приветствие появляется при первом открытии чата
  useEffect(() => {
    if (open && messages.length === 0) push({ from: 'bot', text: GREETING });
  }, [open, messages.length, push]);

  // Фокус в поле ввода при открытии; прокрутка вниз при новых сообщениях
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages.length, typing, open]);

  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  // Ответ даёт сервер. Если до него не достучаться (например, сайт открыт как файл), отвечает
  // встроенный помощник из data/chatKnowledge.js — чат не замолкает.
  const send = (text, quickId) => {
    const clean = text.trim();
    if (!clean || typing) return;

    push({ from: 'user', text: clean });
    setDraft('');
    setTyping(true);

    const started = Date.now();
    api('/api/chat', { method: 'POST', body: { message: clean, quickId: quickId ?? '' } })
      .catch(() => getReply(clean, { user, lastOrder: undefined }, quickId))
      .then((reply) => {
        // Пауза «помощник печатает»: не меньше REPLY_DELAY_MS, даже если сервер ответил мгновенно
        const wait = Math.max(0, REPLY_DELAY_MS - (Date.now() - started));
        const timer = window.setTimeout(() => {
          push({ from: 'bot', text: reply.text, link: reply.link ?? undefined });
          setTyping(false);
        }, wait);
        timers.current.push(timer);
      });
  };

  const close = () => {
    setOpen(false);
    launcherRef.current?.focus();
  };

  const clearHistory = () => {
    timers.current.forEach(window.clearTimeout);
    setTyping(false);
    setMessages(EMPTY);
  };

  return (
    <div className="chat">
      {open && (
        <section
          className="chat__panel"
          role="dialog"
          aria-labelledby="chat-title"
          onKeyDown={(event) => {
            if (event.key === 'Escape') close();
          }}
        >
          <div className="chat__head">
            <div>
              <h2 className="chat__title" id="chat-title">Чат магазина «{SITE.name}»</h2>
              <p className="chat__subtitle">Автоматический помощник · администратор: {SITE.hours}</p>
            </div>
            <div className="chat__tools">
              <button className="chat__tool" type="button" onClick={clearHistory} aria-label="Очистить переписку" title="Очистить переписку">
                <TrashIcon width={18} height={18} />
              </button>
              <button className="chat__tool" type="button" onClick={close} aria-label="Закрыть чат">
                <CloseIcon width={18} height={18} />
              </button>
            </div>
          </div>

          <div className="chat__log" ref={logRef} role="log" aria-label="Переписка с поддержкой">
            {messages.map((message) => (
              <div className={`chat__message chat__message--${message.from}`} key={message.id}>
                <p className="chat__bubble">
                  {message.text}
                  {message.link && (
                    <>
                      {' '}
                      <Link
                        to={message.link.to}
                        onClick={() => {
                          // на телефоне чат закрывает пол-экрана — убираем его, чтобы увидеть страницу
                          if (window.matchMedia('(max-width: 560px)').matches) setOpen(false);
                        }}
                      >
                        {message.link.label}
                      </Link>
                    </>
                  )}
                </p>
                <span className="chat__time">{timeOf(message.at)}</span>
              </div>
            ))}
            {typing && (
              <div className="chat__message chat__message--bot">
                <p className="chat__bubble chat__bubble--typing">
                  <span className="visually-hidden">Помощник печатает…</span>
                  <span aria-hidden="true" /><span aria-hidden="true" /><span aria-hidden="true" />
                </p>
              </div>
            )}
          </div>

          <div className="chat__quick" role="group" aria-label="Быстрые вопросы">
            {QUICK_REPLIES.map((reply) => (
              <button
                key={reply.id}
                className="chat__chip"
                type="button"
                disabled={typing}
                onClick={() => send(reply.label, reply.id)}
              >
                {reply.label}
              </button>
            ))}
          </div>

          <form
            className="chat__form"
            onSubmit={(event) => {
              event.preventDefault();
              send(draft);
            }}
          >
            <label className="visually-hidden" htmlFor="chat-input">Ваше сообщение</label>
            <input
              id="chat-input"
              ref={inputRef}
              className="chat__input"
              type="text"
              value={draft}
              maxLength={300}
              placeholder="Напишите вопрос…"
              autoComplete="off"
              onChange={(event) => setDraft(event.target.value)}
            />
            <button className="chat__send" type="submit" aria-label="Отправить сообщение" disabled={!draft.trim() || typing}>
              <SendIcon width={18} height={18} />
            </button>
          </form>
        </section>
      )}

      <button
        ref={launcherRef}
        className="chat__launcher"
        type="button"
        aria-expanded={open}
        aria-label="Чат поддержки"
        title="Чат поддержки"
        onClick={() => (open ? close() : setOpen(true))}
      >
        {open ? <CloseIcon width={24} height={24} /> : <ChatIcon width={24} height={24} />}
      </button>
    </div>
  );
}
