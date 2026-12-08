'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import DetailHeroGallerySlider from "@/shared/ui/DetailHeroGallerySlider";

const ModalGallery = ({ isOpen, onClose, title, description, images }) => {
  const [isClosing, setIsClosing] = useState(false);
  const [mounted, setMounted] = useState(false);
  const overlayRef = useRef(null);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  const handleClose = useCallback(() => {
    setIsClosing(true);
    setTimeout(() => {
      onClose();
      setIsClosing(false);
    }, 300);
  }, [onClose]);

  const handleOverlayClick = useCallback((e) => {
    if (e.target === overlayRef.current || e.target.dataset.overlay === 'true') {
      handleClose();
    }
  }, [handleClose]);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') handleClose();
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);

      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = 'hidden';
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);

      if (isOpen) {
        document.body.style.overflow = '';
        document.body.style.paddingRight = '';
      }
    };
  }, [isOpen, handleClose]);

  
  if (!mounted) return null;
  if (!isOpen && !isClosing) return null;

  const modalContent = (
    <>
      <style>{`
        @keyframes modalOverlayIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes modalOverlayOut {
          from { opacity: 1; }
          to { opacity: 0; }
        }
        @keyframes modalContentIn {
          from {
            opacity: 0;
            transform: translateY(60px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes modalContentOut {
          from {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
          to {
            opacity: 0;
            transform: translateY(40px) scale(0.98);
          }
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          overflow-y: auto;
          overflow-x: hidden;
          overscroll-behavior: contain;
        }

        .modal-overlay.is-entering {
          animation: modalOverlayIn 0.3s ease forwards;
          background: rgba(0, 0, 0, 0.55);
          backdrop-filter: blur(4px);
          -webkit-backdrop-filter: blur(4px);
        }

        .modal-overlay.is-closing {
          animation: modalOverlayOut 0.25s ease forwards;
          pointer-events: none;
        }

        .modal-overlay::-webkit-scrollbar {
          width: 8px;
        }
        .modal-overlay::-webkit-scrollbar-track {
          background: transparent;
        }
        .modal-overlay::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.25);
          border-radius: 100px;
          border: 2px solid transparent;
          background-clip: padding-box;
        }
        .modal-overlay::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.45);
          border: 2px solid transparent;
          background-clip: padding-box;
        }
        .modal-overlay {
          scrollbar-width: thin;
          scrollbar-color: rgba(255,255,255,0.25) transparent;
        }

        .modal-content-wrapper {
          display: flex;
          justify-content: center;
          align-items: flex-start;
          min-height: 100%;
          padding: 60px 20px 40px;
        }

        .modal-card {
          position: relative;
          width: 100%;
          max-width: 1100px;
          background: #fff;
          border-radius: 32px;
          box-shadow:
            0 25px 80px -12px rgba(0, 0, 0, 0.35),
            0 0 0 1px rgba(0, 0, 0, 0.03);
          animation: modalContentIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        .modal-card.is-closing {
          animation: modalContentOut 0.2s ease forwards;
        }

        .modal-close-btn {
          position: absolute;
          top: -16px;
          right: -16px;
          width: 40px;
          height: 40px;
          background: #fff;
          border: none;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          z-index: 20;
          box-shadow: 0 4px 20px rgba(33, 42, 51, 0.15);
          transition: all 0.2s ease;
          color: #212A33;
        }
        .modal-close-btn:hover {
          box-shadow: 0 6px 28px rgba(33, 42, 51, 0.22);
          transform: scale(1.08);
        }
        .modal-close-btn:active {
          transform: scale(0.95);
        }

        .lg-outer,
        #lightgallery,
        .lg-backdrop {
          z-index: 10000 !important;
        }

        @media (max-width: 768px) {
          .modal-content-wrapper {
            padding: 30px 10px 20px;
          }
          .modal-card {
            border-radius: 24px;
          }
          .modal-close-btn {
            top: -12px;
            right: -6px;
            width: 36px;
            height: 36px;
          }
        }
      `}</style>

      <div
        ref={overlayRef}
        className={`modal-overlay ${isClosing ? 'is-closing' : 'is-entering'}`}
        onClick={handleOverlayClick}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="modal-content-wrapper" data-overlay="true">
          <div className={`modal-card ${isClosing ? 'is-closing' : ''}`}>
            <button
              onClick={handleClose}
              className="modal-close-btn"
              aria-label="Закрыть"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <div className="pt-10 px-5 pb-5 md:px-8 md:pb-8">
              <div className="w-full rounded-2xl overflow-hidden mb-8">
                <DetailHeroGallerySlider images={images} />
              </div>

              <div className="px-2 md:px-8 pb-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
                  <h2 className="text-2xl md:text-[28px] font-bold text-[#212A33] leading-tight">
                    {title}
                  </h2>
                  <button className="btn-primary !px-[22px] !py-[20px] shrink-0">
                    Найти путешествие
                  </button>
                </div>

                {description && (
                  <p className="text-base leading-relaxed text-gray-500 whitespace-pre-line">
                    {description}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );

  return createPortal(modalContent, document.body);
};

export default ModalGallery;