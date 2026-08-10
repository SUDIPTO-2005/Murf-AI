'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { 
  CheckCircle2, 
  XCircle, 
  Store, 
  MessageSquare, 
  Info, 
  ShoppingBag, 
  Plus, 
  Minus,
  Sparkles
} from 'lucide-react';
import { cn } from '@/lib/shadcn/utils';

export interface Product {
  id: string;
  name: string;
  nameHindi: string;
  price: number;
  unit: string;
  isAvailable: boolean;
  storeName: string;
  storeLocation: string;
  image: string;
  category: string;
  description: string;
}

interface ProductCardProps {
  product: Product;
  onAskAI?: (productName: string) => void;
  compact?: boolean;
}

export function ProductCard({ product, onAskAI, compact = false }: ProductCardProps) {
  const [quantity, setQuantity] = useState(1);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  return (
    <>
      <div
        className={cn(
          'group relative flex flex-col justify-between rounded-2xl border border-border/60 bg-card/90 p-4 shadow-sm backdrop-blur-md transition-all duration-300 hover:shadow-lg hover:border-violet-500/40 hover:-translate-y-0.5',
          compact ? 'w-64 shrink-0' : 'w-full'
        )}
      >
        {/* Product Image & Stock Badge */}
        <div className="relative mb-3 flex h-36 w-full items-center justify-center overflow-hidden rounded-xl bg-muted/40 p-2">
          <Image
            src={product.image}
            alt={product.name}
            width={140}
            height={140}
            className="object-contain transition-transform duration-300 group-hover:scale-105"
            unoptimized
          />

          {/* Availability Status Badge */}
          <div className="absolute top-2 left-2">
            {product.isAvailable ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
                <CheckCircle2 className="size-3" />
                Available
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600 dark:bg-rose-500/20 dark:text-rose-300">
                <XCircle className="size-3" />
                Out of Stock
              </span>
            )}
          </div>

          {/* Category Tag */}
          <div className="absolute top-2 right-2">
            <span className="rounded-full bg-background/80 px-2 py-0.5 text-[10px] font-medium text-muted-foreground backdrop-blur-xs">
              {product.category}
            </span>
          </div>
        </div>

        {/* Product Content Details */}
        <div className="flex flex-col gap-1 mb-3">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="text-sm font-bold text-foreground line-clamp-1">
                {product.name}
              </h4>
              <p className="text-xs font-semibold text-violet-600 dark:text-violet-400">
                {product.nameHindi}
              </p>
            </div>
            <div className="text-right">
              <span className="text-base font-extrabold text-foreground">
                ₹{product.price}
              </span>
              <span className="text-[10px] font-medium text-muted-foreground block">
                / {product.unit}
              </span>
            </div>
          </div>

          {/* Store Location */}
          <div className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground mt-1">
            <Store className="size-3 text-amber-500 shrink-0" />
            <span className="line-clamp-1">{product.storeName} ({product.storeLocation})</span>
          </div>
        </div>

        {/* Card Actions */}
        <div className="flex items-center gap-2 pt-2 border-t border-border/40">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onAskAI?.(`क्या ${product.nameHindi} उपलब्ध है और इसकी डिलीवरी मिलेगी?`)}
            className="flex-1 gap-1 text-[11px] font-semibold border-violet-500/30 text-violet-600 hover:bg-violet-500/10 dark:text-violet-300"
          >
            <MessageSquare className="size-3" />
            Ask AI
          </Button>

          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowDetailsModal(true)}
            className="gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
          >
            <Info className="size-3" />
            Details
          </Button>
        </div>
      </div>

      {/* Product Details Modal */}
      {showDetailsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs animate-in fade-in-50">
          <div className="relative w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-start justify-between pb-4 border-b border-border/50">
              <div>
                <h3 className="text-lg font-bold text-foreground">{product.name}</h3>
                <p className="text-sm font-semibold text-violet-600 dark:text-violet-400">{product.nameHindi}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowDetailsModal(false)}
                className="rounded-full"
              >
                ✕
              </Button>
            </div>

            <div className="my-4 flex items-center justify-center rounded-2xl bg-muted/30 p-4">
              <Image
                src={product.image}
                alt={product.name}
                width={180}
                height={180}
                className="object-contain"
                unoptimized
              />
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed mb-4">
              {product.description}
            </p>

            <div className="space-y-2 rounded-xl bg-muted/40 p-3 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Price:</span>
                <span className="font-bold text-foreground">₹{product.price} ({product.unit})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Store:</span>
                <span className="font-medium text-foreground">{product.storeName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Location:</span>
                <span className="font-medium text-foreground">{product.storeLocation}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Availability:</span>
                <span className={product.isAvailable ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold'}>
                  {product.isAvailable ? 'In Stock' : 'Out of Stock'}
                </span>
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground">Quantity:</span>
              <div className="flex items-center gap-3 rounded-lg border border-border px-3 py-1">
                <button
                  suppressHydrationWarning
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="text-muted-foreground hover:text-foreground font-bold"
                >
                  <Minus className="size-3.5" />
                </button>
                <span className="text-xs font-bold w-4 text-center">{quantity}</span>
                <button
                  suppressHydrationWarning
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="text-muted-foreground hover:text-foreground font-bold"
                >
                  <Plus className="size-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-6 flex gap-2">
              <Button
                className="w-full gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold"
                onClick={() => {
                  onAskAI?.(`मुझे ${quantity} ${product.unit} ${product.nameHindi} ऑर्डर करना है`);
                  setShowDetailsModal(false);
                }}
              >
                <Sparkles className="size-4" />
                Ask Vyapar AI to Reserve
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
