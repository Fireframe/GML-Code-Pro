import React, { useState, useEffect } from 'react';
import { 
  Terminal, 
  Book, 
  Zap, 
  Save, 
  Trash2, 
  Copy, 
  Download, 
  History, 
  CheckCircle2, 
  XCircle,
  Search,
  Filter,
  Edit3,
  Share2,
  Maximize2,
  ChevronRight,
  Code2,
  Cpu,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateGML, optimizeGML, explainGML } from './services/geminiService';
import { storageService } from './services/storageService';
import { GMLSnippet, GMLHistory, GMLCategory, CATEGORIES } from './types';

import { playRetroClick, playRetroSuccess } from './utils/sounds';

export default function App() {
  const [activeTab, setActiveTab] = useState<'generator' | 'library' | 'history'>('generator');

  const handleTabChange = (tab: 'generator' | 'library' | 'history') => {
    playRetroClick();
    setActiveTab(tab);
  };

  const handleGenerateClick = () => {
    playRetroClick();
    handleGenerate();
  };

  const handleSaveClick = () => {
    playRetroSuccess();
    handleSaveToLibrary();
  };
  const [prompt, setPrompt] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [library, setLibrary] = useState<GMLSnippet[]>([]);
  const [history, setHistory] = useState<GMLHistory[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<GMLCategory | 'Todos'>('Todos');
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveData, setSaveData] = useState({ title: '', category: 'Outros' as GMLCategory });
  const [explanation, setExplanation] = useState('');
  const [isExplaining, setIsExplaining] = useState(false);

  useEffect(() => {
    fetchLibrary();
    fetchHistory();
  }, []);

  const fetchLibrary = () => {
    const data = storageService.getLibrary();
    setLibrary(data);
  };

  const fetchHistory = () => {
    const data = storageService.getHistory();
    setHistory(data);
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setExplanation('');
    try {
      const code = await generateGML(prompt);
      setGeneratedCode(code);
      storageService.saveToHistory(prompt, code);
      fetchHistory();
    } catch (error) {
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleOptimize = async () => {
    if (!generatedCode) return;
    setIsGenerating(true);
    const optimized = await optimizeGML(generatedCode);
    setGeneratedCode(optimized);
    setIsGenerating(false);
  };

  const handleExplain = async () => {
    if (!generatedCode) return;
    setIsExplaining(true);
    const exp = await explainGML(generatedCode);
    setExplanation(exp);
    setIsExplaining(false);
  };

  const handleSaveToLibrary = () => {
    storageService.saveToLibrary({
      title: saveData.title || 'Novo Código',
      prompt: prompt,
      code: generatedCode,
      category: saveData.category
    });
    setShowSaveModal(false);
    fetchLibrary();
    setSaveData({ title: '', category: 'Outros' });
  };

  const handleDeleteLibraryItem = (id: number) => {
    storageService.deleteFromLibrary(id);
    fetchLibrary();
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // Simple notification could be added here
  };

  const downloadTxt = (filename: string, text: string) => {
    const element = document.createElement("a");
    const file = new Blob([text], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${filename}.txt`;
    document.body.appendChild(element);
    element.click();
  };

  const filteredLibrary = library.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.prompt.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'Todos' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-retro-purple border-b-4 border-white p-4 flex justify-between items-center shadow-lg z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-retro-neon-blue pixel-border flex items-center justify-center">
            <Terminal className="text-retro-black" size={24} />
          </div>
          <h1 className="font-pixel text-lg md:text-xl tracking-tighter">
            GML <span className="text-retro-neon-blue">CODE</span> GENERATOR <span className="text-retro-neon-green">PRO</span>
          </h1>
        </div>
        <nav className="hidden md:flex gap-4">
          <button 
            onClick={() => handleTabChange('generator')}
            className={`pixel-button ${activeTab === 'generator' ? 'bg-retro-neon-blue' : 'bg-white'}`}
          >
            Gerador
          </button>
          <button 
            onClick={() => handleTabChange('library')}
            className={`pixel-button ${activeTab === 'library' ? 'bg-retro-neon-green' : 'bg-white'}`}
          >
            Biblioteca
          </button>
          <button 
            onClick={() => handleTabChange('history')}
            className={`pixel-button ${activeTab === 'history' ? 'bg-retro-purple-light text-white' : 'bg-white'}`}
          >
            Histórico
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
        <AnimatePresence mode="wait">
          {activeTab === 'generator' && (
            <motion.div 
              key="generator"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8"
            >
              {/* Left Column: Input */}
              <div className="space-y-6">
                <div className="pixel-card">
                  <div className="flex items-center gap-2 mb-4">
                    <Edit3 className="text-retro-neon-blue" size={20} />
                    <h2 className="font-pixel text-sm">O que você deseja criar?</h2>
                  </div>
                  <textarea 
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Ex: movimentação top down com colisão, sistema de vida, IA de inimigo..."
                    className="w-full h-48 pixel-input resize-none text-lg"
                  />
                  <div className="mt-4 flex flex-wrap gap-4">
                    <button 
                      onClick={handleGenerateClick}
                      disabled={isGenerating || !prompt.trim()}
                      className="pixel-button-neon flex items-center gap-2"
                    >
                      {isGenerating ? 'GERANDO...' : 'GERAR CÓDIGO'}
                      <Zap size={16} />
                    </button>
                    <button 
                      onClick={() => { playRetroClick(); setPrompt(''); }}
                      className="pixel-button bg-white text-retro-black"
                    >
                      LIMPAR
                    </button>
                  </div>
                </div>

                {history.length > 0 && (
                  <div className="pixel-card bg-retro-black/50 border-retro-purple-light">
                    <h3 className="font-pixel text-[10px] mb-4 text-retro-purple-light">ÚLTIMAS GERAÇÕES</h3>
                    <div className="space-y-2">
                      {history.slice(0, 3).map((h) => (
                        <div 
                          key={h.id} 
                          onClick={() => { setPrompt(h.prompt); setGeneratedCode(h.code); }}
                          className="p-2 border border-retro-purple-light hover:border-retro-neon-blue cursor-pointer transition-colors flex justify-between items-center group"
                        >
                          <span className="truncate text-sm opacity-70 group-hover:opacity-100">{h.prompt}</span>
                          <ChevronRight size={14} className="text-retro-purple-light group-hover:text-retro-neon-blue" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Output */}
              <div className="space-y-6">
                <div className="pixel-card min-h-[400px] flex flex-col">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2">
                      <Code2 className="text-retro-neon-green" size={20} />
                      <h2 className="font-pixel text-sm">CÓDIGO GML</h2>
                    </div>
                    {generatedCode && (
                      <div className="flex gap-2">
                        <button onClick={() => copyToClipboard(generatedCode)} className="p-1 hover:text-retro-neon-blue" title="Copiar">
                          <Copy size={18} />
                        </button>
                        <button onClick={() => downloadTxt('gml_code', generatedCode)} className="p-1 hover:text-retro-neon-green" title="Baixar .txt">
                          <Download size={18} />
                        </button>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 bg-retro-black border-2 border-retro-purple-light p-4 font-mono text-sm overflow-auto max-h-[500px] relative">
                    {isGenerating ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-retro-black/80 z-10">
                        <div className="w-12 h-12 border-4 border-retro-neon-blue border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="font-pixel text-[10px] animate-pulse">PROCESSANDO DADOS...</p>
                      </div>
                    ) : null}
                    
                    {generatedCode ? (
                      <pre className="text-retro-neon-green whitespace-pre-wrap">
                        {generatedCode}
                      </pre>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center opacity-30 text-center">
                        <Terminal size={48} className="mb-4" />
                        <p>Aguardando comando...</p>
                      </div>
                    )}
                  </div>

                  {generatedCode && (
                    <div className="mt-4 space-y-4">
                      <div className="flex flex-wrap gap-2">
                        <button onClick={handleOptimize} className="pixel-button bg-retro-purple-light text-white text-[8px] flex items-center gap-1">
                          <Cpu size={12} /> OTIMIZAR
                        </button>
                        <button onClick={handleExplain} className="pixel-button bg-retro-purple-light text-white text-[8px] flex items-center gap-1">
                          <Info size={12} /> EXPLICAR
                        </button>
                      </div>

                      <div className="border-t-2 border-retro-purple-light pt-4 flex justify-between items-center">
                        <div className="flex gap-4">
                          <button 
                            onClick={() => setShowSaveModal(true)}
                            className="pixel-button-green flex items-center gap-2"
                          >
                            TESTEI E FUNCIONOU <CheckCircle2 size={16} />
                          </button>
                          <button 
                            onClick={() => handleGenerate()}
                            className="pixel-button bg-red-500 text-white flex items-center gap-2"
                          >
                            PRECISA DE AJUSTE <XCircle size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {explanation && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="pixel-card bg-retro-black/80 border-retro-neon-blue"
                  >
                    <div className="flex items-center gap-2 mb-2 text-retro-neon-blue">
                      <Info size={18} />
                      <h3 className="font-pixel text-[10px]">EXPLICAÇÃO DO SISTEMA</h3>
                    </div>
                    <div className="text-sm opacity-90 leading-relaxed whitespace-pre-wrap">
                      {explanation}
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'library' && (
            <motion.div 
              key="library"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="pixel-card flex flex-col md:flex-row gap-4 justify-between items-center">
                <div className="relative flex-1 w-full">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-retro-purple-light" size={18} />
                  <input 
                    type="text" 
                    placeholder="Buscar na biblioteca..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pixel-input"
                  />
                </div>
                <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
                  <button 
                    onClick={() => setSelectedCategory('Todos')}
                    className={`pixel-button text-[8px] ${selectedCategory === 'Todos' ? 'bg-retro-neon-blue' : 'bg-white'}`}
                  >
                    TODOS
                  </button>
                  {CATEGORIES.map(cat => (
                    <button 
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`pixel-button text-[8px] ${selectedCategory === cat ? 'bg-retro-neon-blue' : 'bg-white'}`}
                    >
                      {cat.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredLibrary.map((item) => (
                  <motion.div 
                    layout
                    key={item.id}
                    className="pixel-card flex flex-col group"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="bg-retro-neon-blue text-retro-black px-2 py-0.5 text-[8px] font-pixel">
                        {item.category}
                      </span>
                      <button 
                        onClick={() => handleDeleteLibraryItem(item.id!)}
                        className="text-retro-purple-light hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <h3 className="font-pixel text-sm mb-2 group-hover:text-retro-neon-blue transition-colors">{item.title}</h3>
                    <p className="text-xs opacity-60 mb-4 line-clamp-2 italic">"{item.prompt}"</p>
                    
                    <div className="mt-auto flex gap-2">
                      <button 
                        onClick={() => {
                          setPrompt(item.prompt);
                          setGeneratedCode(item.code);
                          setActiveTab('generator');
                        }}
                        className="pixel-button bg-white text-retro-black text-[8px] flex-1"
                      >
                        REUTILIZAR
                      </button>
                      <button 
                        onClick={() => copyToClipboard(item.code)}
                        className="pixel-button bg-retro-purple-light text-white text-[8px]"
                      >
                        <Copy size={12} />
                      </button>
                      <button 
                        onClick={() => downloadTxt(item.title, item.code)}
                        className="pixel-button bg-retro-neon-green text-retro-black text-[8px]"
                      >
                        <Download size={12} />
                      </button>
                    </div>
                  </motion.div>
                ))}
                {filteredLibrary.length === 0 && (
                  <div className="col-span-full py-20 text-center opacity-30">
                    <Book size={64} className="mx-auto mb-4" />
                    <p className="font-pixel">NENHUM CÓDIGO ENCONTRADO</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div 
              key="history"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="pixel-card"
            >
              <div className="flex items-center gap-2 mb-6">
                <History className="text-retro-neon-blue" size={24} />
                <h2 className="font-pixel text-lg">HISTÓRICO DE GERAÇÃO</h2>
              </div>
              <div className="space-y-4">
                {history.map((item) => (
                  <div key={item.id} className="border-2 border-retro-purple-light p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-retro-purple-light/20 transition-colors">
                    <div>
                      <p className="font-pixel text-[10px] text-retro-neon-blue mb-1">
                        {new Date(item.created_at).toLocaleString()}
                      </p>
                      <p className="text-lg">"{item.prompt}"</p>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => {
                          setPrompt(item.prompt);
                          setGeneratedCode(item.code);
                          setActiveTab('generator');
                        }}
                        className="pixel-button bg-white text-retro-black text-[8px]"
                      >
                        CARREGAR
                      </button>
                      <button 
                        onClick={() => copyToClipboard(item.code)}
                        className="pixel-button bg-retro-purple-light text-white text-[8px]"
                      >
                        COPIAR
                      </button>
                    </div>
                  </div>
                ))}
                {history.length === 0 && (
                  <div className="text-center py-10 opacity-30">
                    <p>Nenhum histórico disponível.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="p-4 text-center border-t-4 border-white bg-retro-purple">
        <p className="font-pixel text-[8px] opacity-50">
          © 2026 GML CODE GENERATOR PRO - POWERED BY GEMINI AI
        </p>
      </footer>

      {/* Save Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-retro-black/90 flex items-center justify-center z-50 p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="pixel-card max-w-md w-full"
          >
            <h2 className="font-pixel text-sm mb-6 text-retro-neon-green">SALVAR NA BIBLIOTECA</h2>
            <div className="space-y-4">
              <div>
                <label className="block font-pixel text-[8px] mb-2">TÍTULO DO CÓDIGO</label>
                <input 
                  type="text" 
                  value={saveData.title}
                  onChange={(e) => setSaveData({...saveData, title: e.target.value})}
                  placeholder="Ex: Player Movement"
                  className="w-full pixel-input"
                />
              </div>
              <div>
                <label className="block font-pixel text-[8px] mb-2">CATEGORIA</label>
                <select 
                  value={saveData.category}
                  onChange={(e) => setSaveData({...saveData, category: e.target.value as GMLCategory})}
                  className="w-full pixel-input bg-retro-black"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-4 pt-4">
                <button 
                  onClick={handleSaveClick}
                  className="pixel-button-green flex-1"
                >
                  SALVAR
                </button>
                <button 
                  onClick={() => { playRetroClick(); setShowSaveModal(false); }}
                  className="pixel-button bg-white text-retro-black flex-1"
                >
                  CANCELAR
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Mobile Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-retro-purple border-t-4 border-white p-2 flex justify-around z-20">
        <button onClick={() => handleTabChange('generator')} className={`p-2 ${activeTab === 'generator' ? 'text-retro-neon-blue' : 'text-white'}`}>
          <Terminal size={24} />
        </button>
        <button onClick={() => handleTabChange('library')} className={`p-2 ${activeTab === 'library' ? 'text-retro-neon-green' : 'text-white'}`}>
          <Book size={24} />
        </button>
        <button onClick={() => handleTabChange('history')} className={`p-2 ${activeTab === 'history' ? 'text-retro-neon-blue' : 'text-white'}`}>
          <History size={24} />
        </button>
      </div>
    </div>
  );
}
