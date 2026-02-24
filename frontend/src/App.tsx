import React, { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { cn } from './lib/utils';
import { Moon, Sun, Play, Download, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const App: React.FC = () => {
  const [apiKey, setApiKey] = useState(localStorage.getItem('podcastApiKey') || '');
  const [topic, setTopic] = useState('');
  const [emotion, setEmotion] = useState('neutral');
  const [voiceGender, setVoiceGender] = useState('male');
  const [status, setStatus] = useState<string[]>(['Welcome! Ready to create your podcast?']);
  const [audioSrc, setAudioSrc] = useState<string>('');
  const [savedUrl, setSavedUrl] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [darkMode, setDarkMode] = useState(localStorage.getItem('darkMode') === 'true');
  const [tab, setTab] = useState<'generate' | 'history'>('generate');
  const [history, setHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    if (apiKey) localStorage.setItem('podcastApiKey', apiKey);
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('darkMode', darkMode.toString());
  }, [apiKey, darkMode]);

  useEffect(() => {
    if (tab === 'history' && apiKey) {
      fetchHistory();
    }
  }, [tab, apiKey]);

  const addStatus = (msg: string) => {
    setStatus(prev => [...prev, msg]);
  };

  const fetchHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = await fetch('/history', {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      } else {
        toast.error('Failed to load history');
      }
    } catch (err) {
      toast.error('Error fetching history');
    } finally {
      setLoadingHistory(false);
    }
  };

  const generatePodcast = () => {
    if (!apiKey || !topic) {
      toast.error('API Key and Topic are required!');
      return;
    }

    setIsGenerating(true);
    setStatus(['Starting generation...']);
    setAudioSrc('');
    setSavedUrl('');

    const ws = new WebSocket('ws://localhost:8000/ws');

    ws.onopen = () => {
      addStatus('Connected to server!');
      ws.send(JSON.stringify({
        api_key: apiKey,
        topic,
        emotion,
        voice_gender: voiceGender,
      }));
    };

    ws.onmessage = (event) => {
      const msg = event.data;
      addStatus(msg);

      if (msg.startsWith('audio:')) {
        const src = msg.split('audio:')[1];
        setAudioSrc(src);
        toast.success('Audio ready!', { icon: '🎵' });
      }

      if (msg.startsWith('saved_url:')) {
        const url = msg.split('saved_url:')[1];
        setSavedUrl(url);
        toast.success('Podcast saved!', { icon: '📥' });
      }
    };

    ws.onclose = () => {
      addStatus('Connection closed.');
      setIsGenerating(false);
    };

    ws.onerror = () => {
      addStatus('WebSocket error.');
      setIsGenerating(false);
    };
  };

  return (
    <div className={cn(
      "min-h-screen transition-colors duration-700",
      darkMode
        ? "bg-gradient-to-br from-gray-950 via-indigo-950 to-purple-950 text-white"
        : "bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 text-gray-900"
    )}>
      <Toaster position="top-right" />

      {/* Dark Mode Toggle */}
      <motion.button
        whileHover={{ scale: 1.15, rotate: 15 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setDarkMode(!darkMode)}
        className="fixed top-6 right-6 z-50 p-4 rounded-full bg-white/10 dark:bg-gray-900/50 backdrop-blur-xl border border-white/20 dark:border-gray-700/50 shadow-2xl"
      >
        {darkMode ? <Sun className="w-7 h-7 text-yellow-400" /> : <Moon className="w-7 h-7 text-indigo-400" />}
      </motion.button>

      <div className="max-w-5xl mx-auto px-6 py-16">
        <motion.h1
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-5xl md:text-7xl font-extrabold text-center mb-16 bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600"
        >
          Aman's AI Podcast Studio
        </motion.h1>

        {/* Tabs */}
        <div className="flex justify-center gap-6 mb-12">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setTab('generate')}
            className={cn(
              "px-10 py-4 rounded-full font-semibold text-lg transition-all shadow-md",
              tab === 'generate'
                ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white"
                : "bg-white/80 dark:bg-gray-800/80 text-gray-900 dark:text-gray-200 border border-gray-300 dark:border-gray-700"
            )}
          >
            Generate New
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setTab('history')}
            className={cn(
              "px-10 py-4 rounded-full font-semibold text-lg transition-all shadow-md",
              tab === 'history'
                ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white"
                : "bg-white/80 dark:bg-gray-800/80 text-gray-900 dark:text-gray-200 border border-gray-300 dark:border-gray-700"
            )}
          >
            History
          </motion.button>
        </div>

        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-2xl rounded-3xl border border-white/30 dark:border-gray-700/50 shadow-2xl p-8 md:p-16"
        >
          {tab === 'generate' && (
            <div className="space-y-8">
              {/* API Key */}
              <div>
                <label className="block text-sm font-medium mb-3">API Key</label>
                <input
                  type="text"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Enter your API key"
                  className="w-full px-6 py-5 bg-white/40 dark:bg-gray-800/40 border border-gray-300 dark:border-gray-600 rounded-2xl focus:ring-4 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
                />
              </div>

              {/* Save & Clear */}
              <div className="grid grid-cols-2 gap-6">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    if (apiKey) {
                      localStorage.setItem('podcastApiKey', apiKey);
                      toast.success('API Key saved!', { icon: '🔑' });
                    } else {
                      toast.error('Enter API Key first');
                    }
                  }}
                  className="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-semibold py-5 px-8 rounded-2xl shadow-lg transition"
                >
                  Save Key
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    localStorage.removeItem('podcastApiKey');
                    setApiKey('');
                    toast.success('API Key cleared', { icon: '🗑️' });
                  }}
                  className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-semibold py-5 px-8 rounded-2xl shadow-lg transition"
                >
                  Clear Key
                </motion.button>
              </div>

              {/* Topic */}
              <div>
                <label className="block text-sm font-medium mb-3">Topic</label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. जयपुर की सबसे अच्छी चाय कहाँ मिलती है"
                  className="w-full px-6 py-5 bg-white/40 dark:bg-gray-800/40 border border-gray-300 dark:border-gray-600 rounded-2xl focus:ring-4 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
                />
              </div>

              {/* Emotion & Voice */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-3">Emotion</label>
                  <select
                    value={emotion}
                    onChange={(e) => setEmotion(e.target.value)}
                    className="w-full px-6 py-5 bg-white/40 dark:bg-gray-800/40 border border-gray-300 dark:border-gray-600 rounded-2xl focus:ring-4 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
                  >
                    <option value="neutral">Neutral</option>
                    <option value="happy">Happy / Energetic</option>
                    <option value="sad">Sad / Emotional</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-3">Voice Gender</label>
                  <select
                    value={voiceGender}
                    onChange={(e) => setVoiceGender(e.target.value)}
                    className="w-full px-6 py-5 bg-white/40 dark:bg-gray-800/40 border border-gray-300 dark:border-gray-600 rounded-2xl focus:ring-4 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>
              </div>

              {/* Generate Button */}
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: darkMode ? "0 20px 40px -10px rgba(129, 140, 248, 0.5)" : "0 20px 40px -10px rgba(99, 102, 241, 0.4)" }}
                whileTap={{ scale: 0.98 }}
                onClick={generatePodcast}
                disabled={isGenerating}
                className={cn(
                  "w-full py-6 px-10 text-xl font-bold rounded-3xl shadow-2xl transition-all duration-300 flex items-center justify-center gap-3",
                  isGenerating
                    ? "bg-gray-500 cursor-not-allowed"
                    : "bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 text-white"
                )}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-7 h-7 animate-spin" />
                    Generating Magic...
                  </>
                ) : (
                  'Generate Podcast'
                )}
              </motion.button>

              {/* Progress */}
              <div className="mt-10">
                <h3 className="text-2xl font-bold mb-4 flex items-center gap-3">
                  <span className="text-indigo-600">Live Progress</span>
                </h3>
                <div className="bg-white/30 dark:bg-gray-800/30 backdrop-blur-xl border border-white/20 dark:border-gray-700/50 rounded-2xl p-6 max-h-72 overflow-y-auto">
                  {status.map((msg, i) => (
                    <motion.p
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="text-base mb-3 last:mb-0"
                    >
                      {msg}
                    </motion.p>
                  ))}
                </div>
              </div>

              {/* Audio Player */}
              {audioSrc && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-10"
                >
                  <h3 className="text-2xl font-bold mb-4 flex items-center gap-3">
                    <Play className="w-8 h-8 text-indigo-600" /> Now Playing
                  </h3>
                  <audio controls src={audioSrc} autoPlay className="w-full rounded-2xl shadow-xl" />
                </motion.div>
              )}

              {/* Saved Link */}
              {savedUrl && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-10 text-center"
                >
                  <h3 className="text-2xl font-bold mb-6 flex items-center justify-center gap-3">
                    <Download className="w-8 h-8 text-green-600" /> Podcast Ready!
                  </h3>
                  <a
                    href={savedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="inline-flex items-center gap-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-5 px-12 rounded-3xl shadow-2xl transition text-lg"
                  >
                    Download / Play MP3
                  </a>
                </motion.div>
              )}
            </div>
          )}

          {tab === 'history' && (
            <div className="space-y-8">
              <h3 className="text-3xl font-bold text-center mb-8">
                Your Podcast History
              </h3>

              {loadingHistory ? (
                <div className="flex justify-center">
                  <Loader2 className="w-12 h-12 animate-spin text-indigo-600" />
                </div>
              ) : history.length === 0 ? (
                <p className="text-center text-xl text-gray-500 dark:text-gray-400">
                  No podcasts yet. Generate your first one!
                </p>
              ) : (
                <div className="grid gap-6">
                  {history.map((item) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4 }}
                      className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl p-6 border border-white/20 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition"
                    >
                      <h4 className="font-bold text-xl mb-2">{item.topic || 'Untitled Podcast'}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                        {item.emotion} • {new Date(item.date).toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                        Size: {(item.file_size / 1024 / 1024).toFixed(2)} MB
                      </p>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
                      >
                        Play / Download
                      </a>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default App;