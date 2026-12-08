/**
 * @file features/dashboard/components/WelcomeBanner.jsx
 * @description Banner sambutan di halaman Dashboard yang menampilkan nama
 *   pengguna dan ilustrasi. Diekstrak dari Dashboard.jsx agar komponen
 *   halaman tetap ramping.
 */

import React from 'react';
import { motion } from 'framer-motion';

function WelcomeBanner({ userName }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative overflow-hidden rounded-2xl p-6 sm:p-8 text-white bg-gradient-to-r from-[#000476] to-indigo-800"
    >
      <div className="absolute top-3 left-3 hidden sm:block">
        <div className="bg-white/95 p-3 sm:p-4 rounded-2xl shadow-lg">
          <img
            src="/simbol.png"
            alt="SAKTI Symbol Logo"
            className="h-8 w-8 sm:h-12 sm:w-12"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-center">
        <div className="pl-0 sm:pl-20">
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">
            Selamat Datang, {userName}
          </h1>
          <p className="text-blue-100 text-base sm:text-lg">
            Jelajahi layanan dan dokumentasi dengan mudah melalui platform SAKTI
          </p>
        </div>

        <div className="justify-center hidden md:flex">
          <img
            className="w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg object-contain"
            alt="Ilustrasi dashboard menampilkan kolaborasi tim"
            src="https://images.unsplash.com/photo-1531497258014-b5736f376b1b"
            loading="lazy"
          />
        </div>
      </div>
    </motion.section>
  );
}

export default WelcomeBanner;