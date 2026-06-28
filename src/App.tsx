// 是以成功與 Antigravity AI 助手結合！
import { useState, useEffect, useRef } from 'react';
import { querySymbol } from './utils/symbolData';
import { Compass, HelpCircle, Map, Eye, EyeOff } from 'lucide-react';
import './App.css';

// ==========================================
// 靜態常數定義
// ==========================================
const COL_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N'];
const ROWS_COUNT = 20;

function App() {
  // ==========================================
  // 狀態與 Ref 定義
  // ==========================================
  const [inputCoords, setInputCoords] = useState<string>('D5');
  const [resolvedSymbol, setResolvedSymbol] = useState<'O' | 'W' | 'none'>('O');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showMap, setShowMap] = useState<boolean>(true);
  
  const inputRef = useRef<HTMLInputElement>(null);

  // ==========================================
  // 核心邏輯與副作用
  // ==========================================

  // 1. 自動聚焦與全選輸入框
  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();

    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName !== 'BUTTON' && !target.closest('.tab-button') && target.tagName !== 'INPUT') {
        inputRef.current?.focus();
      }
    };

    document.addEventListener('click', handleGlobalClick);
    return () => document.removeEventListener('click', handleGlobalClick);
  }, []);

  // 2. 即時驗證與符號查詢 (從唯讀的 symbolData 中查詢)
  useEffect(() => {
    const val = inputCoords.trim().toUpperCase();
    if (!val) {
      setErrorMsg('請輸入座標');
      return;
    }

    const match = val.match(/^([A-N])(20|1[0-9]|[1-9])$/);
    if (!match) {
      setErrorMsg('請輸入 A1 ~ N20 之間的座標 (例如 D5)');
      return;
    }

    setErrorMsg(null);
    setResolvedSymbol(querySymbol(val));
  }, [inputCoords]);

  // ==========================================
  // 事件處理函數
  // ==========================================

  // 地圖格點點擊
  const handleCellClick = (col: string, row: number) => {
    setInputCoords(`${col}${row}`);
    setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 0);
  };

  // 輸入變動處理
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    const val = rawVal.trim().toUpperCase();
    const prefixMatch = val.match(/^([A-N])(20|1[0-9]|[1-9])/);
    
    setInputCoords(prefixMatch ? prefixMatch[0] : rawVal);
  };

  // 解析行列索引
  const getActiveIndices = () => {
    const match = inputCoords.trim().toUpperCase().match(/^([A-N])(20|1[0-9]|[1-9])$/);
    if (!match) return null;
    return {
      col: COL_LABELS.indexOf(match[1]),
      row: parseInt(match[2], 10) - 1
    };
  };

  const activeIdx = getActiveIndices();

  // ==========================================
  // 局部渲染函數
  // ==========================================

  // A. 查詢結果面板
  const renderQueryCard = () => {
    return (
      <div className="query-result-card">
        {/* 輸入欄位 */}
        <div className="w-full flex flex-col items-center gap-2">
          <label className="text-xs text-[#9ca3af] font-mono tracking-widest uppercase">
            輸入或選取位置
          </label>
          <input
            ref={inputRef}
            type="text"
            value={inputCoords}
            onChange={handleInputChange}
            className="input-field text-3xl font-bold tracking-widest text-center w-full max-w-[240px] uppercase rounded-xl py-3 focus:shadow-neon-purple transition-all"
            placeholder="如 D5"
          />
        </div>

        {/* 錯誤警告或符號結果 */}
        {errorMsg ? (
          <div className="error-banner animate-pulse">
            <HelpCircle size={14} />
            <span>{errorMsg}</span>
          </div>
        ) : (
          <div className="w-full flex flex-col items-center gap-4 border-t border-white/5 pt-6">
            <span className="text-xxs text-[#6b7280] font-mono tracking-widest">目前位置符號</span>
            
            <div className="flex flex-col items-center gap-3">
              {resolvedSymbol === 'O' && (
                <div className="flex flex-col items-center gap-3 animate-fade-in">
                  <div className="symbol-avatar avatar-circle-blue"></div>
                  <span className="text-xl font-bold text-circle-blue tracking-wide">
                    藍色空心圈 ◯
                  </span>
                </div>
              )}

              {resolvedSymbol === 'W' && (
                <div className="flex flex-col items-center gap-3 animate-fade-in">
                  <div className="symbol-avatar avatar-crown-yellow">
                    <span className="text-4xl text-[#fbbf24] font-bold">👑</span>
                  </div>
                  <span className="text-xl font-bold text-crown-yellow tracking-wide">
                    黃色皇冠 👑
                  </span>
                </div>
              )}

              {resolvedSymbol === 'none' && (
                <div className="flex flex-col items-center gap-3 animate-fade-in">
                  <div className="symbol-avatar avatar-cross-red">
                    <span className="text-4xl text-[#ef4444] font-bold">✕</span>
                  </div>
                  <span className="text-xl font-bold text-cross-red tracking-wide">
                    紅色叉叉 ✕
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  // B. 14x20 互動對照地圖
  const renderMapGrid = () => {
    return (
      <div className="glass-panel p-6 w-full flex flex-col gap-3 animate-fade-in">
        {/* 地圖標題列 */}
        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <div className="flex items-center gap-2">
            <Map size={16} className="text-violet-400" />
            <span className="text-sm font-semibold text-[#9ca3af] font-mono">14 × 20 對照地圖</span>
          </div>
        </div>

        {/* 滾動網格主體 */}
        <div className="overflow-x-auto w-full py-2">
          <div className="min-w-[560px] map-grid-15 text-center">
            
            {/* 1. 頂部 A ~ N 欄標籤 */}
            <div className="h-6 flex items-center justify-center text-xxs font-mono text-[#6b7280]"></div>
            {COL_LABELS.map((col, idx) => {
              const isActive = activeIdx?.col === idx;
              return (
                <div
                  key={col}
                  className={`h-6 flex items-center justify-center text-xxs font-mono font-bold transition-colors col-header ${isActive ? 'col-active text-violet-400 font-extrabold scale-110' : 'text-[#9ca3af]'}`}
                >
                  {col}
                </div>
              );
            })}

            {/* 2. 縱向 20 列格點 */}
            {Array.from({ length: ROWS_COUNT }).map((_, rIdx) => {
              const rowNum = rIdx + 1;
              const isRowActive = activeIdx?.row === rIdx;
              return (
                <div key={rowNum} className="contents">
                  {/* 左側 1 ~ 20 列號 */}
                  <div
                    className={`h-6 flex items-center justify-center text-xxs font-mono font-bold transition-colors row-header ${isRowActive ? 'row-active text-violet-400 font-extrabold scale-110' : 'text-[#9ca3af]'}`}
                  >
                    {rowNum}
                  </div>

                  {/* 14 欄資料格 */}
                  {COL_LABELS.map((col, cIdx) => {
                    const cellId = `${col}${rowNum}`;
                    const symbol = querySymbol(cellId);
                    const isCellActive = activeIdx?.row === rIdx && activeIdx?.col === cIdx;

                    return (
                      <div
                        key={cellId}
                        onClick={() => handleCellClick(col, rowNum)}
                        className={`map-cell ${isCellActive ? 'cell-active' : ''}`}
                        title={cellId}
                      >
                        {symbol === 'O' && (
                          <span className="text-xxs text-circle-blue font-bold">◯</span>
                        )}
                        {symbol === 'W' && (
                          <span className="text-xxs text-crown-yellow font-bold">👑</span>
                        )}
                        {symbol === 'none' && (
                          <span className="text-xxs text-cross-red font-bold">✕</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // ==========================================
  // 主要元件渲染
  // ==========================================
  return (
    <div className="min-h-screen flex flex-col justify-between select-none relative max-w-[480px] mx-auto w-full">
      {/* 頁首 */}
      <header className="border-b bg-black-30 sticky top-0 z-40">
        <div className="w-full px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#0f172a] flex items-center justify-center text-white shadow">
              <Compass size={18} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#0f172a] m-0 tracking-tight">
                隱形的迷宮
              </h1>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {/* 隱藏/顯示地圖按鈕 */}
            <button
              onClick={() => setShowMap(!showMap)}
              className="tab-button"
            >
              {showMap ? <EyeOff size={14} /> : <Eye size={14} />}
              <span>{showMap ? '隱藏網格地圖' : '顯示網格地圖'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* 主體區 */}
      <main className="flex-1 w-full px-4 py-6 flex flex-col items-center gap-6 justify-center z-10">
        {renderQueryCard()}
        {showMap && renderMapGrid()}
      </main>

      {/* 頁尾 */}
      <footer className="border-t py-4 bg-black-30 text-center text-xxs text-[#4b5563] font-mono">
        <span>隱形的迷宮 符號映射 · 簡潔、專注、精準</span>
      </footer>
    </div>
  );
}

export default App;
