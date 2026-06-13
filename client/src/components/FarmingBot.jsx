import axios from 'axios';
import { AlertCircle, Bot, Loader2, RotateCcw, Send, User } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useEffect, useRef, useState } from 'react';

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 rounded-xl rounded-bl-sm bg-[#eef5ef] px-4 py-3">
      <span className="typing-dot" />
      <span className="typing-dot animation-delay-150" />
      <span className="typing-dot animation-delay-300" />
    </div>
  );
}

function MarkdownMessage({ content }) {
  return (
    <ReactMarkdown
      components={{
        h1: ({ node, ...props }) => <h1 className="mb-3 text-lg font-bold" {...props} />,
        h2: ({ node, ...props }) => <h2 className="mb-2 text-base font-bold" {...props} />,
        h3: ({ node, ...props }) => <h3 className="mb-2 text-sm font-bold" {...props} />,
        strong: ({ node, ...props }) => <strong className="font-semibold" {...props} />,
        em: ({ node, ...props }) => <em className="italic" {...props} />,
        p: ({ node, ...props }) => <p className="mb-2" {...props} />,
        ul: ({ node, ...props }) => <ul className="mb-2 list-inside list-disc space-y-1" {...props} />,
        ol: ({ node, ...props }) => <ol className="mb-2 list-inside list-decimal space-y-1" {...props} />,
        li: ({ node, ...props }) => <li className="text-sm" {...props} />,
        code: ({ node, inline, ...props }) =>
          inline ? (
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs" {...props} />
          ) : (
            <code className="block overflow-x-auto rounded bg-slate-100 p-2 font-mono text-xs" {...props} />
          )
      }}
    >
      {content}
    </ReactMarkdown>
  );
}

function FarmingBot({ crop, farmDetails }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState('');
  const lastMessageRef = useRef(null);
  const scrollRef = useRef(null);

  const sendMessage = async (message, history) => {
    setIsTyping(true);
    setError('');
    lastMessageRef.current = message;

    try {
      const response = await axios.post('/api/chat/message', {
        message,
        cropName: crop.name,
        farmDetails,
        conversationHistory: history
      });

      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          content: response.data.reply
        }
      ]);
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'The farming assistant could not respond right now.');
    } finally {
      setIsTyping(false);
    }
  };

  useEffect(() => {
    const starterMessage = `Give me a complete farming guide for ${crop.name} including: 1) Land preparation, 2) Seed selection and sowing, 3) Fertilizer schedule, 4) Irrigation schedule, 5) Pest and disease management, 6) Harvesting tips`;
    const starterHistory = [
      {
        role: 'user',
        content: starterMessage
      }
    ];

    setMessages(starterHistory);
    setInput('');
    setError('');
    sendMessage(starterMessage, []);
  }, [crop.name]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth'
    });
  }, [messages, isTyping, error]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmedInput = input.trim();

    if (!trimmedInput || isTyping) {
      return;
    }

    const nextHistory = [
      ...messages,
      {
        role: 'user',
        content: trimmedInput
      }
    ];

    setMessages(nextHistory);
    setInput('');
    sendMessage(trimmedInput, messages);
  };

  const handleRetry = () => {
    if (lastMessageRef.current) {
      sendMessage(lastMessageRef.current, messages.filter((message) => message.content !== lastMessageRef.current));
    }
  };

  return (
    <section className="flex min-h-[calc(100vh-130px)] flex-col rounded-xl border border-[#d9e4db] bg-white shadow-sm">
      <header className="flex items-center justify-between gap-3 border-b border-[#e5ede7] px-4 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#eaf5ed] text-[#1a5c38]">
            <Bot size={22} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1a5c38]">Farming Assistant</p>
            <h2 className="truncate font-heading text-2xl font-bold text-slate-950">{crop.name} Advisory</h2>
          </div>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto bg-[#fbfdfb] p-4">
        {messages.map((message, index) => (
          <div
            key={`${message.role}-${index}`}
            className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.role === 'assistant' && (
              <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-full bg-[#eaf5ed] text-[#1a5c38]">
                <Bot size={17} aria-hidden="true" />
              </span>
            )}
            <div
              className={`max-w-[82%] rounded-xl px-4 py-3 text-sm leading-6 shadow-sm ${
                message.role === 'user'
                  ? 'rounded-br-sm bg-[#1a5c38] text-white'
                  : 'rounded-bl-sm border border-[#d9e4db] bg-white text-slate-700'
              }`}
            >
              {message.role === 'assistant' ? <MarkdownMessage content={message.content} /> : message.content}
            </div>
            {message.role === 'user' && (
              <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-full bg-[#e8a020]/20 text-[#8a5a09]">
                <User size={17} aria-hidden="true" />
              </span>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="flex items-start gap-3">
            <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-full bg-[#eaf5ed] text-[#1a5c38]">
              <Bot size={17} aria-hidden="true" />
            </span>
            <TypingIndicator />
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <div className="mb-3 flex items-start gap-2">
              <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#1a5c38] px-3 py-2 font-bold text-white"
            >
              <RotateCcw size={16} aria-hidden="true" />
              Retry
            </button>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="border-t border-[#e5ede7] bg-white p-4">
        <div className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={`Ask about ${crop.name} farming...`}
            className="min-h-12 flex-1 rounded-xl border border-[#d5e0d8] bg-white px-4 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-[#1a5c38] focus:ring-4 focus:ring-[#1a5c38]/10"
          />
          <button
            type="submit"
            disabled={isTyping || !input.trim()}
            className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#1a5c38] text-white transition hover:bg-[#134a2c] disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="Send message"
          >
            {isTyping ? <Loader2 className="animate-spin" size={19} aria-hidden="true" /> : <Send size={19} aria-hidden="true" />}
          </button>
        </div>
      </form>
    </section>
  );
}

export default FarmingBot;
