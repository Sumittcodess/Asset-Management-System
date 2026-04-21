import React from 'react';

interface LoaderProps {
  /** If true, the loader will cover the entire screen. If false, it will cover its parent container. */
  fullScreen?: boolean;
}

export default function Loader({ fullScreen = false }: LoaderProps) {
  return (
    <div
      className={`flex items-center justify-center z-50 ${
        fullScreen
          ? 'fixed inset-0 bg-[#F9F4EE]/80'
          : 'absolute inset-0 bg-white/60 backdrop-blur-sm'
      }`}
    >
      {/* Injecting the custom Uiverse CSS directly here ensures 
        this component is 100% portable without config changes. 
      */}
      <style>{`
        .loader-container {
          position: relative;
          width: 54px;
          height: 40px;
        }

        .jimu-primary-loading:before,
        .jimu-primary-loading:after {
          position: absolute;
          top: 0;
          content: '';
        }

        .jimu-primary-loading:before {
          left: -19.992px;
        }

        .jimu-primary-loading:after {
          left: 19.992px;
          -webkit-animation-delay: 0.32s !important;
          animation-delay: 0.32s !important;
        }

        .jimu-primary-loading:before,
        .jimu-primary-loading:after,
        .jimu-primary-loading {
          background: #122B4F; /* Updated to your Brand Navy */
          -webkit-animation: loading-keys-app-loading 0.8s infinite ease-in-out;
          animation: loading-keys-app-loading 0.8s infinite ease-in-out;
          width: 13.6px;
          height: 32px;
        }

        .jimu-primary-loading {
          text-indent: -9999em;
          margin: auto;
          position: absolute;
          right: calc(50% - 6.8px);
          top: calc(50% - 16px);
          -webkit-animation-delay: 0.16s !important;
          animation-delay: 0.16s !important;
        }

        @-webkit-keyframes loading-keys-app-loading {
          0%,
          80%,
          100% {
            opacity: .75;
            box-shadow: 0 0 #122B4F;
            height: 32px;
          }

          40% {
            opacity: 1;
            box-shadow: 0 -8px #122B4F;
            height: 40px;
          }
        }

        @keyframes loading-keys-app-loading {
          0%,
          80%,
          100% {
            opacity: .75;
            box-shadow: 0 0 #122B4F;
            height: 32px;
          }

          40% {
            opacity: 1;
            box-shadow: 0 -8px #122B4F;
            height: 40px;
          }
        }
      `}</style>

      <div className="loader-container">
        <div className="jimu-primary-loading"></div>
      </div>
    </div>
  );
}
