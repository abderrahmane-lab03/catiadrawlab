import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ProgressIndicator } from './LoadingStates';
import {
  Search,
  Filter,
  Download,
  X,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  BookOpen,
  Zap,
  Target
} from 'lucide-react';

interface TutorialStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  target?: string; // CSS selector for highlighting
  position: 'top' | 'bottom' | 'left' | 'right';
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to CATIA Drawing Library',
    description: 'Your comprehensive resource for CATIA drawings and blueprints. Let\'s take a quick tour!',
    icon: <Sparkles className="w-6 h-6" />,
    position: 'bottom'
  },
  {
    id: 'search',
    title: 'Powerful Search',
    description: 'Use the search bar to find drawings by name, category, or tools. Results update as you type.',
    icon: <Search className="w-6 h-6" />,
    target: '[data-tutorial="search"]',
    position: 'bottom'
  },
  {
    id: 'filters',
    title: 'Smart Filters',
    description: 'Filter drawings by category and difficulty level to find exactly what you need.',
    icon: <Filter className="w-6 h-6" />,
    target: '[data-tutorial="filters"]',
    position: 'bottom'
  },
  {
    id: 'cards',
    title: 'Drawing Cards',
    description: 'Each card shows a preview, difficulty level, and tools used. Hover to see download options.',
    icon: <BookOpen className="w-6 h-6" />,
    target: '[data-tutorial="cards"]',
    position: 'top'
  },
  {
    id: 'downloads',
    title: 'Easy Downloads',
    description: 'Download both the CATPart file and blueprint image with a single click.',
    icon: <Download className="w-6 h-6" />,
    target: '[data-tutorial="downloads"]',
    position: 'top'
  },
  {
    id: 'performance',
    title: 'Performance Features',
    description: 'Enjoy fast loading with lazy-loaded images, offline support, and smooth animations.',
    icon: <Zap className="w-6 h-6" />,
    position: 'top'
  }
];

interface OnboardingTutorialProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
}

export const OnboardingTutorial: React.FC<OnboardingTutorialProps> = ({
  isOpen,
  onClose,
  onComplete
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [hasCompletedTutorial, setHasCompletedTutorial] = useState(false);

  useEffect(() => {
    const completed = localStorage.getItem('catia-tutorial-completed');
    setHasCompletedTutorial(!!completed);
  }, []);

  const handleNext = () => {
    if (currentStep < TUTORIAL_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    localStorage.setItem('catia-tutorial-completed', 'true');
    setHasCompletedTutorial(true);
    onComplete();
  };

  const handleSkip = () => {
    localStorage.setItem('catia-tutorial-completed', 'true');
    setHasCompletedTutorial(true);
    onClose();
  };

  if (!isOpen) return null;

  const step = TUTORIAL_STEPS[currentStep];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      >
        {/* Highlight overlay for target elements */}
        {step.target && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0"
          >
            <div className="absolute inset-0 bg-black/60" />
            {/* This would need to be positioned based on the target element */}
          </motion.div>
        )}

        {/* Tutorial Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: "spring", bounce: 0.3, duration: 0.5 }}
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 max-w-md w-full mx-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white">
                    {step.icon}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{step.title}</h3>
                    <div className="text-sm text-slate-400">
                      Step {currentStep + 1} of {TUTORIAL_STEPS.length}
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleSkip}
                  className="text-slate-400 hover:text-white transition-colors p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Progress Indicator */}
              <ProgressIndicator
                progress={((currentStep + 1) / TUTORIAL_STEPS.length) * 100}
                label={`Step ${currentStep + 1} of ${TUTORIAL_STEPS.length}`}
                size="sm"
                color="blue"
              />
            </div>

            {/* Content */}
            <div className="p-6">
              <p className="text-slate-300 leading-relaxed mb-6">
                {step.description}
              </p>

              {/* Action Buttons */}
              <div className="flex items-center justify-between">
                <button
                  onClick={handlePrevious}
                  disabled={currentStep === 0}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                    currentStep === 0
                      ? 'text-slate-600 cursor-not-allowed'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>

                <div className="flex gap-2">
                  <button
                    onClick={handleSkip}
                    className="px-4 py-2 text-slate-400 hover:text-slate-300 transition-colors text-sm"
                  >
                    Skip Tutorial
                  </button>
                  <button
                    onClick={handleNext}
                    className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-all hover:shadow-lg hover:shadow-blue-500/25"
                  >
                    {currentStep === TUTORIAL_STEPS.length - 1 ? 'Get Started' : 'Next'}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Step Indicators */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex gap-2">
          {TUTORIAL_STEPS.map((_, index) => (
            <motion.div
              key={index}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className={`w-2 h-2 rounded-full transition-colors ${
                index === currentStep ? 'bg-blue-500' : 'bg-slate-600'
              }`}
            />
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

// Hook to manage tutorial state
export const useTutorial = () => {
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const [, setHasSeenTutorial] = useState(false);

  useEffect(() => {
    const completed = localStorage.getItem('catia-tutorial-completed');
    setHasSeenTutorial(!!completed);

    // Auto-show tutorial for first-time users after a brief delay
    if (!completed) {
      const timer = setTimeout(() => {
        setIsTutorialOpen(true);
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, []);

  const showTutorial = () => setIsTutorialOpen(true);
  const hideTutorial = () => setIsTutorialOpen(false);
  const completeTutorial = () => {
    setIsTutorialOpen(false);
    setHasSeenTutorial(true);
  };

  return {
    isTutorialOpen,
    showTutorial,
    hideTutorial,
    completeTutorial
  };
};