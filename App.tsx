import React, { useState, useEffect, useMemo } from 'react';
import { Search, Upload, RefreshCw, Database, Info, FileText } from 'lucide-react';
import { DrugData } from './types';
import FileUpload from './components/FileUpload';
import DrugList from './components/DrugList';

const LOCAL_STORAGE_KEY = 'pharmalocate_data_v1';
const LOCAL_STORAGE_META_KEY = 'pharmalocate_meta_v1';

function App() {
  const [drugs, setDrugs] = useState<DrugData[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  // Load from local storage on mount
  useEffect(() => {
    const savedData = localStorage.getItem(LOCAL_STORAGE_KEY);
    const savedMeta = localStorage.getItem(LOCAL_STORAGE_META_KEY);
    
    if (savedData) {
      try {
        setDrugs(JSON.parse(savedData));
      } catch (e) {
        console.error("Failed to parse saved data");
      }
    }

    if (savedMeta) {
      try {
        const meta = JSON.parse(savedMeta);
        setLastUpdated(meta.date);
        setFileName(meta.fileName);
      } catch (e) {
        console.error("Failed to parse meta");
      }
    }
  }, []);

  const handleDataLoaded = (data: DrugData[], name: string) => {
    setDrugs(data);
    const now = new Date().toLocaleString('zh-TW', { hour12: false });
    setLastUpdated(now);
    setFileName(name);

    // Save to local storage
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
    localStorage.setItem(LOCAL_STORAGE_META_KEY, JSON.stringify({
      date: now,
      fileName: name
    }));
  };

  const filteredDrugs = useMemo(() => {
    if (!searchTerm) return [];
    
    const lowerTerm = searchTerm.toLowerCase();
    return drugs.filter(drug => 
      drug.drugName.toLowerCase().includes(lowerTerm) || 
      drug.hospitalCode.toLowerCase().includes(lowerTerm)
    );
  }, [drugs, searchTerm]);

  const displayDrugs = searchTerm ? filteredDrugs : drugs.slice(0, 50);
  const totalCount = drugs.length;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-primary-100 selection:text-primary-900">
      
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="bg-primary-600 p-2 rounded-lg text-white">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 tracking-tight">
                  PharmaLocate
                </h1>
                <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider hidden sm:block">
                  藥品儲位查詢系統
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsUploadOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white text-sm font-medium rounded-lg transition-colors shadow-sm active:scale-95"
            >
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">匯入資料</span>
              <span className="sm:hidden">匯入</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Status Bar */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center gap-3 text-gray-600">
            <div className="bg-blue-50 p-2 rounded-full">
              <FileText className="w-4 h-4 text-primary-600" />
            </div>
            <div>
              <span className="block text-xs text-gray-400">目前檔案</span>
              <span className="font-medium text-gray-900">{fileName || '尚未匯入檔案'}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
             <div className="flex items-center gap-3 text-gray-600">
              <div className="bg-green-50 p-2 rounded-full">
                <Database className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <span className="block text-xs text-gray-400">總筆數</span>
                <span className="font-medium text-gray-900">{totalCount} 筆藥品</span>
              </div>
            </div>

            {lastUpdated && (
              <div className="flex items-center gap-3 text-gray-600 border-l border-gray-100 pl-6">
                <div className="bg-orange-50 p-2 rounded-full">
                  <RefreshCw className="w-4 h-4 text-orange-600" />
                </div>
                <div>
                  <span className="block text-xs text-gray-400">最後更新</span>
                  <span className="font-medium text-gray-900">{lastUpdated}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-2xl mx-auto mb-10 group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400 group-focus-within:text-primary-500 transition-colors" />
          </div>
          <input
            type="text"
            className="block w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 shadow-sm transition-all text-lg"
            placeholder="輸入院內碼或藥品名稱搜尋..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
            <span className="text-xs text-gray-300 border border-gray-200 rounded px-2 py-1">
              ESC 清除
            </span>
          </div>
        </div>

        {/* Results */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            查詢結果
            {searchTerm && <span className="text-sm font-normal text-gray-500">({filteredDrugs.length} 筆)</span>}
          </h2>
        </div>

        <DrugList data={displayDrugs} searchTerm={searchTerm} />
      </main>

      {/* Footer Info */}
      <footer className="border-t border-gray-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto py-6 px-4 flex flex-col md:flex-row items-center justify-between text-sm text-gray-500">
          <div className="flex items-center gap-2 mb-2 md:mb-0">
            <Info className="w-4 h-4" />
            <span>本系統為離線瀏覽器端應用，資料僅儲存於此裝置。</span>
          </div>
          <div>
            &copy; {new Date().getFullYear()} PharmaLocate. All rights reserved.
          </div>
        </div>
      </footer>

      {/* Modals */}
      <FileUpload 
        isOpen={isUploadOpen} 
        onClose={() => setIsUploadOpen(false)} 
        onDataLoaded={handleDataLoaded} 
      />
    </div>
  );
}

export default App;