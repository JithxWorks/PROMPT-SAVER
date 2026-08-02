import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SparklesIcon, XMarkIcon, CheckIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import { enhancePrompt, isGeminiConfigured, type EnhanceResult } from '@/services/gemini';
import { LoadingSpinner } from '@/components/Loading/LoadingSpinner';
import toast from 'react-hot-toast';

interface PromptEnhancerProps {
  originalPrompt: string;
  onAccept: (enhancedPrompt: string) => void;
}

export const PromptEnhancer = ({ originalPrompt, onAccept }: PromptEnhancerProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<EnhanceResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const handleEnhance = async () => {
    if (!originalPrompt.trim()) {
      toast.error('Please write a prompt first');
      return;
    }

    if (!isGeminiConfigured()) {
      toast.error('Gemini API key not configured. Set VITE_GEMINI_API_KEY in your .env file.');
      return;
    }

    setIsOpen(true);
    setIsLoading(true);
    setError(null);
    setResult(null);

    abortControllerRef.current = new AbortController();

    try {
      const enhanceResult = await enhancePrompt(
        originalPrompt,
        abortControllerRef.current.signal
      );
      setResult(enhanceResult);
    } catch (err: unknown) {
      const error = err as Error;
      if (error.message !== 'Request cancelled') {
        setError(error.message || 'Failed to enhance prompt');
        toast.error('Enhancement failed');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    abortControllerRef.current?.abort();
    setIsLoading(false);
    setIsOpen(false);
    setResult(null);
    setError(null);
  };

  const handleAccept = () => {
    if (result) {
      onAccept(result.enhanced);
      toast.success('Enhanced prompt applied!');
      setIsOpen(false);
      setResult(null);
    }
  };

  const handleRetry = () => {
    handleEnhance();
  };

  return (
    <>
      <button
        onClick={handleEnhance}
        disabled={!originalPrompt.trim()}
        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:from-gray-600 disabled:to-gray-700 text-white text-sm font-medium rounded-xl transition-all shadow-lg shadow-purple-500/20 hover:shadow-purple-500/30 disabled:shadow-none disabled:opacity-50"
      >
        <SparklesIcon className="w-4 h-4" />
        Enhance with AI
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={handleCancel}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl max-h-[85vh] overflow-y-auto bg-gray-900 border border-white/10 rounded-2xl shadow-2xl"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                    <SparklesIcon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-white">AI Prompt Enhancer</h2>
                    <p className="text-sm text-gray-400">Powered by Google Gemini</p>
                  </div>
                </div>
                <button
                  onClick={handleCancel}
                  className="p-2 rounded-xl hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
                >
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6">
                {isLoading && (
                  <div className="flex flex-col items-center justify-center py-12">
                    <LoadingSpinner size="lg" text="Enhancing your prompt with AI..." />
                    <button
                      onClick={handleCancel}
                      className="mt-4 text-sm text-gray-400 hover:text-white transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                )}

                {error && (
                  <div className="text-center py-8">
                    <p className="text-red-400 mb-4">{error}</p>
                    <button
                      onClick={handleRetry}
                      className="flex items-center gap-2 px-4 py-2 mx-auto bg-white/5 hover:bg-white/10 rounded-xl text-sm text-white transition-colors"
                    >
                      <ArrowPathIcon className="w-4 h-4" />
                      Retry
                    </button>
                  </div>
                )}

                {result && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Original */}
                      <div>
                        <h3 className="text-sm font-semibold text-gray-400 mb-2 flex items-center gap-2">
                          <span className="w-2 h-2 bg-gray-500 rounded-full" />
                          Original Prompt
                        </h3>
                        <div className="p-4 bg-white/[0.02] border border-white/5 rounded-xl text-sm text-gray-300 whitespace-pre-wrap max-h-64 overflow-y-auto">
                          {result.original}
                        </div>
                      </div>

                      {/* Enhanced */}
                      <div>
                        <h3 className="text-sm font-semibold text-purple-400 mb-2 flex items-center gap-2">
                          <span className="w-2 h-2 bg-purple-400 rounded-full" />
                          Enhanced Prompt
                        </h3>
                        <div className="p-4 bg-purple-500/[0.03] border border-purple-500/10 rounded-xl text-sm text-gray-200 whitespace-pre-wrap max-h-64 overflow-y-auto">
                          {result.enhanced}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/5">
                      <button
                        onClick={handleRetry}
                        className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-sm text-gray-300 transition-colors"
                      >
                        <ArrowPathIcon className="w-4 h-4" />
                        Regenerate
                      </button>
                      <button
                        onClick={handleCancel}
                        className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-sm text-gray-300 transition-colors"
                      >
                        Dismiss
                      </button>
                      <button
                        onClick={handleAccept}
                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-xl text-sm font-medium text-white shadow-lg shadow-purple-500/20 transition-all"
                      >
                        <CheckIcon className="w-4 h-4" />
                        Accept & Apply
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
