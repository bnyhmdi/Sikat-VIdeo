import React from 'react';
import { RotateCcw, AlertTriangle } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full max-w-2xl mx-auto my-8 p-6 bg-[#FFE5E5] neo-border-thick neo-shadow text-center">
          <div className="flex items-center justify-center gap-2 mb-3 text-red-600">
            <AlertTriangle className="w-8 h-8 stroke-[2.5]" />
            <h2 className="font-['Space_Grotesk'] text-xl font-black text-black">
              TAMPILAN MENGALAMI KENDALA SESAAT
            </h2>
          </div>
          <p className="font-['Space_Grotesk'] text-sm text-gray-800 mb-4 font-bold">
            {this.state.error?.message || 'Terjadi kesalahan saat merender hasil media.'}
          </p>
          <button
            onClick={() => {
              this.setState({ hasError: false, error: null });
              if (this.props.onReset) this.props.onReset();
              else window.location.reload();
            }}
            className="py-2.5 px-6 bg-[#FFDE00] neo-border font-['Space_Grotesk'] text-sm font-black uppercase text-black neo-btn inline-flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Coba Sikat Ulang</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
