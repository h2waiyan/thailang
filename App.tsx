
import React, { useState, useEffect, useRef } from 'react';
import { Plus, BookOpen, Trash2, ChevronLeft, ChevronRight, Upload, ImageIcon, Loader2, ArrowRightLeft, Shuffle, Download, FileJson, Copy, Check } from 'lucide-react';
import { ViewType, FlashcardSet, Flashcard } from './types';
import { extractFlashcardsFromImage } from './services/geminiService';
import { initialSets } from './data/starterData';

const App: React.FC = () => {
  const [view, setView] = useState<ViewType>('dashboard');
  const [sets, setSets] = useState<FlashcardSet[]>([]);
  const [activeSetId, setActiveSetId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  
  // New Set Form State
  const [newSetTitle, setNewSetTitle] = useState('');
  const [newSetCategory, setNewSetCategory] = useState('Verbs');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Study Mode State
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showMyanmarFirst, setShowMyanmarFirst] = useState(false);
  const [studyCards, setStudyCards] = useState<Flashcard[]>([]);
  const [isShuffled, setIsShuffled] = useState(false);

  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedSets = localStorage.getItem('thai_myanmar_sets');
    if (savedSets) {
      try {
        const parsed = JSON.parse(savedSets);
        if (parsed && Array.isArray(parsed) && parsed.length > 0) {
          setSets(parsed);
        } else {
          setSets(initialSets);
        }
      } catch (e) {
        setSets(initialSets);
      }
    } else {
      setSets(initialSets);
    }

    const savedPreference = localStorage.getItem('study_preference_myanmar_first');
    if (savedPreference) {
      setShowMyanmarFirst(JSON.parse(savedPreference));
    }
  }, []);

  useEffect(() => {
    if (sets.length > 0) {
      localStorage.setItem('thai_myanmar_sets', JSON.stringify(sets));
    }
  }, [sets]);

  useEffect(() => {
    localStorage.setItem('study_preference_myanmar_first', JSON.stringify(showMyanmarFirst));
  }, [showMyanmarFirst]);

  const playFlipSound = () => {
    const audio = document.getElementById('flip-sound') as HTMLAudioElement;
    if (audio) {
      audio.currentTime = 0;
      audio.volume = 0.4;
      audio.play().catch(() => {});
    }
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
    playFlipSound();
  };

  const handleShuffleToggle = () => {
    const nextShuffleState = !isShuffled;
    setIsShuffled(nextShuffleState);
    
    if (activeSetId) {
      const set = sets.find(s => s.id === activeSetId);
      if (set) {
        let cards = [...set.cards];
        if (nextShuffleState) {
          for (let i = cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [cards[i], cards[j]] = [cards[j], cards[i]];
          }
        }
        setStudyCards(cards);
        setCurrentCardIndex(0);
        setIsFlipped(false);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreviewUrl(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleCreateSet = async () => {
    if (!newSetTitle || !previewUrl) return;
    setLoading(true);
    try {
      const cards = await extractFlashcardsFromImage(previewUrl);
      const newSet: FlashcardSet = {
        id: `set-${Date.now()}`,
        title: newSetTitle,
        category: newSetCategory,
        cards,
        createdAt: Date.now()
      };
      setSets(prev => [newSet, ...prev]);
      setView('dashboard');
      setNewSetTitle('');
      setNewSetCategory('Verbs');
      setPreviewUrl(null);
    } catch (error) {
      alert("Failed to process image. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const exportLibrary = () => {
    const dataStr = JSON.stringify(sets, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `thaibridge_backup_${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleImportClick = () => {
    importInputRef.current?.click();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (Array.isArray(json)) {
          if (confirm("Replace current library with this backup?")) {
            setSets(json);
            alert("Library loaded successfully!");
          }
        } else {
          alert("Invalid backup file format.");
        }
      } catch (err) {
        alert("Failed to parse the backup file.");
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  const copySourceCode = () => {
    const code = `import { FlashcardSet } from "../types";\n\nexport const initialSets: FlashcardSet[] = ${JSON.stringify(sets, null, 2)};`;
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const deleteSet = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Delete this set?")) {
      setSets(prev => prev.filter(s => s.id !== id));
    }
  };

  const startStudy = (id: string) => {
    const set = sets.find(s => s.id === id);
    if (set) {
      setActiveSetId(id);
      let cards = [...set.cards];
      if (isShuffled) {
        for (let i = cards.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [cards[i], cards[j]] = [cards[j], cards[i]];
        }
      }
      setStudyCards(cards);
      setCurrentCardIndex(0);
      setIsFlipped(false);
      setView('study');
    }
  };

  const activeSet = sets.find(s => s.id === activeSetId);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('dashboard')}>
          <div className="bg-blue-600 p-2 rounded-lg">
            <BookOpen className="text-white w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">ThaiBridge</h1>
        </div>
        <div className="flex items-center gap-2">
          {view === 'dashboard' && (
            <>
              <input 
                type="file" 
                ref={importInputRef} 
                onChange={handleImportFile} 
                className="hidden" 
                accept=".json"
              />
              <button 
                onClick={handleImportClick}
                title="Import Library (Restore)"
                className="p-2 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
              >
                <FileJson className="w-5 h-5" />
              </button>
              <button 
                onClick={exportLibrary}
                title="Export Library (Backup)"
                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              >
                <Download className="w-5 h-5" />
              </button>
              <button 
                onClick={() => setView('upload')}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full font-medium transition-colors ml-2 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                Scan Book
              </button>
            </>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto p-4 md:p-8">
        {view === 'dashboard' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
              <div className="flex flex-col gap-1">
                <h2 className="text-2xl font-bold text-slate-900">Guide Book Library</h2>
                <p className="text-slate-500">Learning Thai with Myanmar Meanings</p>
              </div>
              <button 
                onClick={copySourceCode}
                className="flex items-center gap-2 text-xs font-bold text-slate-400 bg-slate-100 hover:bg-slate-200 hover:text-slate-600 px-3 py-1.5 rounded transition-all"
              >
                {copied ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                {copied ? 'Copied code!' : 'Copy starterData.ts code'}
              </button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {sets.map(set => (
                <div 
                  key={set.id}
                  onClick={() => startStudy(set.id)}
                  className="group bg-white border border-slate-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-lg transition-all cursor-pointer relative"
                >
                  <button 
                    onClick={(e) => deleteSet(set.id, e)}
                    className="absolute top-4 right-4 p-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-1 rounded">
                    {set.category}
                  </span>
                  <h3 className="text-lg font-bold text-slate-800 mt-3">{set.title}</h3>
                  <p className="text-slate-500 text-sm mt-1">{set.cards.length} cards</p>
                  <div className="mt-4 flex items-center text-blue-600 text-sm font-semibold">
                    Study Now <ChevronRight className="w-4 h-4 ml-1" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'upload' && (
          <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-4">
              <button onClick={() => setView('dashboard')} className="p-2 hover:bg-white rounded-full transition-colors">
                <ChevronLeft className="w-5 h-5 text-slate-600" />
              </button>
              <h2 className="text-xl font-bold text-slate-800">Scan Textbook Page</h2>
            </div>
            
            <div className="p-8 space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Set Title</label>
                  <input 
                    type="text"
                    value={newSetTitle}
                    onChange={(e) => setNewSetTitle(e.target.value)}
                    placeholder="e.g. Chapter 10: Adjectives"
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Category</label>
                  <select 
                    value={newSetCategory}
                    onChange={(e) => setNewSetCategory(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all bg-white"
                  >
                    <option value="Verbs">Verbs</option>
                    <option value="Basic">Basic</option>
                    <option value="Nouns">Nouns</option>
                    <option value="Phrases">Phrases</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-slate-700">Page Photo</label>
                <div className="relative border-2 border-dashed border-slate-200 rounded-xl overflow-hidden aspect-video bg-slate-50 hover:bg-slate-100/50 transition-colors flex items-center justify-center">
                  {previewUrl ? (
                    <>
                      <img src={previewUrl} className="w-full h-full object-contain" alt="Preview" />
                      <button 
                        onClick={() => { setPreviewUrl(null); }}
                        className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full hover:bg-black/70"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <label className="flex flex-col items-center gap-3 cursor-pointer p-12 w-full h-full">
                      <div className="bg-white p-4 rounded-full shadow-sm border border-slate-100">
                        <Upload className="w-8 h-8 text-blue-600" />
                      </div>
                      <div className="text-center">
                        <p className="text-slate-800 font-medium">Click to upload photo</p>
                        <p className="text-slate-500 text-sm">Scan Thai textbooks with Myanmar meanings</p>
                      </div>
                      <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                    </label>
                  )}
                </div>
              </div>

              <button 
                disabled={!newSetTitle || !previewUrl || loading}
                onClick={handleCreateSet}
                className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
                  loading 
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                  : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg active:scale-[0.98]'
                }`}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Analyzing meanings...
                  </>
                ) : (
                  <>
                    <Plus className="w-5 h-5" />
                    Add to Guide Book
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {view === 'study' && activeSet && studyCards.length > 0 && (
          <div className="flex flex-col items-center gap-6 py-4 h-full max-w-lg mx-auto">
            <div className="w-full flex items-center justify-between">
              <button 
                onClick={() => setView('dashboard')}
                className="flex items-center gap-1 text-slate-600 hover:text-blue-600 font-medium transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
                Back
              </button>
              
              <div className="flex items-center gap-2">
                <button 
                  onClick={handleShuffleToggle}
                  title="Shuffle Cards"
                  className={`p-2 rounded-lg border text-sm font-semibold transition-all ${
                    isShuffled 
                    ? 'bg-orange-50 border-orange-200 text-orange-600' 
                    : 'bg-white border-slate-200 text-slate-600 hover:border-orange-200'
                  }`}
                >
                  <Shuffle className="w-4 h-4" />
                </button>

                <button 
                  onClick={() => { 
                    setShowMyanmarFirst(!showMyanmarFirst); 
                    setIsFlipped(false); 
                  }}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-semibold transition-all ${
                    showMyanmarFirst 
                    ? 'bg-blue-50 border-blue-200 text-blue-600' 
                    : 'bg-white border-slate-200 text-slate-600 hover:border-blue-200'
                  }`}
                >
                  <ArrowRightLeft className="w-4 h-4" />
                  {showMyanmarFirst ? 'MM First' : 'Thai First'}
                </button>
              </div>

              <div className="text-sm font-bold text-slate-400 uppercase tracking-widest">
                {currentCardIndex + 1} / {studyCards.length}
              </div>
            </div>

            <div 
              key={`${activeSetId}-${currentCardIndex}-${showMyanmarFirst}-${isShuffled}`}
              className="w-full h-[450px] relative"
            >
              <div className={`flip-card ${isFlipped ? 'flipped' : ''}`} onClick={handleFlip}>
                <div className="flip-card-inner">
                  <div className="flip-card-front bg-white p-8">
                    <div className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full uppercase tracking-widest mb-10">
                      {showMyanmarFirst ? 'Myanmar' : 'Thai'}
                    </div>
                    <div className={`${showMyanmarFirst ? 'text-5xl myanmar-font' : 'text-7xl thai-font'} font-bold text-slate-900 text-center leading-normal mb-6`}>
                      {showMyanmarFirst ? studyCards[currentCardIndex].myanmar : studyCards[currentCardIndex].thai}
                    </div>
                    {!showMyanmarFirst && studyCards[currentCardIndex].pronunciation && (
                      <div className="text-slate-400 font-medium italic text-xl">
                        "{studyCards[currentCardIndex].pronunciation}"
                      </div>
                    )}
                    <div className="mt-auto text-slate-300 text-sm font-medium animate-pulse pb-4 uppercase tracking-tighter">Tap to flip</div>
                  </div>
                  
                  <div className="flip-card-back bg-blue-600 text-white p-8">
                    <div className="text-xs font-bold text-blue-200 border border-blue-400 px-3 py-1 rounded-full uppercase tracking-widest mb-10">
                      {showMyanmarFirst ? 'Thai' : 'Myanmar'}
                    </div>
                    <div className={`${showMyanmarFirst ? 'text-7xl thai-font' : 'text-5xl myanmar-font'} font-bold text-center leading-normal mb-6`}>
                      {showMyanmarFirst ? studyCards[currentCardIndex].thai : studyCards[currentCardIndex].myanmar}
                    </div>
                    {showMyanmarFirst && studyCards[currentCardIndex].pronunciation && (
                      <div className="text-blue-200 font-medium italic text-xl">
                        "{studyCards[currentCardIndex].pronunciation}"
                      </div>
                    )}
                    <div className="mt-auto text-blue-300 text-sm font-medium pb-4 uppercase tracking-tighter">Tap to flip back</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-6 w-full justify-center">
              <button 
                disabled={currentCardIndex === 0}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentCardIndex(prev => prev - 1);
                  setIsFlipped(false);
                }}
                className={`p-4 rounded-full border border-slate-200 transition-all ${
                  currentCardIndex === 0 
                  ? 'bg-slate-50 text-slate-300 cursor-not-allowed' 
                  : 'bg-white text-slate-700 hover:border-blue-400 hover:text-blue-600 shadow-sm active:scale-90'
                }`}
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              
              <button 
                disabled={currentCardIndex === studyCards.length - 1}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentCardIndex(prev => prev + 1);
                  setIsFlipped(false);
                }}
                className={`p-4 rounded-full border border-slate-200 transition-all ${
                  currentCardIndex === studyCards.length - 1 
                  ? 'bg-slate-50 text-slate-300 cursor-not-allowed' 
                  : 'bg-blue-600 text-white hover:bg-blue-700 border-transparent shadow-lg active:scale-90'
                }`}
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>

            <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
              <div 
                className="bg-blue-600 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${((currentCardIndex + 1) / studyCards.length) * 100}%` }}
              ></div>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-slate-50 border-t border-slate-200 p-8 mt-auto">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-slate-500 text-sm">
          <p>© 2024 ThaiBridge - Master Thai Language</p>
          <div className="flex gap-6">
            <span className="hover:text-blue-600 cursor-pointer transition-colors">Guide Book Database</span>
            <span className="hover:text-blue-600 cursor-pointer transition-colors">Local Sync Enabled</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
