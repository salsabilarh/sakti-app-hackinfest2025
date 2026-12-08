/**
 * features/auth/components/AuthLayout.jsx
 * Kerangka halaman login, daftar, dan lupa password: panel brand di kiri (desktop)
 * dan formulir di kanan. Di layar kecil hanya formulir dengan logo di atasnya.
 */

import React from 'react';
import { Helmet } from 'react-helmet';
import BrandLogo from '@/components/layout/BrandLogo';

const HIGHLIGHTS = [
  'Katalog layanan SUCOFINDO dalam satu tempat',
  'Marketing kit siap unduh untuk tim pemasaran',
  'Asisten virtual untuk menjawab pertanyaan layanan',
];

/**
 * @param {object} props
 * @param {string} props.pageTitle - judul tab browser
 * @param {string} props.title
 * @param {string} props.description
 * @param {React.ReactNode} props.children - formulir
 * @param {React.ReactNode} [props.footer] - tautan pindah halaman di bawah formulir
 */
export default function AuthLayout({ pageTitle, title, description, children, footer }) {
  return (
    <>
      <Helmet><title>{pageTitle} | SAKTI Platform</title></Helmet>

      <div className="flex min-h-screen bg-white">
        <aside className="relative hidden w-[44%] max-w-xl flex-col justify-between overflow-hidden bg-primary p-12 text-white lg:flex">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(700px_circle_at_0%_0%,rgba(255,255,255,0.16),transparent),radial-gradient(600px_circle_at_100%_100%,rgba(56,189,248,0.18),transparent)]"
            aria-hidden="true"
          />
          <div className="relative inline-flex w-fit rounded-2xl bg-white px-5 py-3 shadow-sm">
            <BrandLogo className="h-12" />
          </div>
          <div className="relative">
            <h2 className="text-3xl font-bold leading-tight">Service Knowledge Platform</h2>
            <p className="mt-3 max-w-sm text-blue-100">
              Satu pintu untuk mengenal, menawarkan, dan mendokumentasikan layanan PT SUCOFINDO.
            </p>
            <ul className="mt-8 space-y-3">
              {HIGHLIGHTS.map((text) => (
                <li key={text} className="flex items-start gap-3 text-sm text-blue-50">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-sky-300" aria-hidden="true" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <p className="relative text-xs text-blue-200">© {new Date().getFullYear()} PT SUCOFINDO</p>
        </aside>

        <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-md">
            <BrandLogo className="mb-8 h-12 lg:hidden" />
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">{title}</h1>
            <p className="mt-1.5 text-sm text-gray-600">{description}</p>
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-8 border-t border-gray-100 pt-6 text-center text-sm text-gray-600">{footer}</div>}
          </div>
        </main>
      </div>
    </>
  );
}
