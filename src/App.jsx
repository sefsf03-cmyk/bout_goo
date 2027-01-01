// src/App.jsx
import React, { useState, useRef } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import ProductList from './components/ProductList';
import QuickOrderForm from './components/QuickOrderForm';

function App() {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const quickOrderRef = useRef(null);

  const handleOrderNow = (product) => {
    setSelectedProduct(product);
    if (quickOrderRef.current) {
      quickOrderRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  };

  return (
    <div className="app">
      <Header />

      <main>
        <section id="products">
          <ProductList onOrderNow={handleOrderNow} />
        </section>

        <section id="quick-order" ref={quickOrderRef}>
          <QuickOrderForm selectedProduct={selectedProduct} />
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default App;