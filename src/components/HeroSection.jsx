// src/components/HeroSection.jsx
import React from "react";
import { Link } from "react-router-dom";
import heroBg from "../assets/hero-bg-autumn-winter-2026-2027.jpg";
import "./HeroSection.css";

const trustFeatures = [
  "صنع في الجزائر",
  "كتان وصوف طبيعي",
  "دفع عند الاستلام",
];

const HeroSection = () => (
  <section
    dir="rtl"
    className="hero-section relative flex flex-col min-h-[80vh] text-white"
  >
    {/* Background Image */}
    <img
      src={heroBg}
      alt=""
      aria-hidden="true"
      className="absolute inset-0 w-full h-full object-cover"
      loading="eager"
      decoding="async"
    />

    {/* Overlay for readability */}
    <div className="absolute inset-0 bg-black bg-opacity-50" />

    {/* Main Content */}
    <div className="relative z-10 flex flex-col items-center justify-center flex-1 px-4 text-center">
      <h1 className="text-4xl md:text-5xl font-bold mb-6 drop-shadow-md">
        حكاية نسيج جزائري يعانق العصر
      </h1>
      <Link
        to="/explore"
        className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-6 rounded transition"
      >
        استكشاف
      </Link>
    </div>

    {/* Trust Features Bar */}
    <div className="relative z-10 bg-black bg-opacity-60 py-4">
      <ul className="flex flex-wrap justify-center gap-x-6 md:gap-x-8 text-sm text-center">
        {trustFeatures.map((item, idx) => (
          <li key={idx} className="flex items-center justify-center">
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default HeroSection;