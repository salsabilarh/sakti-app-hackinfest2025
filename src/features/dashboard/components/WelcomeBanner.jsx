/**
 * @file features/dashboard/components/WelcomeBanner.jsx
 * @description Banner sambutan di Dashboard. Gaya mengikuti PageHeader agar seragam.
 */

import React from 'react';

const BANNER_IMAGE = 'https://images.unsplash.com/photo-1531497258014-b5736f376b1b?w=720&auto=format&fit=crop';

function WelcomeBanner({ userName }) {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-primary px-6 py-8 text-white shadow-sm sm:px-8">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(800px_circle_at_15%_-20%,rgba(255,255,255,0.14),transparent)]"
        aria-hidden="true"
      />
      <div className="relative grid items-center gap-6 md:grid-cols-[1fr_auto]">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Selamat datang, {userName}</h1>
          <p className="mt-1 max-w-xl text-sm text-blue-100">
            Jelajahi katalog layanan, materi pemasaran, dan tanyakan apa saja kepada Asisten Virtual SAKTI.
          </p>
        </div>
        <img
          src={BANNER_IMAGE}
          alt=""
          width={360}
          height={200}
          loading="lazy"
          className="hidden h-40 w-72 rounded-xl object-cover md:block"
        />
      </div>
    </section>
  );
}

export default WelcomeBanner;
