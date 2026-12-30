import React, { useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { ToastContainer } from '../ui/ToastContainer';
import { ImportDataModal } from '../modals/ImportDataModal';
import { ConfirmDialog } from '../ui/Modal';
import { useBusiness } from '../../context/BusinessContext';
import type { ImportType } from '../../services/imports/importService';

const SIDEBAR_STORAGE_KEY = 'glow_beauty_sidebar_collapsed';

export const AppLayout: React.FC = () => {
  const navigate = useNavigate();
  const { loading, error, resetDemoData } = useBusiness();

  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importDefaultType, setImportDefaultType] = useState<ImportType | null>(null);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
    } catch {
      // ignore storage quota errors
    }
  }, [collapsed]);

  const openImportModal = (type: ImportType | null = null) => {
    setImportDefaultType(type);
    setImportModalOpen(true);
  };

  const handleConfirmReset = async () => {
    setResetting(true);
    try {
      await resetDemoData();
      setResetDialogOpen(false);
      navigate('/dashboard');
    } finally {
      setResetting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF7F0]">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#C6A46A] border-t-transparent" />
          <p className="text-sm font-medium text-[#302820]">
            Initializing Glow Beauty Store workspace...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF7F0] p-6">
        <div className="max-w-md rounded-xl border border-[#C94C4C]/30 bg-white p-6 text-center shadow-sm">
          <h2 className="text-lg font-semibold text-[#C94C4C]">Database Initialization Error</h2>
          <p className="mt-2 text-sm text-[#8A7B6B]">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#FAF7F0]">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenMobileMenu={() => setMobileOpen(true)}
          onOpenImportModal={() => openImportModal(null)}
          onOpenResetDialog={() => setResetDialogOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6">
          <Outlet context={{ openImportModal, openResetDialog: () => setResetDialogOpen(true) }} />
        </main>
      </div>

      <ImportDataModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        defaultType={importDefaultType}
      />

      <ConfirmDialog
        open={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
        onConfirm={handleConfirmReset}
        title="Reset Demo Data"
        message="Are you sure you want to reset all demo data? Any sales, products, customers, purchase orders, attendance, payroll, or settings changes you made in this browser will be lost and restored to the original Glow Beauty Store dataset."
        confirmLabel="Reset Demo Data"
        tone="danger"
        loading={resetting}
      />

      <ToastContainer />
    </div>
  );
};
