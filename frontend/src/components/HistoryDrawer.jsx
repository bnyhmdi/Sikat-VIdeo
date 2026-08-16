import React from 'react';
import { X, Trash2, Download, History, ExternalLink, Sparkles, Film } from 'lucide-react';
import { sounds } from '../utils/audio';

export default function HistoryDrawer({
  isOpen,
  onClose,
  historyList = [],
  onClearHistory,
  onRemoveItem,
  onShowToast
}) {
  if (!isOpen) return null;

  const handleReDownload = (item) => {
    sounds.playBoing();
    const link = document.createElement('a');
    link.href = item.downloadUrl || '#';
    link.download = `SikatVideo_${item.platform}_${Date.now()}.mp4`;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onShowToast(`Mengunduh ulang: ${item.format}`);
  };

  const handleClear = () => {
    if (window.confirm("Yakin ingin menghapus seluruh riwayat unduhan?")) {
      sounds.playPop(200);
      onClearHistory();
      onShowToast("Riwayat unduhan telah dibersihkan!");
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] flex justify-end bg-black/60 backdrop-blur-xs animate-fade-in-up">
      
      {/* Backdrop click to close */}
      <div className="flex-1" onClick={onClose} />

      {/* Drawer Container */}
      <div className="w-full max-w-md bg-white border-l-[5px] border-black h-full flex flex-col justify-between p-6 shadow-[-8px_0px_0px_0px_rgba(0,0,0,1)] relative z-10 overflow-y-auto">
        
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b-4 border-black mb-6">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 bg-[#FFDE00] neo-border flex items-center justify-center">
                <History className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-['Space_Grotesk'] text-xl font-black text-black">
                  RIWAYAT SIKAT
                </h3>
                <span className="text-xs font-bold text-gray-500">
                  {historyList.length} video tersimpan
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                sounds.playPop(300);
                onClose();
              }}
              className="w-9 h-9 bg-[#FF5C5C] text-white neo-border flex items-center justify-center neo-btn rounded"
              title="Tutup Riwayat"
            >
              <X className="w-5 h-5 stroke-[3]" />
            </button>
          </div>

          {/* List of History Items */}
          {historyList.length === 0 ? (
            <div className="py-16 text-center flex flex-col items-center">
              <div className="w-20 h-20 bg-gray-100 neo-border rounded-full flex items-center justify-center mb-4 rotate-6">
                <Film className="w-10 h-10 text-gray-400" />
              </div>
              <h4 className="font-['Space_Grotesk'] text-lg font-black text-black mb-1">
                Belum Ada Video Disikat
              </h4>
              <p className="text-sm font-bold text-gray-500 max-w-xs">
                Tempel link TikTok, Reels, atau Shorts di halaman utama untuk mulai mengunduh!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {historyList.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#f9f9f9] p-3 neo-border relative group flex gap-3 items-center hover:bg-yellow-50/50 transition-colors"
                >
                  {/* Thumbnail */}
                  <img
                    src={item.coverUrl}
                    alt={item.title}
                    className="w-14 h-14 object-cover neo-border flex-shrink-0"
                  />

                  {/* Info */}
                  <div className="flex-1 overflow-hidden">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="bg-black text-white font-['Space_Grotesk'] text-[10px] font-black px-1.5 py-0.2 rounded">
                        {item.platformName}
                      </span>
                      <span className="text-[10px] font-bold text-gray-500">
                        {item.format} • {item.size}
                      </span>
                    </div>
                    <div className="font-['Space_Grotesk'] text-xs font-bold text-black truncate">
                      {item.title}
                    </div>
                    <div className="text-[10px] font-bold text-gray-500 truncate">
                      {item.author}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => handleReDownload(item)}
                      className="w-8 h-8 bg-[#FFDE00] neo-border-sm flex items-center justify-center neo-btn rounded"
                      title="Download Ulang"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onRemoveItem(item.id)}
                      className="w-8 h-8 bg-white hover:bg-[#FF5C5C] hover:text-white neo-border-sm flex items-center justify-center rounded transition-colors"
                      title="Hapus Dari Riwayat"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Actions */}
        {historyList.length > 0 && (
          <div className="pt-4 border-t-2 border-black/20 mt-4">
            <button
              onClick={handleClear}
              className="w-full py-2.5 bg-white hover:bg-[#FF5C5C] hover:text-white neo-border font-['Space_Grotesk'] text-xs font-black uppercase text-black neo-btn flex items-center justify-center gap-2 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Bersihkan Seluruh Riwayat</span>
            </button>
          </div>
        )}

      </div>

    </div>
  );
}
