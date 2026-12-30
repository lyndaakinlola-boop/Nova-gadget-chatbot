import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { BusinessProvider } from './context/BusinessContext';
import { AppLayout } from './components/layout/AppLayout';
import { LandingPage } from './pages/Landing/LandingPage';
import { OverviewPage } from './pages/Overview/OverviewPage';
import { SalesPage } from './pages/Sales/SalesPage';
import { InventoryPage } from './pages/Inventory/InventoryPage';
import { CustomersPage } from './pages/Customers/CustomersPage';
import { SuppliersPage } from './pages/Suppliers/SuppliersPage';
import { PurchasesPage } from './pages/Purchases/PurchasesPage';
import { StaffPage } from './pages/Staff/StaffPage';
import { AttendancePage } from './pages/Attendance/AttendancePage';
import { PayrollPage } from './pages/Payroll/PayrollPage';
import { ReportsPage } from './pages/Reports/ReportsPage';
import { SettingsPage } from './pages/Settings/SettingsPage';

export function App() {
  return (
    <BusinessProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<OverviewPage />} />
            <Route path="/sales" element={<SalesPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/suppliers" element={<SuppliersPage />} />
            <Route path="/purchases" element={<PurchasesPage />} />
            <Route path="/staff" element={<StaffPage />} />
            <Route path="/attendance" element={<AttendancePage />} />
            <Route path="/payroll" element={<PayrollPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </BusinessProvider>
  );
}

export default App;
