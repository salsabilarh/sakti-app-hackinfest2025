/**
 * @file features/jasa/pages/DetailService.jsx
 * @description Detail satu layanan: informasi dasar, portfolio, sektor, manfaat,
 *   output, ruang lingkup, video, pelanggan, marketing kit, dan regulasi.
 */
import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft, Download, Building, Youtube, Star, ScrollText,
  LayoutDashboard, AlertCircle, CheckCircle2, FileText, Video,
  Globe, Info, Package, ChevronRight, Pencil, Briefcase
} from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import PageHeader from '@/components/common/PageHeader';
import SectionCard from '@/components/common/SectionCard';
import DownloadKitDialog from '@/features/marketing-kit/components/DownloadKitDialog';
import { FILE_TYPE_LABELS } from '@/constants';
import { getServiceById } from '@/services/servicesService';
import { useAuth } from '@/store/AuthContext';
import { canAccessMarketingKit, canManageCatalog } from '@/utils/permissions';
import { getYoutubeEmbedUrl } from '@/utils/youtube';
import { getErrorMessage } from '@/utils/errors';

// Komponen untuk memformat teks ruang lingkup
const StructuredContent = ({ text }) => {
  if (!text) return null;
  const lines = text.split('\n');
  const elements = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) { i++; continue; }
    const numberMatch = line.match(/^(\d+)\.\s+(.*)$/);
    if (numberMatch) {
      const number = numberMatch[1];
      const content = numberMatch[2];
      const subItems = [];
      let j = i + 1;
      while (j < lines.length) {
        const nextLine = lines[j].trim();
        const bulletMatch = nextLine.match(/^[•-]\s+(.*)$/);
        if (bulletMatch) {
          subItems.push(bulletMatch[1]);
          j++;
        } else break;
      }
      elements.push(
        <div key={i} className="mb-4">
          <div className="flex gap-2 items-start">
            <div className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-800 flex items-center justify-center text-sm font-bold">
              {number}
            </div>
            <div className="flex-1">
              <p className="text-gray-800 font-medium">{content}</p>
              {subItems.length > 0 && (
                <ul className="mt-2 space-y-1 ml-4">
                  {subItems.map((item, idx) => (
                    <li key={idx} className="flex gap-2 text-gray-600 text-sm">
                      <ChevronRight className="w-4 h-4 mt-0.5 text-indigo-400 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      );
      i = j;
      continue;
    }
    elements.push(<p key={i} className="text-gray-700 mb-2">{line}</p>);
    i++;
  }
  return <div className="space-y-3">{elements}</div>;
};

// Loading, Error, NotFound (sama)
const LoadingSkeleton = () => (
  <div aria-busy="true" aria-label="Memuat detail layanan">
    <div className="animate-pulse space-y-6">
      <div className="h-24 rounded-2xl bg-gray-200" />
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="h-64 bg-gray-100 rounded-2xl" />
          <div className="h-48 bg-gray-100 rounded-2xl" />
          <div className="h-40 bg-gray-100 rounded-2xl" />
        </div>
        <div className="space-y-6">
          <div className="h-56 bg-gray-100 rounded-2xl" />
          <div className="h-48 bg-gray-100 rounded-2xl" />
          <div className="h-40 bg-gray-100 rounded-2xl" />
        </div>
      </div>
    </div>
  </div>
);

const ErrorState = ({ message }) => (
  <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
      <AlertCircle className="h-8 w-8 text-red-400" />
    </div>
    <h2 className="text-xl font-semibold text-gray-900 mb-2">Gagal Memuat Layanan</h2>
    <p className="text-sm text-gray-500 max-w-sm mb-6">{message || 'Terjadi kesalahan. Silakan coba lagi.'}</p>
    <div className="flex gap-3 flex-wrap justify-center">
      <Button variant="outline" onClick={() => window.location.reload()}>Coba Lagi</Button>
      <Button asChild><Link to="/daftar-jasa">Kembali ke Daftar Layanan</Link></Button>
    </div>
  </div>
);

const NotFoundState = () => (
  <div className="text-center py-16">
    <h2 className="text-2xl font-bold text-gray-900 mb-2">Layanan Tidak Ditemukan</h2>
    <p className="text-gray-600 mb-6">Periksa kembali tautan atau pilih layanan lain.</p>
    <Button asChild><Link to="/daftar-jasa">Kembali ke Daftar Layanan</Link></Button>
  </div>
);

export default function DetailService() {
  const { id } = useParams();
  const { user } = useAuth();
  const canEdit = canManageCatalog(user);
  const canDownloadKit = canAccessMarketingKit(user);
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [downloadingKit, setDownloadingKit] = useState(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    const fetchDetail = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getServiceById(id);
        if (!cancelled) setService(data);
      } catch (err) {
        if (!cancelled) {
          // 404 = tidak ada, 400 = ID tidak valid: keduanya ditampilkan sebagai "tidak ditemukan"
          const isNotFound = [400, 404].includes(err.response?.status);
          setError(isNotFound ? null : getErrorMessage(err, 'Gagal memuat detail layanan.'));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchDetail();
    return () => { cancelled = true; };
  }, [id]);

  if (loading) return <LoadingSkeleton />;
  if (error) return <ErrorState message={error} />;
  if (!service) return <NotFoundState />;

  const formatList = (text) => {
    if (!text) return [];
    return text.split('\n').filter(line => line.trim().length > 0);
  };
  const benefitList = formatList(service.benefit);
  const outputList = formatList(service.output);

  // Tabel portfolio & sub portfolio
  const portfolioTableData = [];
  if (service.portfolio) {
    portfolioTableData.push({
      portfolio: service.portfolio.name,
      subPortfolio: service.sub_portfolio?.name || '-',
    });
  }

  // Tabel sektor & sub sektor
  const sectorTableData = [];
  if (service.sectors && service.sectors.length > 0) {
    service.sectors.forEach(sector => {
      const sectorName = typeof sector === 'string' ? sector : sector.name;
      const sectorCode = typeof sector === 'object' ? sector.code : '';
      const displaySector = sectorCode ? `${sectorCode} - ${sectorName}` : sectorName;
      const relatedSubs = service.sub_sectors?.filter(sub => {
        const subSectorParentId = typeof sub === 'object' ? sub.sector_id : null;
        const sectorId = typeof sector === 'object' ? sector.id : null;
        return subSectorParentId === sectorId;
      }) || [];
      if (relatedSubs.length > 0) {
        relatedSubs.forEach(sub => {
          const subName = typeof sub === 'string' ? sub : sub.name;
          const subCode = typeof sub === 'object' ? sub.code : '';
          const displaySub = subCode ? `${subCode} - ${subName}` : subName;
          sectorTableData.push({ sector: displaySector, subSector: displaySub });
        });
      } else {
        sectorTableData.push({ sector: displaySector, subSector: '-' });
      }
    });
  }

  const embedUrl = getYoutubeEmbedUrl(service.intro_video_url);

  return (
    <>
      <Helmet>
        <title>{service.name} | SAKTI Platform</title>
        <meta name="description" content={`Detail layanan ${service.name}`} />
      </Helmet>
      <div>
        <div>
          <Link to="/daftar-jasa" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-primary">
            <ArrowLeft className="size-4" aria-hidden="true" /> Kembali ke Daftar Layanan
          </Link>

          <PageHeader
            icon={Briefcase}
            title={service.name}
            description={[service.code, service.portfolio?.name].filter(Boolean).join(' · ')}
            actions={canEdit && (
              <Button asChild variant="secondary">
                <Link to={`/edit-jasa/${id}`}><Pencil className="mr-2 size-4" aria-hidden="true" /> Ubah Layanan</Link>
              </Button>
            )}
          />

          <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
            {/* Kolom utama (2/3) */}
            <div className="lg:col-span-2 space-y-6">
              {/* INFORMASI DASAR (tanpa portfolio dan sektor) */}
              <SectionCard icon={<Info />} title="Informasi Dasar">
                <div className="space-y-3">
                  <div className="grid grid-cols-[120px,1fr] items-start">
                    <span className="font-medium text-gray-500">Unit Pemilik:</span>
                    <span className="text-gray-800">{service.sbu_owner?.name || '-'}</span>
                  </div>
                  <div className="grid grid-cols-[120px,1fr] items-start">
                    <span className="font-medium text-gray-500">Kelompok Layanan:</span>
                    <span className="text-gray-800">{service.group || '-'}</span>
                  </div>
                  <div className="grid grid-cols-[120px,1fr] items-start">
                    <span className="font-medium text-gray-500">Kode Layanan:</span>
                    <span className="font-mono text-gray-800">{service.code || '-'}</span>
                  </div>
                  <div className="grid grid-cols-[120px,1fr] items-start">
                    <span className="font-medium text-gray-500">Deskripsi:</span>
                    <span className="text-gray-700">{service.overview || '-'}</span>
                  </div>
                </div>
              </SectionCard>

              {/* PORTFOLIO & SUB PORTFOLIO - Card terpisah */}
              <SectionCard icon={<Package />} title="Portfolio & Sub Portfolio">
                <div className="border rounded-xl overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr className="text-left text-gray-600 text-xs uppercase tracking-wide">
                        <th className="py-2 px-4">Portfolio</th>
                        <th className="py-2 px-4">Sub Portfolio</th>
                       </tr>
                    </thead>
                    <tbody>
                      {service.portfolio ? (
                        <tr className="border-t">
                          <td className="py-2 px-4 text-gray-800">{service.portfolio.name}</td>
                          <td className="py-2 px-4 text-gray-600">{service.sub_portfolio?.name || '-'}</td>
                        </tr>
                      ) : (
                        <tr className="border-t">
                          <td colSpan="2" className="py-4 text-center text-gray-400">Tidak ada data</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </SectionCard>

              {/* SEKTOR & SUB SEKTOR - Card terpisah */}
              <SectionCard icon={<Globe />} title="Sektor & Sub Sektor">
                {service.sectors?.length > 0 || service.sub_sectors?.length > 0 ? (
                  <div className="border rounded-xl overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50">
                        <tr className="text-left text-gray-600 text-xs uppercase tracking-wide">
                          <th className="py-2 px-4">Sektor</th>
                          <th className="py-2 px-4">Sub Sektor</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(() => {
                          // Gabungkan sektor dengan sub sektor terkait untuk ditampilkan berpasangan
                          const rows = [];
                          if (service.sectors) {
                            service.sectors.forEach(sector => {
                              const sectorName = typeof sector === 'string' ? sector : sector.name;
                              const sectorCode = typeof sector === 'object' ? sector.code : '';
                              const displaySector = sectorCode ? `${sectorCode} - ${sectorName}` : sectorName;
                              const relatedSubs = service.sub_sectors?.filter(sub => {
                                const subParentId = typeof sub === 'object' ? sub.sector_id : null;
                                const sectorId = typeof sector === 'object' ? sector.id : null;
                                return subParentId === sectorId;
                              }) || [];
                              if (relatedSubs.length) {
                                relatedSubs.forEach(sub => {
                                  const subName = typeof sub === 'string' ? sub : sub.name;
                                  const subCode = typeof sub === 'object' ? sub.code : '';
                                  const displaySub = subCode ? `${subCode} - ${subName}` : subName;
                                  rows.push({ sector: displaySector, subSector: displaySub });
                                });
                              } else {
                                rows.push({ sector: displaySector, subSector: '-' });
                              }
                            });
                          }
                          return rows.map((row, idx) => (
                            <tr key={idx} className="border-t">
                              <td className="py-2 px-4 text-gray-800">{row.sector}</td>
                              <td className="py-2 px-4 text-gray-600">{row.subSector}</td>
                            </tr>
                          ));
                        })()}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm italic">Tidak ada sektor/sub sektor yang tercatat</p>
                )}
              </SectionCard>

              <SectionCard icon={<Star />} title="Manfaat Layanan">
                {benefitList.length > 0 ? (
                  <div className="space-y-2">
                    {benefitList.map((item, i) => (
                      <div key={i} className="flex gap-2 items-start">
                        <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700 text-sm">{item}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm italic">Tidak ada manfaat yang tercatat</p>
                )}
              </SectionCard>

              <SectionCard icon={<FileText />} title="Output Layanan">
                {outputList.length > 0 ? (
                  <div className="space-y-2">
                    {outputList.map((item, i) => (
                      <div key={i} className="flex gap-2 items-start">
                        <div className="w-4 h-4 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-[10px] font-bold text-indigo-700">{i+1}</span>
                        </div>
                        <span className="text-gray-700 text-sm">{item}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm italic">Tidak ada output yang tercatat</p>
                )}
              </SectionCard>

              <SectionCard icon={<LayoutDashboard />} title="Ruang Lingkup">
                {service.scope ? (
                  <StructuredContent text={service.scope} />
                ) : (
                  <p className="text-gray-500 text-sm italic">Tidak ada ruang lingkup yang tercatat</p>
                )}
              </SectionCard>
            </div>

            {/* Sidebar kanan */}
            <aside className="space-y-6 lg:sticky lg:top-6 self-start">
              <SectionCard icon={<Video />} title="Video Pengantar">
                {service.intro_video_url ? (
                  embedUrl ? (
                    <div className="aspect-video rounded-xl overflow-hidden shadow-md">
                      <iframe
                        src={embedUrl}
                        title="Intro Video"
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <a href={service.intro_video_url} target="_blank" rel="noopener noreferrer" className="block">
                      <Button className="w-full bg-red-600 hover:bg-red-700 text-white">
                        <Youtube className="w-4 h-4 mr-2" /> Tonton Video di YouTube
                      </Button>
                    </a>
                  )
                ) : (
                  <p className="text-gray-500 text-sm italic">Tidak ada video pengantar</p>
                )}
              </SectionCard>

              <SectionCard icon={<Building />} title="Pelanggan Jasa">
                {service.revenues?.length > 0 ? (
                  <div className="overflow-hidden rounded-xl border border-gray-200">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50">
                        <tr className="text-left text-gray-600 text-xs uppercase tracking-wide">
                          <th className="py-2.5 px-4">Unit</th>
                          <th className="py-2.5 px-4">Pelanggan</th>
                        </tr>
                      </thead>
                      <tbody>
                        {service.revenues.map(rev => (
                          <tr key={rev.id} className="border-t hover:bg-gray-50/60 transition-colors">
                            <td className="py-2.5 px-4 text-gray-600">{rev.unit?.name || '-'}</td>
                            <td className="py-2.5 px-4 font-medium text-gray-900">{rev.customer_name}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm italic">Belum ada pelanggan yang tercatat</p>
                )}
              </SectionCard>

              <SectionCard icon={<Download />} title="Marketing Kit">
                {service.marketing_kits?.length > 0 ? (
                  <div className="space-y-2">
                    {service.marketing_kits.map(file => (
                      <div key={file.id} className="flex items-center justify-between gap-3 p-3 rounded-xl border border-gray-100 bg-white hover:shadow-sm transition-all">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-gray-800 truncate text-sm">{file.name}</p>
                          <p className="text-xs text-gray-500">{FILE_TYPE_LABELS[file.file_type] || file.file_type}</p>
                        </div>
                        {canDownloadKit && (
                          <Button size="icon" onClick={() => setDownloadingKit(file)} aria-label={`Unduh ${file.name}`} title={`Unduh ${file.name}`} className="size-8">
                            <Download className="size-4" aria-hidden="true" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm italic">Belum ada marketing kit yang tersedia</p>
                )}
              </SectionCard>
            </aside>
          </div>

          {/* CARD REGULASI TERKAIT DI PALING BAWAH */}
          <div className="mt-6">
            <SectionCard icon={<ScrollText />} title="Regulasi Terkait">
              {service.regulation_ref ? (
                <blockquote className="border-l-4 border-indigo-300 pl-4 py-1 text-gray-700 text-sm italic">
                  {service.regulation_ref}
                </blockquote>
              ) : (
                <p className="text-gray-500 text-sm italic">Tidak ada regulasi terkait yang tercatat</p>
              )}
            </SectionCard>
          </div>
        </div>
      </div>

      {canDownloadKit && <DownloadKitDialog kit={downloadingKit} onClose={() => setDownloadingKit(null)} />}
    </>
  );
}