/**
 * @file features/dashboard/pages/Dashboard.jsx
 * @description Halaman utama setelah login. Menampilkan banner sambutan dan
 *   asisten virtual Botpress yang disematkan (embedded webchat).
 *
 *   Seluruh logika Botpress ada di hooks/useBotpressWebchat.js.
 */

import React, { useRef } from 'react';
import { Helmet }       from 'react-helmet';
import { motion }       from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { useAuth }       from '@/store/AuthContext';
import WelcomeBanner     from '../components/WelcomeBanner';
import { useBotpressWebchat } from '../hooks/useBotpressWebchat';

function Dashboard() {
  const { user } = useAuth();
  const webchatHostRef = useRef(null);
  useBotpressWebchat(webchatHostRef);

  return (
    <>
      <Helmet>
        <title>Dashboard | SAKTI Platform</title>
        <meta
          name="description"
          content="Selamat datang di SAKTI Dashboard - pusat manajemen layanan dan analitik."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Helmet>

      <div className="space-y-6 sm:space-y-8">
        <WelcomeBanner userName={user?.full_name} />

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          <Card className="border-0 shadow-lg">
            <CardHeader className="space-y-1">
              <CardTitle className="text-lg sm:text-xl">Asisten Virtual SAKTI</CardTitle>
              <p className="text-gray-600 text-sm sm:text-base">
                Tanyakan apa saja tentang layanan dan dokumentasi kami
              </p>
            </CardHeader>

            <CardContent>
              <div className="relative w-full h-[60vh] sm:h-[65vh] lg:h-[70vh] rounded-xl overflow-hidden border">
                {/* Container #webchat dipasang oleh useBotpressWebchat */}
                <div ref={webchatHostRef} className="absolute inset-0" />
              </div>
            </CardContent>
          </Card>
        </motion.section>
      </div>
    </>
  );
}

export default Dashboard;