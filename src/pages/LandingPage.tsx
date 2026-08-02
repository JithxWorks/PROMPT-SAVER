import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { useEffect } from 'react';
import {
  SparklesIcon,
  FolderIcon,
  MagnifyingGlassIcon,
  ClipboardDocumentIcon,
  StarIcon,
  CommandLineIcon,
} from '@heroicons/react/24/outline';

const features = [
  {
    icon: SparklesIcon,
    title: 'AI Enhancement',
    description: 'Enhance your prompts with Google Gemini AI for better LLM performance.',
  },
  {
    icon: FolderIcon,
    title: 'Organized Folders',
    description: 'Create folders and organize your prompt library effortlessly.',
  },
  {
    icon: MagnifyingGlassIcon,
    title: 'Smart Search',
    description: 'Find any prompt instantly with powerful search and filters.',
  },
  {
    icon: ClipboardDocumentIcon,
    title: 'One-Click Copy',
    description: 'Copy prompts to clipboard instantly with usage tracking.',
  },
  {
    icon: StarIcon,
    title: 'Favorites',
    description: 'Star your best prompts for quick access anytime.',
  },
  {
    icon: CommandLineIcon,
    title: 'Tags & Analytics',
    description: 'Tag prompts and track usage analytics for insights.',
  },
];

export const LandingPage = () => {
  const { firebaseUser, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && firebaseUser) {
      navigate('/dashboard', { replace: true });
    }
  }, [firebaseUser, loading, navigate]);

  return (
    <div className="min-h-screen bg-gray-950 overflow-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-purple-500/10 rounded-full blur-[128px]" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[400px] bg-pink-500/5 rounded-full blur-[100px]" />
        <div className="absolute top-1/2 right-0 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[100px]" />
      </div>

      {/* Header */}
      <header className="relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-3">
              <span className="text-3xl">🔮</span>
              <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                PromptVault AI
              </span>
            </div>
            <button
              onClick={() => navigate('/login')}
              className="px-5 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm font-medium text-white transition-all"
            >
              Sign In
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 bg-purple-500/10 border border-purple-500/20 rounded-full text-sm text-purple-300 mb-8"
            >
              <SparklesIcon className="w-4 h-4" />
              Powered by Google Gemini AI
            </motion.div>

            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold text-white mb-6 leading-tight">
              Your AI Prompts,{' '}
              <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
                Organized & Enhanced
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
              Save, organize, search, and enhance your AI prompts with the power of Google Gemini.
              The ultimate prompt management tool for AI professionals.
            </p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <button
                onClick={() => navigate('/login')}
                className="px-8 py-3.5 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold rounded-xl shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-all text-base"
              >
                Get Started — It's Free
              </button>
              <button
                onClick={() => {
                  document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-8 py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium rounded-xl transition-all text-base"
              >
                Learn More
              </button>
            </motion.div>
          </motion.div>

          {/* Preview Card */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mt-20 max-w-3xl mx-auto"
          >
            <div className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.06] rounded-2xl p-6 shadow-2xl">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-red-500/70" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                <div className="w-3 h-3 rounded-full bg-green-500/70" />
                <span className="ml-2 text-xs text-gray-500">PromptVault AI</span>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center text-sm">🎯</div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-white">Code Review Expert</div>
                    <div className="text-xs text-gray-500">Review code for best practices and bugs</div>
                  </div>
                  <StarIcon className="w-4 h-4 text-yellow-400" />
                </div>
                <div className="p-3 bg-white/[0.02] rounded-lg border border-white/5">
                  <code className="text-xs text-gray-400 font-mono">
                    You are a senior software engineer. Review the following code for...
                  </code>
                </div>
                <div className="flex gap-2">
                  <span className="px-2 py-0.5 text-[10px] bg-purple-500/10 text-purple-300 rounded-full">#coding</span>
                  <span className="px-2 py-0.5 text-[10px] bg-purple-500/10 text-purple-300 rounded-full">#review</span>
                  <span className="px-2 py-0.5 text-[10px] bg-purple-500/10 text-purple-300 rounded-full">#best-practices</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Features */}
        <div id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-32">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Everything You Need
            </h2>
            <p className="text-gray-400 text-lg max-w-xl mx-auto">
              A complete prompt management solution designed for AI professionals.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.06] rounded-2xl p-6 hover:border-white/10 transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-6 h-6 text-purple-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center py-16 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-white/5 rounded-3xl"
          >
            <h2 className="text-3xl font-bold text-white mb-4">Ready to Start?</h2>
            <p className="text-gray-400 mb-8">
              Sign in with Google and start managing your prompts today.
            </p>
            <button
              onClick={() => navigate('/login')}
              className="px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold rounded-xl shadow-lg shadow-purple-500/25 transition-all"
            >
              Sign In with Google
            </button>
          </motion.div>
        </div>

        {/* Footer */}
        <footer className="border-t border-white/5 py-8">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-sm text-gray-500">
              © {new Date().getFullYear()} PromptVault AI. Built with ❤️ and Google Gemini.
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
};
