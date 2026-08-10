'use client';

import React, { useRef, useEffect } from 'react';
import { User, Sparkles, Volume2, ShoppingCart, MessageSquareCode } from 'lucide-react';
import { ProductCard, Product } from '@/components/app/product-card';
import { cn } from '@/lib/shadcn/utils';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
  suggestedProducts?: Product[];
}

interface TranscriptPanelProps {
  messages: ChatMessage[];
  onQuickQuery?: (query: string) => void;
  className?: string;
}

export function TranscriptPanel({ messages, onQuickQuery, className }: TranscriptPanelProps) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className={cn('flex flex-col h-full rounded-3xl border border-border/60 bg-card/60 p-4 backdrop-blur-md shadow-sm', className)}>
      
      {/* Panel Title Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border/40 px-2">
        <div className="flex items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-lg bg-violet-500/10 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300">
            <MessageSquareCode className="size-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">
              Live Transcript & Commerce Stream
            </h3>
            <p className="text-[10px] text-muted-foreground font-medium">
              Real-time Hindi Devanagari voice interaction
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
          ● Devanagari Active
        </span>
      </div>

      {/* Message History Stream */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 px-1 max-h-[380px]">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
            <div className="rounded-full bg-muted p-4 mb-3">
              <Sparkles className="size-6 text-violet-500" />
            </div>
            <p className="text-sm font-semibold text-foreground">बातचीत शुरू करें</p>
            <p className="text-xs max-w-xs mt-1 text-muted-foreground">
              माइक्रोफ़ोन पर टैप करें और उत्पाद, कीमत या उपलब्धता के बारे में पूछें।
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                'flex flex-col gap-1.5 animate-in fade-in-50 slide-in-from-bottom-2 duration-300',
                msg.sender === 'user' ? 'items-end' : 'items-start'
              )}
            >
              {/* Sender Info Badge */}
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground px-1">
                {msg.sender === 'user' ? (
                  <>
                    <span>आप</span>
                    <div className="flex size-4 items-center justify-center rounded-full bg-secondary text-foreground">
                      <User className="size-2.5" />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex size-4 items-center justify-center rounded-full bg-violet-600 text-white">
                      <Sparkles className="size-2.5" />
                    </div>
                    <span className="text-violet-600 dark:text-violet-300 font-bold">Vyapar AI</span>
                  </>
                )}
                <span className="text-[9px] opacity-70">({msg.timestamp})</span>
              </div>

              {/* Chat Bubble */}
              <div
                className={cn(
                  'max-w-[85%] rounded-2xl px-4 py-3 text-sm font-medium leading-relaxed shadow-xs',
                  msg.sender === 'user'
                    ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-tr-xs'
                    : 'bg-muted/80 text-foreground border border-border/50 rounded-tl-xs'
                )}
              >
                {msg.text}
              </div>

              {/* Inline Product Recommendations if present */}
              {msg.suggestedProducts && msg.suggestedProducts.length > 0 && (
                <div className="mt-2 flex w-full flex-col gap-2 rounded-2xl border border-violet-500/20 bg-violet-500/5 p-3 dark:bg-violet-500/10">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-violet-600 dark:text-violet-300">
                    <ShoppingCart className="size-3.5" />
                    <span>अनुशंसित उत्पाद (Recommended Products)</span>
                  </div>
                  <div className="flex gap-3 overflow-x-auto pb-2 pt-1 scrollbar-none">
                    {msg.suggestedProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        compact
                        onAskAI={onQuickQuery}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      {/* Suggested Quick Hindi Queries */}
      <div className="pt-3 border-t border-border/40">
        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-1">
          Quick Hindi Suggestions:
        </p>
        <div className="flex flex-wrap gap-1.5">
          {[
            'क्या आपके पास 500 रुपये के अंदर कोई अच्छा मसाला है?',
            'टाटा नमक की क्या कीमत है?',
            'क्या 5 किग्रा आशीर्वाद आटा उपलब्ध है?',
            'फॉर्च्यून सनफ्लावर तेल का रेट बताइए',
          ].map((prompt, idx) => (
            <button
              key={idx}
              suppressHydrationWarning
              type="button"
              onClick={() => onQuickQuery?.(prompt)}
              className="rounded-full border border-border/60 bg-background/80 px-3 py-1 text-[11px] font-medium text-foreground transition-all hover:bg-violet-500/10 hover:border-violet-500/30 hover:text-violet-600"
            >
              “{prompt}”
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
