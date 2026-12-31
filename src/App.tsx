import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ChatbotWidget } from './components/nova/ChatbotWidget';
import { CartProvider } from './context/CartContext';
import { CartPage } from './pages/nova/CartPage';
import { HelpCentrePage } from './pages/nova/HelpCentrePage';
import { HomePage } from './pages/nova/HomePage';
import { OrdersPage } from './pages/nova/OrdersPage';
import { ProductDetailsPage } from './pages/nova/ProductDetailsPage';
import { ProductsPage } from './pages/nova/ProductsPage';
import { StorePage } from './pages/nova/StorePage';

export function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/store" element={<StorePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/help" element={<HelpCentrePage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ChatbotWidget />
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;
