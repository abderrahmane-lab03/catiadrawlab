/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect } from 'react';
import { 
  Library, 
  Search, 
  Play, 
  Download, 
  ArrowLeft, 
  Clock, 
  FileText, 
  Settings, 
  Youtube,
  Github,
  Monitor,
  Menu,
  X,
  ChevronRight,
  Filter,
  HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DRAWINGS, CATEGORIES } from './data';
import { Drawing, Difficulty } from './types';
import { LazyImage } from './components/LazyImage';
import { LazyCard } from './components/LazyCard';
import { EmptyState } from './components/EmptyState';
import { OnboardingTutorial, useTutorial } from './components/OnboardingTutorial';
import { LoadingSpinner } from './components/LoadingStates';
import {
  MagneticButton,
  RippleButton
} from './components/MicroInteractions';

export default function App() {
  const [selectedDrawingId, setSelectedDrawingId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | 'All'>('All');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareFormData, setShareFormData] = useState({ name: '', email: '', modelName: '', description: '' });
  const [shareFormSubmitting, setShareFormSubmitting] = useState(false);
  const [shareFormSuccess, setShareFormSuccess] = useState(false);

  const [hoveredNav, setHoveredNav] = useState<string | null>(null);

  // Tutorial management
  const {
    isTutorialOpen,
    showTutorial,
    hideTutorial,
    completeTutorial
  } = useTutorial();

  // Register service worker for offline caching
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      const onLoad = () => {
        navigator.serviceWorker.register('/sw.js')
          .then((registration) => {
            console.log('SW registered: ', registration);

            registration.addEventListener('updatefound', () => {
              const newWorker = registration.installing;
              if (newWorker) {
                newWorker.addEventListener('statechange', () => {
                  if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                    if (confirm('New content is available! Reload to get the latest version?')) {
                      window.location.reload();
                    }
                  }
                });
              }
            });
          })
          .catch((registrationError) => {
            console.log('SW registration failed: ', registrationError);
          });
      };

      window.addEventListener('load', onLoad);
      return () => window.removeEventListener('load', onLoad);
    }
  }, []);

  useEffect(() => {
    if (selectedDrawingId) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [selectedDrawingId]);

  // Add keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && selectedDrawingId) {
        setSelectedDrawingId(null);
      }
      if (event.key === 'Escape' && shareModalOpen) {
        setShareModalOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedDrawingId, shareModalOpen]);

  // Handle share form submission
  const handleShareSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setShareFormSubmitting(true);

    try {
      // Send email via FormSubmit
      const formData = new FormData();
      formData.append('name', shareFormData.name);
      formData.append('email', shareFormData.email);
      formData.append('modelName', shareFormData.modelName);
      formData.append('description', shareFormData.description);
      formData.append('_subject', `New Model Submission from ${shareFormData.name}`);
      formData.append('_captcha', 'false');

      const response = await fetch('https://formsubmit.co/catiadrawlab@gmail.com', {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        setShareFormSuccess(true);
        setShareFormData({ name: '', email: '', modelName: '', description: '' });
        setTimeout(() => {
          setShareModalOpen(false);
          setShareFormSuccess(false);
        }, 2000);
      } else {
        alert('Failed to submit form. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      alert('Error submitting form. Please try again.');
    } finally {
      setShareFormSubmitting(false);
    }
  };

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 100); // Reduced delay for faster response

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const downloadFile = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(objectUrl);
    } catch (error) {
      console.error('Download failed', error);
      window.location.href = url;
    }
  };

  const scrollTo = (elementId: string) => {
    if (selectedDrawingId) {
      setSelectedDrawingId(null);
      // Wait for exit animation (300ms) plus a small buffer before scrolling
      setTimeout(() => {
        const el = document.getElementById(elementId);
        if (el) {
          const yOffset = -120; // Offset for floating nav and padding
          const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }, 350);
    } else {
      const el = document.getElementById(elementId);
      if (el) {
        const yOffset = -120;
        const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }
  };

  const navItems = [
    { name: 'Home', action: () => { setSelectedDrawingId(null); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
    { name: 'Library', action: () => scrollTo('drawing-grid-start') },
    { name: 'Categories', action: () => scrollTo('categories-section') }
  ];

  const selectedDrawing = useMemo(() => 
    DRAWINGS.find(d => d.id === selectedDrawingId)
  , [selectedDrawingId]);

  const filteredDrawings = useMemo(() => {
    return DRAWINGS.filter(d => {
      const matchCategory = activeCategory === 'All' || d.category === activeCategory;
      const matchDifficulty = selectedDifficulty === 'All' || d.difficulty === selectedDifficulty;
      const matchSearch = d.name.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) || 
                          d.category.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
                          d.description.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
                          d.tools.some(tool => tool.toLowerCase().includes(debouncedSearchQuery.toLowerCase()));
      return matchCategory && matchDifficulty && matchSearch;
    });
  }, [activeCategory, selectedDifficulty, debouncedSearchQuery]);

  const isSearching = searchQuery !== debouncedSearchQuery;

  return (
    <div className="min-h-screen blueprint-bg">
      {/* Dynamic Floating Navigation */}
      <div className="fixed top-6 inset-x-0 z-50 px-4 pointer-events-none">
        <nav className="max-w-3xl mx-auto pointer-events-auto">
          <motion.div 
            className="flex items-center p-1.5 bg-slate-950/80 backdrop-blur-xl border border-white/10 rounded-full shadow-2xl shadow-blue-500/10"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
          >
            {/* Brand Logo inside Nav */}
            <div 
              className="px-5 py-2.5 cursor-pointer flex items-center gap-2.5 border-r border-white/5" 
              onClick={() => { setSelectedDrawingId(null); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            >
              <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
                <Settings className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-base font-black tracking-tighter text-white uppercase italic">C<span className="text-blue-500">DB</span></span>
            </div>

            {/* Tutorial Button */}
            <MagneticButton
              onClick={showTutorial}
              className="px-3 py-2.5 text-slate-400 hover:text-white transition-colors"
            >
              <HelpCircle className="w-5 h-5" />
            </MagneticButton>

            {/* Nav Items - Desktop */}
            <div className="hidden md:flex items-center justify-center flex-1 gap-2">
              {navItems.map((item) => (
                <button
                  key={item.name}
                  onClick={item.action}
                  onMouseEnter={() => setHoveredNav(item.name)}
                  onMouseLeave={() => setHoveredNav(null)}
                  className="relative px-6 py-3 text-xs font-black uppercase tracking-[0.25em] text-slate-400 hover:text-white transition-colors duration-300 z-10"
                >
                  {item.name}
                  {hoveredNav === item.name && (
                    <motion.div
                      layoutId="nav-glow"
                      className="absolute inset-0 bg-blue-600/10 border border-blue-500/20 rounded-full -z-10"
                      transition={{ type: "spring", bounce: 0.1, duration: 0.4 }}
                    />
                  )}
                </button>
              ))}
            </div>

            {/* Mobile Menu Toggle */}
            <div className="md:hidden flex-1 flex items-center justify-end pr-2">
              <button 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-slate-400 hover:text-white transition-colors"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </motion.div>

          {/* Mobile Navigation Dropdown */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-full left-4 right-4 mt-2 p-2 bg-slate-950/95 backdrop-blur-2xl border border-white/10 rounded-2xl md:hidden overflow-hidden"
              >
                {navItems.map((item) => (
                  <button
                    key={item.name}
                    onClick={() => {
                      item.action();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all"
                  >
                    {item.name}
                    <ChevronRight className="w-4 h-4 text-blue-500" />
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </div>

      {/* Floating Back Button - Only visible when viewing drawing details */}
      <AnimatePresence>
        {selectedDrawingId && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, x: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.8, x: 20 }}
            className="fixed top-20 right-6 z-40"
          >
            <button
              onClick={() => setSelectedDrawingId(null)}
              className="flex items-center gap-3 bg-blue-600/90 backdrop-blur-xl border border-blue-500/50 rounded-full px-5 py-3 text-white hover:bg-blue-500 hover:border-blue-400 shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 transition-all duration-300 group animate-pulse hover:animate-none ring-2 ring-blue-500/20 hover:ring-blue-400/40"
              title="Back to Library (Esc)"
            >
              <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              <span className="text-sm font-semibold hidden sm:inline">Back to Library</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="pt-16">
        <AnimatePresence mode="wait">
          {!selectedDrawingId ? (
            <motion.div
              key="library"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Hero Section */}
              <section className="relative pt-20 pb-20 overflow-hidden border-b border-slate-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="max-w-2xl"
                  >
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold mb-6">
                      <Monitor className="w-3 h-3" />
                      PROFESSIONAL CAD REFERENCE
                    </div>
                    <h1 className="text-5xl md:text-6xl font-bold text-white tracking-tight mb-6">
                      CATIA Technical <br />
                      <span className="text-blue-500">Drawing Library</span>
                    </h1>
                    <p className="text-xl text-slate-400 mb-10 leading-relaxed">
                      Practice mechanical modeling with real engineering drawings and step-by-step video tutorials. Professional CAD library for engineers.
                    </p>
                    <div className="flex flex-wrap gap-4">
                      <button 
                        onClick={() => scrollTo('drawing-grid-start')}
                        className="tech-button-primary scale-110"
                      >
                        <Library className="w-5 h-5" />
                        Browse Drawings
                      </button>
                      <button 
                        onClick={() => window.open('https://www.youtube.com/channel/UCh5shRiawrHhkaCw4gw0d3g', '_blank')}
                        className="tech-button-secondary scale-110"
                      >
                        <Play className="w-5 h-5 text-blue-500" />
                        Watch Intro
                      </button>
                    </div>
                  </motion.div>
                </div>
                
                {/* Abstract CAD elements */}
                <div className="absolute right-0 top-1/2 -translate-y-1/2 opacity-20 pointer-events-none hidden lg:block">
                  <div className="w-[800px] h-[600px] border border-blue-500/20 rounded-full rotate-12 blur-[100px] bg-blue-500/5"></div>
                </div>
              </section>

              {/* Filter & Grid Section */}
              <section id="grid" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                {/* Mobile Filter Toggle */}
                <div className="lg:hidden mb-10 flex justify-center">
                  <button 
                    onClick={() => setFiltersOpen(!filtersOpen)}
                    className="flex items-center gap-3 bg-blue-600/10 border border-blue-500/30 px-8 py-3 rounded-full text-sm font-bold text-blue-500 active:scale-95 transition-all shadow-lg shadow-blue-500/5 uppercase tracking-widest"
                  >
                    <Filter className="w-4 h-4" />
                    {filtersOpen ? 'Hide Filters' : 'Show Filters & Search'}
                  </button>
                </div>

                <div className="flex flex-col lg:flex-row gap-12">
                  {/* Sidebar Filters */}
                  <aside className={`w-full lg:w-64 space-y-10 ${filtersOpen ? 'block animate-in fade-in slide-in-from-top-2 duration-300' : 'hidden lg:block'}`} data-tutorial="filters">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Search</h3>
                      <div className="relative">
                        <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${searchQuery !== debouncedSearchQuery ? 'text-blue-400 animate-pulse' : 'text-slate-500'}`} />
                        <input 
                          type="text" 
                          placeholder="Search parts..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-md py-2 pl-10 pr-10 text-sm focus:border-blue-500 outline-none transition-colors"
                          data-tutorial="search"
                        />
                        {searchQuery && (
                          <button
                            onClick={() => setSearchQuery('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 hover:text-slate-300 transition-colors"
                            title="Clear search"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                        {searchQuery !== debouncedSearchQuery && (
                          <div className="absolute right-3 top-1/2 -translate-y-1/2">
                            <div className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div id="categories-section">
                      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Categories</h3>
                      <div className="space-y-1">
                        {CATEGORIES.slice(0, 8).map((cat) => (
                          <RippleButton
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`w-full text-left px-3 py-2 rounded-md text-sm transition-all flex items-center justify-between group ${
                              activeCategory === cat ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                            }`}
                          >
                            {cat}
                            <ChevronRight className={`w-4 h-4 transition-transform group-hover:translate-x-1 ${activeCategory === cat ? 'opacity-100' : 'opacity-0'}`} />
                          </RippleButton>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Difficulty</h3>
                      <div className="flex flex-wrap gap-2">
                        {['All', 'Beginner', 'Intermediate', 'Advanced'].map((level) => (
                          <RippleButton
                            key={level}
                            onClick={() => setSelectedDifficulty(level as Difficulty | 'All')}
                            className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-all ${
                              selectedDifficulty === level
                                ? 'bg-blue-600/10 border-blue-600 text-blue-500'
                                : 'border-slate-800 text-slate-500 hover:border-slate-600'
                            }`}
                          >
                            {level}
                          </RippleButton>
                        ))}
                      </div>
                    </div>
                  </aside>

                  {/* Drawing Grid */}
                  <div className="flex-1" id="drawing-grid-start">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
                      <div>
                        <h2 className="text-2xl font-bold text-white">Technical Drawings</h2>
                        <p className="text-sm text-slate-500 mt-1">Browse the library, filter by category, and open any drawing for details.</p>
                      </div>

                      <div className="flex flex-col sm:flex-row items-center gap-3">
                        {isSearching ? (
                          <div className="flex items-center gap-3 rounded-full bg-slate-900/80 border border-slate-700 px-4 py-2">
                            <LoadingSpinner size="sm" color="blue" />
                            <span className="text-sm text-slate-300">Searching for "{searchQuery}"...</span>
                          </div>
                        ) : (
                          <div className="rounded-full bg-slate-900/80 border border-slate-700 px-4 py-2 text-sm text-slate-400">
                            {filteredDrawings.length} Drawings Found
                          </div>
                        )}
                      </div>
                    </div>

                    {isSearching ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6" data-tutorial="cards">
                        {Array.from({ length: 6 }).map((_, skeletonIndex) => (
                          <div key={skeletonIndex} className="glass-card h-full overflow-hidden rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
                            <div className="aspect-[16/10] rounded-3xl bg-slate-800 mb-5 animate-pulse"></div>
                            <div className="space-y-4">
                              <div className="h-4 rounded-full bg-slate-800 w-3/4 animate-pulse"></div>
                              <div className="h-3 rounded-full bg-slate-800 w-1/2 animate-pulse"></div>
                              <div className="h-3 rounded-full bg-slate-800 w-full animate-pulse"></div>
                              <div className="h-10 rounded-2xl bg-slate-800 w-full animate-pulse"></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : filteredDrawings.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6" data-tutorial="cards">
                        {filteredDrawings.map((drawing, index) => (
                          <LazyCard
                            key={drawing.id}
                            delay={index}
                            className={`glass-card group h-full flex flex-col relative overflow-hidden ${drawing.isComingSoon ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}`}
                            onMouseMove={(e) => {
                              const rect = e.currentTarget.getBoundingClientRect();
                              const x = e.clientX - rect.left;
                              const y = e.clientY - rect.top;
                              e.currentTarget.style.setProperty("--mouse-x", `${x}px`);
                              e.currentTarget.style.setProperty("--mouse-y", `${y}px`);
                            }}
                            onClick={() => !drawing.isComingSoon && setSelectedDrawingId(drawing.id)}
                          >
                            {/* Interactive Glow Effect */}
                            {!drawing.isComingSoon && (
                              <motion.div 
                                className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
                                style={{
                                  background: 'radial-gradient(600px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(59, 130, 246, 0.06), transparent 40%)'
                                }}
                              />
                            )}

                            {drawing.isComingSoon && (
                              <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none p-4">
                                <div className="bg-blue-600/90 text-[10px] font-bold text-white px-3 py-1.5 rounded border border-blue-400/50 shadow-xl shadow-blue-900/40 tracking-[0.2em] uppercase backdrop-blur-sm">
                                  Coming Soon
                                </div>
                                <div className="absolute top-0 right-0">
                                  <div className="bg-blue-600 text-[9px] font-black text-white px-8 py-1 rotate-45 translate-x-6 translate-y-2 shadow-lg tracking-widest uppercase">
                                    Locked
                                  </div>
                                </div>
                              </div>
                            )}

                            <div className="aspect-[16/10] overflow-hidden relative border-b border-slate-800">
                              <LazyImage
                                src={drawing.image}
                                alt={drawing.name}
                                className={`w-full h-full object-cover grayscale brightness-90 transition-all duration-700 ease-out ${
                                  drawing.isComingSoon
                                    ? 'blur-lg scale-110 opacity-40'
                                    : 'group-hover:grayscale-0 group-hover:scale-110 group-hover:brightness-100'
                                }`}
                              />
                              <div className={`absolute inset-0 transition-opacity pointer-events-none ${drawing.isComingSoon ? 'bg-slate-950/40' : 'bg-blue-600/5 opacity-0 group-hover:opacity-100'}`} />

                              <div className="absolute top-4 left-4 flex gap-2">
                                <span className={`px-2 py-1 rounded text-[10px] font-bold tracking-widest uppercase ${
                                  drawing.difficulty === 'Beginner' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                                  drawing.difficulty === 'Intermediate' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                                  'bg-red-500/20 text-red-400 border border-red-500/30'
                                }`}>
                                  {drawing.difficulty}
                                </span>
                              </div>

                              <div className="absolute bottom-3 left-4">
                                <span className="text-[10px] font-mono text-slate-500 bg-slate-950/80 px-2 py-0.5 rounded border border-slate-800 uppercase tracking-tighter">
                                  REF-{drawing.id.substring(0, 3).toUpperCase()}-{index + 101}
                                </span>
                              </div>

                              {/* Download Buttons - Overlay on Image */}
                              {!drawing.isComingSoon && (
                                <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 backdrop-blur-[2px] z-10" data-tutorial="downloads">
                                  <a
                                    href={drawing.catPartUrl}
                                    download
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      e.preventDefault();
                                      downloadFile(drawing.catPartUrl, `${drawing.id}.CATPart`);
                                    }}
                                    title="Download .CATPart"
                                    className="flex items-center gap-2 text-[10px] font-black uppercase bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-full border border-blue-400/30 transition-all shadow-xl shadow-blue-900/40 translate-y-4 group-hover:translate-y-0 duration-300"
                                  >
                                    <Download className="w-3.5 h-3.5" /> CATPart
                                  </a>
                                  <a
                                    href={drawing.downloadUrl}
                                    download
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      e.preventDefault();
                                      downloadFile(drawing.downloadUrl, `${drawing.id}.jpg`);
                                    }}
                                    title="Download blueprint"
                                    className="flex items-center gap-2 text-[10px] font-black uppercase bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-full border border-slate-700 hover:border-slate-600 transition-all shadow-xl translate-y-4 group-hover:translate-y-0 duration-300 delay-75"
                                  >
                                    <FileText className="w-3.5 h-3.5" /> Blueprint
                                  </a>
                                </div>
                              )}
                            </div>
                            <div className="p-5 flex-1 flex flex-col">
                              <div className="flex justify-between items-start mb-2">
                                <h3 className={`text-lg font-bold text-white transition-colors uppercase tracking-tight ${!drawing.isComingSoon && 'group-hover:text-blue-400'}`}>{drawing.name}</h3>
                                <div className="flex items-center gap-1 text-slate-500 text-xs font-mono">
                                  <Clock className="w-3 h-3" />
                                  {drawing.time}
                                </div>
                              </div>
                              <p className="text-sm text-slate-400 line-clamp-2 mb-4 leading-snug">{drawing.description}</p>

                                <div className="mt-auto relative pt-4 border-t border-slate-800">
                                {/* Regular tags (visible when not hovered) */}
                                <div className="flex items-center justify-between transition-all duration-300">
                                  <div className="flex flex-wrap gap-1">
                                    {drawing.tools.slice(0, 2).map(tool => (
                                      <span key={tool} className="text-[9px] bg-slate-800/50 text-slate-500 px-1.5 py-0.5 rounded font-medium border border-slate-700/50">{tool}</span>
                                    ))}
                                  </div>
                                  {!drawing.isComingSoon ? (
                                    <div className="flex items-center gap-1 text-blue-500 text-[10px] font-bold uppercase tracking-widest group-hover:translate-x-1 transition-transform">
                                      Open <ChevronRight className="w-3 h-3" />
                                    </div>
                                  ) : (
                                    <div className="text-slate-700 text-[10px] font-bold uppercase tracking-widest">
                                      Locked
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </LazyCard>
                        ))}
                      </div>
                    ) : (
                      <EmptyState
                        type={
                          debouncedSearchQuery && filteredDrawings.length === 0
                            ? 'no-results'
                            : activeCategory !== 'All' && DRAWINGS.filter(d => d.category === activeCategory).length === 0
                            ? 'no-category'
                            : selectedDifficulty !== 'All' && DRAWINGS.filter(d => d.difficulty === selectedDifficulty).length === 0
                            ? 'no-difficulty'
                            : 'no-results'
                        }
                        searchQuery={debouncedSearchQuery}
                        activeCategory={activeCategory}
                        selectedDifficulty={selectedDifficulty}
                        onResetFilters={() => {
                          setActiveCategory('All');
                          setSelectedDifficulty('All');
                          setSearchQuery('');
                        }}
                        onClearSearch={() => setSearchQuery('')}
                      />
                    )}
                  </div>
                </div>
              </section>
            </motion.div>
          ) : (
            <motion.div
              key="detail"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
            >
              <button 
                onClick={() => setSelectedDrawingId(null)}
                className="flex items-center gap-2 text-slate-400 hover:text-white mb-8 group transition-colors"
                title="Back to Library (or press Esc)"
              >
                <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                Back to Library
              </button>

              {selectedDrawing && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                  {/* Left content: Video and Drawing */}
                  <div className="lg:col-span-2 space-y-6 md:space-y-10">
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="px-3 py-1 rounded bg-blue-600/10 border border-blue-500/20 text-blue-500 text-[10px] md:text-xs font-bold tracking-widest uppercase">
                          {selectedDrawing.difficulty}
                        </span>
                        <span className="text-slate-500 text-[10px] md:text-sm font-mono tracking-wider">{selectedDrawing.category.toUpperCase()}</span>
                      </div>
                      <h1 className="text-3xl md:text-5xl font-black text-white tracking-tighter uppercase">{selectedDrawing.name}</h1>
                    </div>

                    {/* Tutorial Video or Coming Soon */}
                    {(!selectedDrawing.videoUrl || selectedDrawing.isComingSoon) ? (
                      <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-950 border border-slate-800 shadow-2xl flex items-center justify-center text-center p-8">
                        <div className="space-y-4">
                          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-600/15 text-blue-300 text-xs uppercase tracking-[0.3em] font-bold">
                            Coming Soon
                          </span>
                          <h2 className="text-xl font-bold text-white">Tutorial arriving soon</h2>
                          <p className="text-slate-400 leading-relaxed">
                            This part is still being prepared. Check back later for the full step-by-step CATIA tutorial.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl">
                        <iframe 
                          className="absolute inset-0 w-full h-full"
                          src={selectedDrawing.videoUrl} 
                          title="YouTube video player" 
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                          allowFullScreen
                        ></iframe>
                      </div>
                    )}

                    {/* Description & Tools */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                      <div className="space-y-4">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                          <FileText className="w-5 h-5 text-blue-500" />
                          About this exercise
                        </h3>
                        <p className="text-slate-400 leading-relaxed italic">{selectedDrawing.description}</p>
                      </div>
                      <div className="space-y-4">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                          <Settings className="w-5 h-5 text-blue-500" />
                          Modeling Tools
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {selectedDrawing.tools.map(tool => (
                            <span key={tool} className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded text-sm text-slate-300 font-mono">{tool}</span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Technical Drawing Reference */}
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xl font-bold text-white uppercase tracking-wider">Technical Drawing Sheet</h3>
                        <div className="flex gap-4">
                          <a 
                            href={selectedDrawing.downloadUrl}
                            download
                            onClick={(e) => {
                              e.preventDefault();
                              downloadFile(selectedDrawing.downloadUrl, `${selectedDrawing.id}.jpg`);
                            }}
                            className="tech-button-secondary py-1 text-xs px-3 no-underline inline-flex items-center gap-2"
                          >
                            <Download className="w-3 h-3" />
                            Blueprint
                          </a>
                        </div>
                      </div>
                      <div className="bg-white rounded-lg p-1 group relative overflow-hidden">
                        <img 
                          src={selectedDrawing.image} 
                          alt="Blueprint" 
                          referrerPolicy="no-referrer"
                          className="w-full rounded-lg shadow-inner grayscale contrast-125 transition-all group-hover:grayscale-0"
                        />
                        <div className="absolute inset-0 bg-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                           <span className="bg-slate-950/80 px-4 py-2 rounded-full border border-blue-500/50 text-white text-sm font-bold">FOCUS VIEW</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sidebar stats & downloads */}
                  <aside className="space-y-8">
                    <div className="glass-card p-6 rounded-xl space-y-6 border-blue-500/20">
                      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-4">Technical Specifications</h3>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                          <div className="text-[10px] text-slate-500 font-bold uppercase mb-1">Estimated Time</div>
                          <div className="text-lg font-bold text-white">{selectedDrawing.time}</div>
                        </div>
                        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                          <div className="text-[10px] text-slate-500 font-bold uppercase mb-1">Complexity</div>
                          <div className="text-lg font-bold text-white">{selectedDrawing.difficulty}</div>
                        </div>
                      </div>

                      <div className="space-y-3 pt-4">
                        <a 
                          href={selectedDrawing.catPartUrl}
                          download
                          onClick={(e) => {
                            e.preventDefault();
                            downloadFile(selectedDrawing.catPartUrl, `${selectedDrawing.id}.CATPart`);
                          }}
                          className="w-full tech-button-primary scale-100 py-3 text-base no-underline flex items-center justify-center gap-3"
                        >
                          <Download className="w-5 h-5" />
                          Download .CATPart
                        </a>
                        <a 
                          href={selectedDrawing.downloadUrl}
                          download
                          onClick={(e) => {
                            e.preventDefault();
                            downloadFile(selectedDrawing.downloadUrl, `${selectedDrawing.id}.jpg`);
                          }}
                          className="w-full tech-button-secondary scale-100 py-3 text-base no-underline flex items-center justify-center gap-3"
                        >
                          <FileText className="w-5 h-5" />
                          Download Blueprint
                        </a>
                      </div>

                      <div className="pt-6 border-t border-slate-800">
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Related Drawings</h4>
                        <div className="space-y-4">
                          {DRAWINGS.filter(d => d.category === selectedDrawing.category && d.id !== selectedDrawing.id).slice(0, 2).map(d => (
                             <div 
                              key={d.id} 
                              onClick={() => { setSelectedDrawingId(d.id); window.scrollTo(0,0); }}
                              className="flex gap-3 group cursor-pointer"
                             >
                               <div className="w-20 aspect-square rounded overflow-hidden flex-shrink-0 border border-slate-800">
                                 <img src={d.image} alt="" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" referrerPolicy="no-referrer" />
                               </div>
                               <div>
                                 <h5 className="text-sm font-bold text-slate-300 group-hover:text-blue-400 truncate w-32">{d.name}</h5>
                                 <p className="text-[10px] text-slate-500 uppercase mt-1">{d.difficulty}</p>
                               </div>
                             </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="glass-card p-6 rounded-xl block">
                       <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Support the Creator</h3>
                       <p className="text-sm text-slate-500 mb-4 leading-relaxed">Enjoying these tutorials? Consider subscribing to our YouTube channel for weekly CAD exercises.</p>
                       <button className="w-full bg-[#FF0000] hover:bg-[#CC0000] text-white tech-button-base py-2 transition-colors">
                         <Youtube className="w-5 h-5" />
                         Subscribe 1.2k
                       </button>
                    </div>
                  </aside>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-800 py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
            <div className="sm:col-span-2 lg:col-span-2">
              <div className="flex items-center gap-2 mb-6">
                <Settings className="w-6 h-6 text-blue-600" />
                <span className="text-2xl font-bold tracking-tighter text-white uppercase">CATIA<span className="text-blue-500">DB</span></span>
              </div>
              <p className="text-slate-400 max-w-sm mb-8 text-sm leading-relaxed">
                The world's premier technical drawing library for mechanical engineering students and professionals focusing on CATIA V5/V6.
              </p>
              <div className="flex flex-wrap gap-3">
                 {[
                   { name: 'YouTube', url: 'https://www.youtube.com/channel/UCh5shRiawrHhkaCw4gw0d3g' },
                   { name: 'Instagram', url: 'https://instagram.com/catiadb' }
                 ].map(social => (
                   <a key={social.name} href={social.url} target="_blank" rel="noopener noreferrer" className="px-3 py-2 border border-slate-800 rounded bg-slate-900/50 text-slate-400 hover:text-white hover:border-blue-500 transition-all text-[10px] font-bold uppercase tracking-wider">{social.name}</a>
                 ))}
              </div>
            </div>
            <div>
              <h4 className="text-white font-bold mb-6 uppercase tracking-widest text-xs">Quick Links</h4>
              <ul className="space-y-4 text-sm text-slate-400">
                <li><button onClick={() => scrollTo('drawing-grid-start')} className="hover:text-blue-500 transition-colors text-left">Browse Drawings</button></li>
                <li><a href="https://www.youtube.com/channel/UCh5shRiawrHhkaCw4gw0d3g" target="_blank" rel="noopener noreferrer" className="hover:text-blue-500 transition-colors">Watch Tutorials</a></li>
                <li><button onClick={() => scrollTo('categories-section')} className="hover:text-blue-500 transition-colors text-left">Categories</button></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-slate-900 flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left">
            <p className="text-xs text-slate-600">&copy; 2026 CATIADB Engineering Library. All rights reserved.</p>
            <p className="text-[10px] text-slate-700 font-mono italic">Professional Technical Reference v4.12.0</p>
          </div>
        </div>
      </footer>

      {/* Share Models Modal */}
      <AnimatePresence>
        {shareModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
            onClick={() => setShareModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-700 rounded-lg shadow-xl max-w-md w-full p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">Share Your Model</h2>
                <button
                  onClick={() => setShareModalOpen(false)}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {shareFormSuccess ? (
                <div className="text-center py-8">
                  <div className="text-green-500 text-4xl mb-4">✓</div>
                  <p className="text-white font-semibold mb-2">Thank You!</p>
                  <p className="text-slate-400 text-sm">Your model submission has been sent successfully.</p>
                </div>
              ) : (
                <form onSubmit={handleShareSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Your Name</label>
                    <input
                      type="text"
                      required
                      value={shareFormData.name}
                      onChange={(e) => setShareFormData({ ...shareFormData, name: e.target.value })}
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                      placeholder="John Doe"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Your Email</label>
                    <input
                      type="email"
                      required
                      value={shareFormData.email}
                      onChange={(e) => setShareFormData({ ...shareFormData, email: e.target.value })}
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                      placeholder="your@email.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Model Name</label>
                    <input
                      type="text"
                      required
                      value={shareFormData.modelName}
                      onChange={(e) => setShareFormData({ ...shareFormData, modelName: e.target.value })}
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                      placeholder="e.g., Mechanical Bracket"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Description</label>
                    <textarea
                      required
                      value={shareFormData.description}
                      onChange={(e) => setShareFormData({ ...shareFormData, description: e.target.value })}
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors resize-none h-24"
                      placeholder="Describe your model..."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={shareFormSubmitting}
                    className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-900 text-white font-semibold rounded transition-colors"
                  >
                    {shareFormSubmitting ? 'Sending...' : 'Send Model'}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Onboarding Tutorial */}
      <OnboardingTutorial
        isOpen={isTutorialOpen}
        onClose={hideTutorial}
        onComplete={completeTutorial}
      />
    </div>
  );
}
