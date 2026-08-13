'use client';

import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Mic, 
  MessageSquare, 
  Package, 
  Users, 
  BarChart3, 
  Settings as SettingsIcon, 
  ChevronLeft, 
  ChevronRight, 
  Search, 
  Filter, 
  Plus, 
  CheckCircle2, 
  Clock, 
  Star, 
  TrendingUp, 
  ArrowUpRight, 
  Sparkles, 
  Radio, 
  Store, 
  Database, 
  Sliders, 
  Globe, 
  Zap,
  HelpCircle,
  Eye
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/shadcn/utils';

export function DashboardView() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'voice-agent' | 'conversations' | 'products' | 'customers' | 'analytics' | 'settings'>('overview');
  const [dateFilter, setDateFilter] = useState<'today' | 'week' | 'month'>('today');
  const [selectedTranscript, setSelectedTranscript] = useState<any | null>(null);

  // Mock Dashboard Metric Cards
  const stats = [
    { title: 'Total Conversations', value: '1,482', change: '+18.4%', trend: 'up', icon: MessageSquare, sub: 'Hindi Voice Sessions' },
    { title: 'Active Customers', value: '620', change: '+12.1%', trend: 'up', icon: Users, sub: 'Unique Local Shoppers' },
    { title: 'Products Queried', value: '3,150', change: '+24.5%', trend: 'up', icon: Package, sub: 'Stock & Price Looks' },
    { title: 'AI Resolution Rate', value: '94.2%', change: '+3.8%', trend: 'up', icon: CheckCircle2, sub: 'Without Store Intervention' },
    { title: 'Avg Response Time', value: '480ms', change: '-120ms', trend: 'down', icon: Clock, sub: 'Murf Falcon Sub-second' },
    { title: 'Customer Satisfaction', value: '4.9/5', change: '+0.2', trend: 'up', icon: Star, sub: 'Based on 420 Ratings' },
  ];

  // Mock Conversations Data
  const conversationsList = [
    {
      id: 'CONV-8941',
      customer: 'Rahul Kumar (+91 98351****)',
      time: '10:42 AM Today',
      duration: '45s',
      language: 'Hindi (Devanagari)',
      products: 'Tata Salt 1kg, Aashirvaad Atta 5kg',
      quality: '98%',
      sentiment: 'Positive 😊',
      status: 'Resolved',
      transcript: [
        { sender: 'User', text: 'क्या आपके पास 5 किलो आशीर्वाद आटा और टाटा नमक उपलब्ध है?' },
        { sender: 'Vyapar AI', text: 'जी हाँ! हमारे साकची स्टोर पर आशीर्वाद आटा 5kg ₹245 और टाटा नमक 1kg ₹28 में स्टॉक में उपलब्ध है।' },
      ],
    },
    {
      id: 'CONV-8940',
      customer: 'Sunita Devi (+91 94311****)',
      time: '10:15 AM Today',
      duration: '1m 12s',
      language: 'Hindi (Devanagari)',
      products: 'Everest Garam Masala 100g',
      quality: '95%',
      sentiment: 'Positive 😊',
      status: 'Resolved',
      transcript: [
        { sender: 'User', text: 'एवरेस्ट गरम मसाला की क्या कीमत है?' },
        { sender: 'Vyapar AI', text: 'एवरेस्ट गरम मसाला 100g का पैकेट ₹65 में उपलब्ध है।' },
      ],
    },
    {
      id: 'CONV-8939',
      customer: 'Amit Mahato (+91 97080****)',
      time: '09:50 AM Today',
      duration: '38s',
      language: 'Hindi (Devanagari)',
      products: 'Fortune Sunflower Oil 1L',
      quality: '92%',
      sentiment: 'Neutral 😐',
      status: 'Resolved',
      transcript: [
        { sender: 'User', text: 'फॉर्च्यून सनफ्लावर तेल उपलब्ध है?' },
        { sender: 'Vyapar AI', text: 'जी हाँ, 1 लीटर का पैकेट ₹160 में उपलब्ध है।' },
      ],
    },
  ];

  // Mock Product Management Catalog
  const [productsCatalog, setProductsCatalog] = useState([
    { id: '1', name: 'Tata Salt Iodized', nameHindi: 'टाटा नमक 1kg', price: 28, stock: 'In Stock (120 units)', store: 'Bistupur Branch', category: 'Staples' },
    { id: '2', name: 'Aashirvaad Atta', nameHindi: 'आशीर्वाद आटा 5kg', price: 245, stock: 'In Stock (45 units)', store: 'Sakchi Branch', category: 'Atta & Flours' },
    { id: '3', name: 'Everest Garam Masala', nameHindi: 'एवरेस्ट गरम मसाला 100g', price: 65, stock: 'In Stock (80 units)', store: 'Golmuri Branch', category: 'Spices' },
    { id: '4', name: 'Fortune Sunflower Oil', nameHindi: 'फॉर्च्यून सनफ्लावर तेल 1L', price: 160, stock: 'Low Stock (8 units)', store: 'Bistupur Branch', category: 'Edible Oils' },
  ]);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      
      {/* Sidebar Component */}
      <aside
        className={cn(
          'relative flex flex-col justify-between border-r border-border/60 bg-card p-4 transition-all duration-300 z-20',
          sidebarCollapsed ? 'w-20' : 'w-64'
        )}
      >
        <div>
          {/* Brand Header */}
          <div className="flex items-center justify-between pb-6 border-b border-border/40">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 via-indigo-600 to-blue-500 text-white shadow-md">
                <Radio className="size-5 animate-pulse" />
              </div>
              {!sidebarCollapsed && (
                <div className="flex flex-col">
                  <span className="text-base font-bold text-foreground tracking-tight">Vyapar AI</span>
                  <span className="text-[10px] font-semibold text-violet-600 dark:text-violet-400">Merchant Dashboard</span>
                </div>
              )}
            </div>
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="rounded-lg p-1 text-muted-foreground hover:bg-muted"
            >
              {sidebarCollapsed ? <ChevronRight className="size-5" /> : <ChevronLeft className="size-5" />}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="mt-6 flex flex-col gap-1">
            {[
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'voice-agent', label: 'Voice Assistant', icon: Mic },
              { id: 'conversations', label: 'Conversations', icon: MessageSquare },
              { id: 'products', label: 'Products', icon: Package },
              { id: 'customers', label: 'Customers', icon: Users },
              { id: 'analytics', label: 'Analytics', icon: BarChart3 },
              { id: 'settings', label: 'Settings', icon: SettingsIcon },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all',
                    isActive
                      ? 'bg-violet-600 text-white shadow-md shadow-violet-500/20'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                  title={sidebarCollapsed ? item.label : undefined}
                >
                  <Icon className="size-4 shrink-0" />
                  {!sidebarCollapsed && <span>{item.label}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Merchant Profile at Bottom */}
        <div className="pt-4 border-t border-border/40">
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-violet-500/10 text-violet-600 font-bold dark:bg-violet-500/20 dark:text-violet-300">
              K
            </div>
            {!sidebarCollapsed && (
              <div className="flex flex-col overflow-hidden">
                <span className="text-xs font-bold text-foreground truncate">Kirana Supermart</span>
                <span className="text-[10px] text-muted-foreground">Jamshedpur Branch • Pro</span>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Dashboard Area */}
      <main className="flex-1 overflow-y-auto p-6 md:p-8">
        
        {/* Top Header Controls Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-border/40">
          <div>
            <h1 className="text-2xl font-extrabold text-foreground tracking-tight capitalize">
              {activeTab.replace('-', ' ')}
            </h1>
            <p className="text-xs text-muted-foreground font-medium mt-0.5">
              Vyapar AI Voice Commerce Control Center • Powered by Murf Falcon
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-lg bg-muted p-1 border border-border/50 text-xs font-medium">
              {(['today', 'week', 'month'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setDateFilter(filter)}
                  className={cn(
                    'rounded-md px-3 py-1 capitalize transition-all',
                    dateFilter === filter ? 'bg-background text-foreground shadow-xs font-semibold' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {filter}
                </button>
              ))}
            </div>

            <Button 
              size="sm" 
              onClick={() => setActiveTab('analytics')}
              className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs"
            >
              <BarChart3 className="size-4" />
              <span>Call Analytics (Day 8)</span>
            </Button>

            <Button size="sm" className="gap-1.5 bg-violet-600 hover:bg-violet-700 text-white font-semibold text-xs rounded-xl shadow-xs">
              <Plus className="size-4" />
              <span>Add Product</span>
            </Button>
          </div>
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="mt-6 space-y-8 animate-in fade-in-50">
            
            {/* Stat Cards Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {stats.map((st, idx) => {
                const Icon = st.icon;
                return (
                  <div key={idx} className="rounded-2xl border border-border/60 bg-card p-5 shadow-xs backdrop-blur-md">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{st.title}</span>
                      <div className="p-2 rounded-xl bg-violet-500/10 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300">
                        <Icon className="size-4" />
                      </div>
                    </div>
                    <div className="mt-3 flex items-baseline justify-between">
                      <span className="text-2xl font-extrabold text-foreground">{st.value}</span>
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                        <TrendingUp className="size-3" /> {st.change}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-muted-foreground">{st.sub}</p>
                  </div>
                );
              })}
            </div>

            {/* SVG Charts Section */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              
              {/* Chart 1: Conversations Over Time Line Graph */}
              <div className="rounded-3xl border border-border/60 bg-card p-6 shadow-xs lg:col-span-8">
                <div className="flex items-center justify-between pb-4 border-b border-border/40">
                  <div>
                    <h3 className="text-sm font-bold text-foreground">Conversations Over Time</h3>
                    <p className="text-xs text-muted-foreground">Hourly voice query volume in Hindi</p>
                  </div>
                  <span className="text-xs font-semibold text-violet-600 dark:text-violet-400 bg-violet-500/10 px-2.5 py-1 rounded-full">
                    Peak: 11 AM - 2 PM
                  </span>
                </div>

                <div className="mt-6 h-64 w-full flex items-end justify-between gap-2 pt-8 px-2">
                  {[
                    { hour: '8 AM', val: 40 },
                    { hour: '9 AM', val: 75 },
                    { hour: '10 AM', val: 120 },
                    { hour: '11 AM', val: 185 },
                    { hour: '12 PM', val: 210 },
                    { hour: '1 PM', val: 195 },
                    { hour: '2 PM', val: 160 },
                    { hour: '3 PM', val: 130 },
                    { hour: '4 PM', val: 170 },
                    { hour: '5 PM', val: 200 },
                  ].map((pt, i) => (
                    <div key={i} className="flex flex-col items-center gap-2 flex-1 group">
                      <div className="relative w-full flex justify-center items-end h-48 bg-muted/30 rounded-lg overflow-hidden">
                        <div
                          className="w-full max-w-[28px] rounded-t-md bg-gradient-to-t from-violet-600 to-indigo-500 transition-all duration-500 group-hover:bg-violet-400"
                          style={{ height: `${(pt.val / 220) * 100}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-semibold text-muted-foreground">{pt.hour}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Chart 2: Category Breakdown Donut / Pie Representation */}
              <div className="rounded-3xl border border-border/60 bg-card p-6 shadow-xs lg:col-span-4">
                <h3 className="text-sm font-bold text-foreground pb-4 border-b border-border/40">Query Intent Breakdown</h3>
                <div className="mt-6 flex flex-col gap-4">
                  {[
                    { label: 'Stock Availability', pct: '42%', color: 'bg-violet-600' },
                    { label: 'Price Inquiry', pct: '31%', color: 'bg-indigo-500' },
                    { label: 'Product Recommendation', pct: '18%', color: 'bg-emerald-500' },
                    { label: 'Store Distance / Hours', pct: '9%', color: 'bg-amber-500' },
                  ].map((cat, idx) => (
                    <div key={idx} className="flex flex-col gap-1.5">
                      <div className="flex justify-between text-xs font-semibold text-foreground">
                        <span>{cat.label}</span>
                        <span>{cat.pct}</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
                        <div className={`h-full ${cat.color} rounded-full`} style={{ width: cat.pct }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: VOICE ASSISTANT SETTINGS & TESTER */}
        {activeTab === 'voice-agent' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 animate-in fade-in-50">
            <div className="rounded-3xl border border-border/60 bg-card p-6 shadow-xs lg:col-span-7">
              <h3 className="text-base font-bold text-foreground pb-3 border-b border-border/40">Murf Falcon Voice Config</h3>
              
              <div className="mt-6 space-y-4 text-xs font-medium">
                <div>
                  <label className="block text-foreground font-semibold mb-1">Voice Selection</label>
                  <select className="w-full rounded-xl border border-border bg-background p-2.5 text-xs text-foreground font-semibold">
                    <option>hi-IN-karan (Male • Warm Expressive Hindi)</option>
                    <option>hi-IN-aditi (Female • Clear Commerce Hindi)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-foreground font-semibold mb-1">Speech Speed</label>
                  <input type="range" min="0.8" max="1.3" step="0.05" defaultValue="1.0" className="w-full accent-violet-600" />
                </div>

                <div>
                  <label className="block text-foreground font-semibold mb-1">System Prompt (Instructions)</label>
                  <textarea
                    rows={6}
                    defaultValue="You are Vyapar AI, a friendly local commerce assistant helping customers discover and buy products from nearby shops in Hindi using Devanagari script."
                    className="w-full rounded-xl border border-border bg-background p-3 text-xs text-foreground font-mono"
                  />
                </div>

                <Button className="bg-violet-600 hover:bg-violet-700 text-white font-semibold text-xs rounded-xl">
                  Save Voice Configuration
                </Button>
              </div>
            </div>

            <div className="rounded-3xl border border-border/60 bg-card p-6 shadow-xs lg:col-span-5 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-foreground pb-3 border-b border-border/40">Murf Falcon Status</h3>
                <div className="mt-4 space-y-3 text-xs">
                  <div className="flex justify-between p-3 rounded-xl bg-muted/40">
                    <span className="text-muted-foreground">Engine Status:</span>
                    <span className="text-emerald-600 font-bold">● Active & Streaming</span>
                  </div>
                  <div className="flex justify-between p-3 rounded-xl bg-muted/40">
                    <span className="text-muted-foreground">Average Latency:</span>
                    <span className="font-bold text-foreground">380 ms</span>
                  </div>
                  <div className="flex justify-between p-3 rounded-xl bg-muted/40">
                    <span className="text-muted-foreground">LiveKit Transport:</span>
                    <span className="font-bold text-foreground">WebRTC Connected</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CONVERSATIONS LOG TABLE */}
        {activeTab === 'conversations' && (
          <div className="mt-6 rounded-3xl border border-border/60 bg-card p-6 shadow-xs animate-in fade-in-50">
            <div className="flex items-center justify-between pb-4 border-b border-border/40">
              <h3 className="text-sm font-bold text-foreground">Recent Voice Conversations</h3>
              <span className="text-xs text-muted-foreground font-semibold">Showing 3 of 1,482 sessions</span>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border/50 text-muted-foreground font-semibold">
                    <th className="py-3 px-2">ID</th>
                    <th className="py-3 px-2">Customer</th>
                    <th className="py-3 px-2">Time</th>
                    <th className="py-3 px-2">Duration</th>
                    <th className="py-3 px-2">Products Mentioned</th>
                    <th className="py-3 px-2">Quality</th>
                    <th className="py-3 px-2">Status</th>
                    <th className="py-3 px-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40 font-medium">
                  {conversationsList.map((row) => (
                    <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                      <td className="py-3 px-2 font-mono font-bold text-violet-600 dark:text-violet-400">{row.id}</td>
                      <td className="py-3 px-2 text-foreground font-semibold">{row.customer}</td>
                      <td className="py-3 px-2 text-muted-foreground">{row.time}</td>
                      <td className="py-3 px-2 text-muted-foreground">{row.duration}</td>
                      <td className="py-3 px-2 text-foreground">{row.products}</td>
                      <td className="py-3 px-2 text-emerald-600 font-bold">{row.quality}</td>
                      <td className="py-3 px-2">
                        <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
                          {row.status}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-right">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setSelectedTranscript(row)}
                          className="gap-1 text-xs text-violet-600 hover:text-violet-700"
                        >
                          <Eye className="size-3.5" /> View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: PRODUCTS CATALOG MANAGER */}
        {activeTab === 'products' && (
          <div className="mt-6 rounded-3xl border border-border/60 bg-card p-6 shadow-xs animate-in fade-in-50">
            <div className="flex items-center justify-between pb-4 border-b border-border/40">
              <h3 className="text-sm font-bold text-foreground">Local Merchant Catalog</h3>
              <Button size="sm" className="bg-violet-600 text-white font-semibold text-xs rounded-xl">
                + Add New Stock
              </Button>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border/50 text-muted-foreground font-semibold">
                    <th className="py-3 px-2">Product Name</th>
                    <th className="py-3 px-2">Hindi Name</th>
                    <th className="py-3 px-2">Price</th>
                    <th className="py-3 px-2">Stock Availability</th>
                    <th className="py-3 px-2">Store Branch</th>
                    <th className="py-3 px-2">Category</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40 font-medium">
                  {productsCatalog.map((prod) => (
                    <tr key={prod.id} className="hover:bg-muted/30">
                      <td className="py-3 px-2 font-bold text-foreground">{prod.name}</td>
                      <td className="py-3 px-2 text-violet-600 font-semibold dark:text-violet-400">{prod.nameHindi}</td>
                      <td className="py-3 px-2 font-extrabold text-foreground">₹{prod.price}</td>
                      <td className="py-3 px-2 text-emerald-600 font-bold">{prod.stock}</td>
                      <td className="py-3 px-2 text-muted-foreground">{prod.store}</td>
                      <td className="py-3 px-2 text-muted-foreground">{prod.category}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 6: DAY 8 CALL ANALYTICS DASHBOARD EMBEDDED */}
        {activeTab === 'analytics' && (
          <div className="mt-6 rounded-3xl border border-border/60 bg-card overflow-hidden shadow-xl animate-in fade-in-50">
            <iframe
              src="http://localhost:8080"
              className="w-full h-[820px] border-0 rounded-3xl"
              title="Day 8 Call Analytics Dashboard"
            />
          </div>
        )}

        {/* TAB 5, 7 Placeholders (Customers, Settings) */}
        {(activeTab === 'customers' || activeTab === 'settings') && (
          <div className="mt-6 rounded-3xl border border-border/60 bg-card p-12 text-center shadow-xs animate-in fade-in-50">
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-600 mb-3">
              <Sparkles className="size-6" />
            </div>
            <h3 className="text-lg font-bold text-foreground capitalize">{activeTab} Management Panel</h3>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-1">
              Production configuration live data connected via LiveKit & Murf Falcon APIs.
            </p>
          </div>
        )}

      </main>

      {/* Transcript View Modal */}
      {selectedTranscript && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-border/40">
              <div>
                <h3 className="text-sm font-bold text-foreground">Conversation {selectedTranscript.id}</h3>
                <p className="text-xs text-muted-foreground">{selectedTranscript.customer}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setSelectedTranscript(null)}>✕</Button>
            </div>
            <div className="my-4 space-y-3 max-h-64 overflow-y-auto p-2">
              {selectedTranscript.transcript.map((m: any, idx: number) => (
                <div key={idx} className={cn('p-3 rounded-2xl text-xs font-medium', m.sender === 'User' ? 'bg-violet-600 text-white' : 'bg-muted text-foreground')}>
                  <span className="block text-[10px] opacity-75 font-bold mb-0.5">{m.sender}:</span>
                  {m.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
