import React, { useRef, useState, useEffect } from "react";

const ProductCarousel = () => {
  const carouselRef = useRef(null);
  const [activeSlide, setActiveSlide] = useState(0);

  const products = [
    {
      id: 1,
      name: "قميص الأندلس المطرز",
      price: "5,900 دج",
      image: "https://picsum.photos/400/250?random=1",
      colors: ["Gold", "Silver"],
      sizes: ["S", "M", "L", "XL"]
    },
    {
      id: 2,
      name: "سترة القصبة الصوفية",
      price: "8,400 دج",
      image: "https://picsum.photos/400/250?random=2",
      colors: ["Beige", "Brown"],
      sizes: ["S", "M", "L", "XL"]
    }
  ];

  // Inject horizontal carousel styles
  useEffect(() => {
    const style = document.createElement("style");
    style.innerHTML = `
      .product-carousel { overflow-x: auto; scroll-snap-type: x; -webkit-overflow-scrolling: touch; padding: 12px 0; font-family: system-ui; }
      .product-track { display: flex; gap: 14px; }
      .product-card { flex: 0 0 260px; background: #fff; border: 1px solid #eee; border-radius: 10px; padding: 16px; text-align: center; scroll-snap-align: start; transition: box-shadow 0.2s; }
      .product-card img { width: 100%; height: 180px; object-fit: cover; border-radius: 8px; margin-bottom: 12px; }
      .product-card h3 { font-size: 13px; margin: 4px 0; }
      .product-card .price { color: #666; font-size: 12px; margin-bottom: 12px; }
      .color-circles { display: flex; justify-content: center; gap: 6px; margin: 8px 0; }
      .color-circle { width: 20px; height: 20px; border-radius: 50%; border: 2px solid #fff; background: #fff; cursor: pointer; flex-shrink: 0; }
      .size-buttons { display: flex; justify-content: center; gap: 6px; flex-wrap: wrap; margin: 8px 0; }
      .size-btn { padding: 5px 10px; border: 1px solid #ddd; border-radius: 20px; font-size: 12px; cursor: pointer; }
      .request-btn { width: 100%; padding: 10px; background: #2c3e50; color: #fff; border: none; border-radius: 8px; font-size: 14px; cursor: pointer; margin-top: 12px; font-weight: 500; }
      .pagination { display: flex; justify-content: center; gap: 6px; margin-top: 12px; }
      .pagination-dot { width: 10px; height: 10px; border-radius: 50%; background: #ccc; cursor: pointer; transition: background 0.2s; }
      .pagination-dot.active { background: #2c3e50; }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  const goTo = (idx) => {
    if (!carouselRef.current) return;
    setActiveSlide(idx);
    const cards = carouselRef.current.querySelectorAll(".product-card");
    if (idx >= cards.length) idx = cards.length - 1;
    if (idx < 0) idx = 0;
    const target = cards[idx];
    const scrollPos = target.offsetLeft - (carouselRef.current.clientWidth - target.offsetWidth) / 2;
    carouselRef.current.scrollTo({ left: scrollPos, behavior: "smooth" });
  };

  return (
    <div className="product-carousel">
      <div className="product-track" ref={carouselRef}>
        {products.map((p, i) => (
          <div key={p.id} className="product-card">
            <img src={p.image} alt={p.name} />
            <h3>{p.name}</h3>
            <div className="price">{p.price}</div>
            <div className="color-circles">
              {p.colors.map((c, ci) => (
                <div
                  key={ci}
                  className="color-circle"
                  onClick={() => alert(`Color ${c} selected for ${p.name}`)}
                />
              ))}
            </div>
            <div className="size-buttons">
              {p.sizes.map((s) => (
                <button key={s} className="size-btn">{s}</button>
              ))}
            </div>
            <button className="request-btn">اطلب الآن</button>
          </div>
        ))}
      </div>

      <div className="pagination">
        {products.map((_, i) => (
          <div
            key={i}
            className={`pagination-dot ${activeSlide === i ? "active" : ""}`}
            onClick={() => goTo(i)}
          />
        ))}
      </div>
    </div>
  );
};

export default ProductCarousel;