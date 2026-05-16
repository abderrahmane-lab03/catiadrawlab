import React from 'react';
import { motion } from 'motion/react';
import { Search, Filter, Sparkles, Compass } from 'lucide-react';

interface EmptyStateProps {
  type: 'no-results' | 'no-search' | 'no-category' | 'no-difficulty';
  searchQuery?: string;
  activeCategory?: string;
  selectedDifficulty?: string;
  onResetFilters?: () => void;
  onClearSearch?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  type,
  searchQuery,
  activeCategory,
  selectedDifficulty,
  onResetFilters,
  onClearSearch
}) => {
  const getContent = () => {
    switch (type) {
      case 'no-results':
        return {
          icon: <Search className="w-16 h-16 text-slate-600" />,
          title: "No drawings match your search",
          description: `We couldn't find any drawings for "${searchQuery}". Try adjusting your search terms or filters.`,
          actions: [
            {
              label: "Clear search",
              onClick: onClearSearch,
              variant: "primary" as const
            },
            {
              label: "Reset all filters",
              onClick: onResetFilters,
              variant: "secondary" as const
            }
          ]
        };

      case 'no-category':
        return {
          icon: <Compass className="w-16 h-16 text-slate-600" />,
          title: `No ${activeCategory} drawings yet`,
          description: `We're working on adding more ${activeCategory?.toLowerCase()} drawings. Check back soon or explore other categories.`,
          actions: [
            {
              label: "Browse all categories",
              onClick: () => onResetFilters?.(),
              variant: "primary" as const
            }
          ]
        };

      case 'no-difficulty':
        return {
          icon: <Filter className="w-16 h-16 text-slate-600" />,
          title: `No ${selectedDifficulty} drawings available`,
          description: `We don't have any ${selectedDifficulty?.toLowerCase()} level drawings at the moment. Try a different difficulty level.`,
          actions: [
            {
              label: "Show all difficulties",
              onClick: () => onResetFilters?.(),
              variant: "primary" as const
            }
          ]
        };

      default:
        return {
          icon: <Sparkles className="w-16 h-16 text-slate-600" />,
          title: "Start exploring drawings",
          description: "Browse our collection of CATIA drawings. Use the search bar or filters to find what you're looking for.",
          actions: []
        };
    }
  };

  const content = getContent();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="py-20 px-6 text-center max-w-2xl mx-auto"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.4, ease: "easeOut" }}
        className="mb-8"
      >
        {content.icon}
      </motion.div>

      <motion.h3
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.4 }}
        className="text-2xl font-bold text-white mb-4"
      >
        {content.title}
      </motion.h3>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
        className="text-slate-400 mb-8 leading-relaxed"
      >
        {content.description}
      </motion.p>

      {content.actions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="flex flex-col sm:flex-row gap-3 justify-center"
        >
          {content.actions.map((action, index) => (
            <motion.button
              key={action.label}
              onClick={action.onClick}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 + index * 0.1, duration: 0.3 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                action.variant === 'primary'
                  ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
              }`}
            >
              {action.label}
            </motion.button>
          ))}
        </motion.div>
      )}

      {/* Subtle animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            rotate: 360,
            scale: [1, 1.1, 1]
          }}
          transition={{
            rotate: { duration: 20, repeat: Infinity, ease: "linear" },
            scale: { duration: 4, repeat: Infinity, ease: "easeInOut" }
          }}
          className="absolute top-1/4 left-1/4 w-32 h-32 bg-blue-500/5 rounded-full blur-xl"
        />
        <motion.div
          animate={{
            rotate: -360,
            scale: [1, 1.2, 1]
          }}
          transition={{
            rotate: { duration: 25, repeat: Infinity, ease: "linear" },
            scale: { duration: 5, repeat: Infinity, ease: "easeInOut" }
          }}
          className="absolute bottom-1/4 right-1/4 w-24 h-24 bg-slate-500/5 rounded-full blur-xl"
        />
      </div>
    </motion.div>
  );
};