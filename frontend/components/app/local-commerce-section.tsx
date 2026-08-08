'use client';

import React from 'react';
import { MapPin, ShoppingBag, DollarSign, PackageCheck, Star, ArrowUpRight, Store } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function LocalCommerceSection() {
  const categories = [
    {
      icon: MapPin,
      title: '📍 Local Stores',
      titleHindi: 'आसपास की दुकानें',
      desc: 'अपने मोहल्ले और शहर की पंजीकृत किराना और स्थानीय दुकानों से तुरंत जुड़ें।',
      stat: '500+ Local Shops',
      color: 'from-amber-500/10 to-orange-500/10 text-amber-600 border-amber-500/20',
    },
    {
      icon: ShoppingBag,
      title: '🛍️ Products',
      titleHindi: 'उत्पाद खोज',
      desc: 'राशन, मसाले, तेल, दूध, स्नैक्स और रोजमर्रा के सामान की तुरंत खोज करें।',
      stat: '10,000+ Items',
      color: 'from-blue-500/10 to-indigo-500/10 text-blue-600 border-blue-500/20',
    },
    {
      icon: DollarSign,
      title: '💰 Prices',
      titleHindi: 'सटीक कीमतें',
      desc: 'दुकानदारों द्वारा अपडेट की गई असली और पारदर्शी कीमतें सीधे आवाज में जानें।',
      stat: 'Real-time Rates',
      color: 'from-emerald-500/10 to-teal-500/10 text-emerald-600 border-emerald-500/20',
    },
    {
      icon: PackageCheck,
      title: '📦 Availability',
      titleHindi: 'स्टॉक उपलब्धता',
      desc: 'दुकान जाने से पहले ही पता करें कि सामान स्टॉक में उपलब्ध है या नहीं।',
      stat: 'Live Stock Alert',
      color: 'from-purple-500/10 to-violet-500/10 text-purple-600 border-purple-500/20',
    },
    {
      icon: Star,
      title: '⭐ Recommendations',
      titleHindi: 'स्मार्ट सुझाव',
      desc: 'आपके बजट और आवश्यकता के अनुसार Vyapar AI द्वारा सर्वोत्तम विकल्प का सुझाव।',
      stat: 'AI-Guided Best Deals',
      color: 'from-fuchsia-500/10 to-rose-500/10 text-fuchsia-600 border-fuchsia-500/20',
    },
  ];

  return (
    <section id="local-commerce" className="py-16 md:py-24 bg-muted/30 border-y border-border/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Section Title */}
        <div className="flex flex-col items-center text-center mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-bold text-amber-600 dark:text-amber-400 mb-3">
            <Store className="size-3.5" />
            <span>Hyperlocal Voice Commerce</span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            अपने आसपास के व्यापार से जुड़ें
          </h2>

          <p className="mt-3 text-base text-muted-foreground max-w-2xl font-medium">
            Vyapar AI स्थानीय दुकानदारों और ग्राहकों के बीच बिना किसी टाइपिंग के सीधा आवाज आधारित संपर्क बनाता है।
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-5">
          {categories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <div
                key={idx}
                className="group relative flex flex-col justify-between rounded-2xl border border-border/60 bg-card p-5 shadow-xs transition-all duration-300 hover:shadow-lg hover:border-violet-500/30 hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-2.5 rounded-xl bg-gradient-to-br ${cat.color} border shadow-2xs`}>
                      <Icon className="size-5" />
                    </div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                      0{idx + 1}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-foreground">
                    {cat.title}
                  </h3>
                  <p className="text-xs font-semibold text-violet-600 dark:text-violet-400 mt-0.5">
                    {cat.titleHindi}
                  </p>

                  <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
                    {cat.desc}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-border/40 flex items-center justify-between text-[11px] font-semibold text-foreground">
                  <span>{cat.stat}</span>
                  <ArrowUpRight className="size-3.5 text-muted-foreground group-hover:text-violet-600 transition-colors" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
