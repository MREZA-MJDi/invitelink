import React, { useState, useEffect, useMemo, useRef } from 'react';
import { AtelierAmbientOrbs, useAtelierMotion } from './components/MotionStage';
import {
  Sparkles, X, Smartphone, Monitor, Check, Edit3, ExternalLink,
  Copy, CheckCircle2
} from 'lucide-react';
import Navbar from './components/common/Navbar';
import AuthModal from './components/common/AuthModal';
import InvitationRenderer from './components/publicView/InvitationRenderer';
import LandingPage from './components/landing/LandingPage';
import TemplatesGallery from './components/gallery/TemplatesGallery';
import InvitationBuilder from './components/builder/InvitationBuilder';
import UserDashboard from './components/dashboard/UserDashboard';
import AdminDashboard from './components/admin/AdminDashboard';
import { OCCASIONS, REAL_SAMPLES, DEFAULT_SECTIONS } from './data/presets';
import { api, getToken, setToken } from './api/client';

export default function App() {
  const appMotionRef = useRef(null);
  useAtelierMotion(appMotionRef, []);
  const [activePage, setActivePage] = useState('home'); // home | templates | builder | public | dashboard | admin
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('nava_user') || 'null'); } catch { return null; }
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');

  const [occasionModalOpen, setOccasionModalOpen] = useState(false);
  const [selectedOccasionFilter, setSelectedOccasionFilter] = useState('all');
  const [previewTemplateModal, setPreviewTemplateModal] = useState(null);
  const [previewDevice, setPreviewDevice] = useState('mobile');

  const [cmsHero, setCmsHero] = useState(null);
  const [invitations, setInvitations] = useState(REAL_SAMPLES);
  const [rsvps, setRsvps] = useState([]);
  const [licenses, setLicenses] = useState([]);
  const [currentEditingId, setCurrentEditingId] = useState(REAL_SAMPLES[0].id);
  const [publicViewingInvitation, setPublicViewingInvitation] = useState(REAL_SAMPLES[0]);
  const [submittedRsvp, setSubmittedRsvp] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [copiedPublicLink, setCopiedPublicLink] = useState(false);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3200);
  };

  // Load CMS & public samples on mount; also check ?invite=slug URL query
  useEffect(() => {
    api.getCms()
      .then((res) => { if (res.cms?.hero_cms) setCmsHero(res.cms.hero_cms); })
      .catch(() => {});

    api.getPublicSamples()
      .then((res) => {
        if (Array.isArray(res.invitations) && res.invitations.length > 0) {
          setInvitations(res.invitations);
          setCurrentEditingId(res.invitations[0].id);
        }
      })
      .catch(() => {});

    const params = new URLSearchParams(window.location.search);
    const inviteSlug = params.get('invite');
    if (inviteSlug) {
      api.getPublicInvitation(inviteSlug)
        .then((res) => {
          if (res.invitation) {
            setPublicViewingInvitation(res.invitation);
            setActivePage('public');
          }
        })
        .catch(() => {});
    }
  }, []);

  // Load authenticated user's invitations, RSVPs and licenses
  const syncUserWorkspace = async (query = {}) => {
    if (!getToken()) return;
    try {
      const res = await api.getInvitations(query);
      if (Array.isArray(res.invitations) && res.invitations.length > 0) {
        setInvitations(res.invitations);
        if (!res.invitations.some((i) => i.id === currentEditingId)) {
          setCurrentEditingId(res.invitations[0].id);
        }
      }
      if (Array.isArray(res.rsvps)) setRsvps(res.rsvps);
      if (Array.isArray(res.licenses)) setLicenses(res.licenses);
    } catch {
      // Fallback gracefully if token expired
    }
  };

  useEffect(() => {
    if (user && getToken()) {
      syncUserWorkspace();
    }
  }, [user]);

  const currentEditingInvitation = useMemo(
    () => invitations.find((i) => i.id === currentEditingId) || invitations[0],
    [invitations, currentEditingId]
  );

  const handleNavigate = (page) => {
    if ((page === 'dashboard' || page === 'admin') && (!user || !getToken())) {
      setAuthModalMode('login');
      setAuthModalOpen(true);
      showToast('لطفاً ابتدا وارد حساب کاربری خود شوید');
      return;
    }
    if (page === 'admin' && user?.role !== 'ADMIN') {
      showToast('این بخش مخصوص حساب ادمین است');
      return;
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUseTemplate = async (template) => {
    const draftPayload = {
      templateId: template.id,
      templateName: template.name,
      templateStyle: template.style,
      status: 'draft',
      occasion: template.occasion,
      occasionLabel: template.occasionLabel,
      title: template.defaultConfig.title,
      subtitle: template.defaultConfig.subtitle,
      hosts: template.defaultConfig.hosts,
      bodyText: template.defaultConfig.bodyText,
      dateText: template.defaultConfig.dateText,
      timeText: template.defaultConfig.timeText,
      targetDateISO: new Date(Date.now() + 14 * 86400000).toISOString(),
      venueName: template.defaultConfig.venueName,
      venueAddress: template.defaultConfig.venueAddress,
      extraInfo: template.defaultConfig.extraInfo,
      coverUrl: template.coverUrl,
      galleryUrls: [template.coverUrl],
      style: {
        templateSlug: template.id,
        bgColor: template.previewBg,
        primaryColor: template.primaryColor,
        accentColor: template.accentColor,
        textColor: template.textColor,
        fontFamily: 'IRANYekan',
        fontSize: 16,
        fontWeight: 400,
        lineHeight: 1.85,
        textAlign: 'center',
        buttonStyle: template.defaultConfig.buttonStyle,
        borderStyle: template.defaultConfig.borderStyle,
        borderRadius: template.defaultConfig.borderRadius,
        coverStyle: template.defaultConfig.coverStyle,
      },
      sections: DEFAULT_SECTIONS.map((s) => ({ ...s })),
    };

    if (user && getToken()) {
      try {
        const res = await api.createInvitation(draftPayload);
        setInvitations((prev) => [res.invitation, ...prev]);
        setCurrentEditingId(res.invitation.id);
        setPreviewTemplateModal(null);
        setActivePage('builder');
        showToast('دعوت‌نامه جدید در دیتابیس ایجاد شد');
        return;
      } catch (err) {
        showToast(err.message);
      }
    }

    // Local fallback before login
    const localNew = {
      ...draftPayload,
      id: `local-${Date.now()}`,
      slug: `${template.occasion}-${Math.floor(100 + Math.random() * 900)}`,
      views: 1,
    };
    setInvitations((prev) => [localNew, ...prev]);
    setCurrentEditingId(localNew.id);
    setPreviewTemplateModal(null);
    setActivePage('builder');
    showToast('قالب انتخاب شد! برای ذخیره دائمی در دیتابیس وارد حساب شوید.');
  };

  const handleUpdateLocalInvitation = (updatedInv) => {
    setInvitations((prev) => prev.map((item) => (item.id === updatedInv.id ? updatedInv : item)));
  };

  const handleSaveToServer = async (inv, overrideStatus) => {
    if (!user || !getToken()) {
      setAuthModalMode('login');
      setAuthModalOpen(true);
      showToast('برای ذخیره در دیتابیس و دریافت لینک عمومی وارد شوید');
      return null;
    }

    setIsSaving(true);
    try {
      const payload = { ...inv, status: overrideStatus || inv.status };
      const isLocal = String(inv.id).startsWith('local-') || String(inv.id).startsWith('sample-');
      const res = isLocal
        ? await api.createInvitation(payload)
        : await api.updateInvitation(inv.id, payload);

      const saved = res.invitation;
      setInvitations((prev) => {
        const exists = prev.some((i) => i.id === saved.id);
        if (exists) return prev.map((i) => (i.id === saved.id ? saved : i));
        return [saved, ...prev.filter((i) => i.id !== inv.id)];
      });
      setCurrentEditingId(saved.id);
      showToast(overrideStatus === 'published' ? 'دعوت‌نامه منتشر شد' : 'تغییرات در دیتابیس ذخیره شد');
      return saved;
    } catch (err) {
      showToast(err.message);
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteInvitation = async (id) => {
    if (user && getToken() && !String(id).startsWith('local-') && !String(id).startsWith('sample-')) {
      try {
        await api.deleteInvitation(id);
      } catch (err) {
        showToast(err.message);
        return;
      }
    }
    const remaining = invitations.filter((i) => i.id !== id);
    setInvitations(remaining);
    if (remaining[0] && currentEditingId === id) setCurrentEditingId(remaining[0].id);
    showToast('دعوت‌نامه حذف شد');
  };

  const handlePublicRsvpSubmit = async (inv, rsvpData) => {
    try {
      const res = await api.submitPublicRsvp(inv.slug, rsvpData);
      setSubmittedRsvp(res.rsvp);
      setRsvps((prev) => [res.rsvp, ...prev]);
      showToast('پاسخ شما با موفقیت در دیتابیس ثبت شد');
    } catch {
      setSubmittedRsvp(rsvpData);
      showToast('پاسخ شما ثبت شد');
    }
  };

  const handleLogout = () => {
    setToken('');
    localStorage.removeItem('nava_user');
    setUser(null);
    setActivePage('home');
    showToast('از حساب کاربری خارج شدید');
  };

  return (
    <div ref={appMotionRef} dir="rtl" className="nava-app min-h-screen bg-[#FAF9F6] text-[#1C1917] selection:bg-amber-200 selection:text-stone-900">
      {activePage !== 'public' && <AtelierAmbientOrbs />}
      {activePage !== 'public' && (
        <Navbar
          activePage={activePage}
          onNavigate={handleNavigate}
          onStartCreate={() => setOccasionModalOpen(true)}
          user={user}
          onOpenAuth={(mode) => { setAuthModalMode(mode); setAuthModalOpen(true); }}
          onLogout={handleLogout}
          cmsAnnouncement={cmsHero?.announcement}
        />
      )}

      {activePage === 'home' && (
        <LandingPage
          samples={invitations.slice(0, 6)}
          cmsHero={cmsHero}
          onStartCreate={() => setOccasionModalOpen(true)}
          onNavigate={handleNavigate}
          onSelectOccasion={(occId) => {
            setSelectedOccasionFilter(occId);
            setActivePage('templates');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenTemplate={(tpl) => setPreviewTemplateModal(tpl)}
          onEditSample={(sample) => {
            setCurrentEditingId(sample.id);
            setActivePage('builder');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onViewPublicSample={(sample) => {
            setSubmittedRsvp(null);
            setPublicViewingInvitation(sample);
            setActivePage('public');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {activePage === 'templates' && (
        <TemplatesGallery
          selectedOccasionFilter={selectedOccasionFilter}
          setSelectedOccasionFilter={setSelectedOccasionFilter}
          onOpenTemplate={(tpl) => setPreviewTemplateModal(tpl)}
          onUseTemplate={handleUseTemplate}
        />
      )}

      {activePage === 'builder' && (
        <InvitationBuilder
          invitation={currentEditingInvitation}
          onChangeInvitation={handleUpdateLocalInvitation}
          onSaveToServer={(inv) => handleSaveToServer(inv)}
          onPublishToServer={(inv) => handleSaveToServer(inv, 'published')}
          onOpenPublicView={(inv) => {
            setSubmittedRsvp(null);
            setPublicViewingInvitation(inv);
            setActivePage('public');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onBack={() => handleNavigate(user ? 'dashboard' : 'home')}
          isSaving={isSaving}
        />
      )}

      {activePage === 'public' && publicViewingInvitation && (
        <div style={{ backgroundColor: `${publicViewingInvitation.style?.accentColor || '#F4F3EF'}55` }} className="min-h-screen pb-16">
          <div className="sticky top-0 z-40 bg-stone-900/95 backdrop-blur-md text-white px-4 py-2.5 border-b border-white/10">
            <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                  نمای عمومی مهمان
                </span>
                <span className="text-stone-300 hidden sm:inline font-mono" dir="ltr">
                  /?invite={publicViewingInvitation.slug}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const u = `${window.location.origin}/?invite=${publicViewingInvitation.slug}`;
                    if (navigator.clipboard) navigator.clipboard.writeText(u).catch(() => {});
                    setCopiedPublicLink(true);
                    setTimeout(() => setCopiedPublicLink(false), 2000);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 font-bold flex items-center gap-1"
                >
                  {copiedPublicLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedPublicLink ? 'کپی شد' : 'کپی لینک'}</span>
                </button>
                <button
                  onClick={() => { setCurrentEditingId(publicViewingInvitation.id); setActivePage('builder'); }}
                  className="px-3 py-1.5 rounded-lg bg-white text-stone-900 font-bold"
                >
                  ویرایشگر
                </button>
                <button
                  onClick={() => handleNavigate(user ? 'dashboard' : 'home')}
                  className="px-3 py-1.5 rounded-lg bg-white/15 font-bold"
                >
                  {user ? 'داشبورد' : 'خانه'}
                </button>
              </div>
            </div>
          </div>

          <div className="max-w-3xl mx-auto px-4 pt-8 sm:pt-12">
            <InvitationRenderer
              invitation={publicViewingInvitation}
              isPublicMode={true}
              onSubmitRSVP={(data) => handlePublicRsvpSubmit(publicViewingInvitation, data)}
              rsvpSubmittedData={submittedRsvp}
            />
          </div>
        </div>
      )}

      {activePage === 'dashboard' && (
        <UserDashboard
          user={user}
          invitations={invitations}
          rsvps={rsvps}
          licenses={licenses}
          onStartCreate={() => setOccasionModalOpen(true)}
          onEditInvitation={(inv) => { setCurrentEditingId(inv.id); setActivePage('builder'); }}
          onViewPublic={(inv) => { setSubmittedRsvp(null); setPublicViewingInvitation(inv); setActivePage('public'); }}
          onDeleteInvitation={handleDeleteInvitation}
          onFilterQuery={(q) => syncUserWorkspace(q)}
        />
      )}

      {activePage === 'admin' && user?.role === 'ADMIN' && (
        <AdminDashboard
          onToast={showToast}
          onCmsUpdated={(updatedCms) => setCmsHero(updatedCms)}
        />
      )}

      {/* Footer */}
      {(activePage === 'home' || activePage === 'templates' || activePage === 'dashboard' || activePage === 'admin') && (
        <footer className="border-t border-stone-200 bg-white mt-16 py-10 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-stone-900 text-white flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <span className="font-bold text-stone-900">نوا (Nava Invite)</span>
              <span>— پلتفرم یکپارچه دعوت‌نامه آنلاین</span>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <button onClick={() => handleNavigate('home')} className="hover:text-stone-900">صفحه اصلی</button>
              <button onClick={() => handleNavigate('templates')} className="hover:text-stone-900">گالری قالب‌ها</button>
              <button onClick={() => handleNavigate('builder')} className="hover:text-stone-900">ویرایشگر</button>
              <button onClick={() => handleNavigate('dashboard')} className="hover:text-stone-900">داشبورد کاربری</button>
              {user?.role === 'ADMIN' && (
                <button onClick={() => handleNavigate('admin')} className="text-amber-800 font-bold">پنل ادمین</button>
              )}
            </div>
          </div>
        </footer>
      )}

      {/* Occasion Picker Modal */}
      {occasionModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto" onClick={() => setOccasionModalOpen(false)}>
          <div className="bg-[#FAF9F6] border border-stone-200 rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl space-y-6 my-8" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-stone-900">مناسبت رویداد خود را انتخاب کنید</h2>
                <p className="text-xs sm:text-sm text-stone-500 mt-1">قالب‌ها و متن‌های پیشنهادی متناسب با مناسبت شما نمایش داده می‌شوند.</p>
              </div>
              <button onClick={() => setOccasionModalOpen(false)} className="p-2 rounded-full hover:bg-stone-200/70 text-stone-500">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-[60vh] overflow-y-auto pl-1">
              {OCCASIONS.map((occ) => {
                const IconComp = occ.icon;
                return (
                  <button
                    key={occ.id}
                    onClick={() => {
                      setSelectedOccasionFilter(occ.id);
                      setOccasionModalOpen(false);
                      setActivePage('templates');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="group bg-white hover:bg-stone-900 border border-stone-200 rounded-2xl p-4 text-right transition-all flex flex-col justify-between gap-3"
                  >
                    <div className="w-9 h-9 rounded-xl bg-stone-100 group-hover:bg-white/15 text-stone-800 group-hover:text-white flex items-center justify-center">
                      <IconComp className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-xs sm:text-sm text-stone-900 group-hover:text-white">{occ.label}</div>
                      <div className="text-[11px] text-stone-400 group-hover:text-stone-300 mt-0.5 line-clamp-1">{occ.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Template Live Preview Modal */}
      {previewTemplateModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto" onClick={() => setPreviewTemplateModal(null)}>
          <div className="bg-[#FAF9F6] rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl border border-stone-200 my-auto" onClick={(e) => e.stopPropagation()}>
            <div className="bg-white px-5 py-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-extrabold text-base sm:text-lg text-stone-900">{previewTemplateModal.name}</h3>
                <p className="text-xs text-stone-500">{previewTemplateModal.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex bg-stone-100 p-1 rounded-xl">
                  <button
                    onClick={() => setPreviewDevice('mobile')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 ${previewDevice === 'mobile' ? 'bg-white shadow-2xs' : 'text-stone-500'}`}
                  >
                    <Smartphone className="w-3.5 h-3.5" /> موبایل
                  </button>
                  <button
                    onClick={() => setPreviewDevice('desktop')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 ${previewDevice === 'desktop' ? 'bg-white shadow-2xs' : 'text-stone-500'}`}
                  >
                    <Monitor className="w-3.5 h-3.5" /> دسکتاپ
                  </button>
                </div>
                <button
                  onClick={() => handleUseTemplate(previewTemplateModal)}
                  className="px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800"
                >
                  انتخاب و سفارشی‌سازی
                </button>
                <button onClick={() => setPreviewTemplateModal(null)} className="p-2 rounded-xl hover:bg-stone-100">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-8 max-h-[75vh] overflow-y-auto flex justify-center bg-stone-100/80">
              <div className={previewDevice === 'mobile' ? 'w-full max-w-[390px]' : 'w-full max-w-2xl'}>
                <InvitationRenderer
                  invitation={{
                    ...previewTemplateModal.defaultConfig,
                    occasion: previewTemplateModal.occasion,
                    occasionLabel: previewTemplateModal.occasionLabel,
                    coverUrl: previewTemplateModal.coverUrl,
                    galleryUrls: [previewTemplateModal.coverUrl],
                    style: {
                      templateSlug: previewTemplateModal.id,
                      bgColor: previewTemplateModal.previewBg,
                      primaryColor: previewTemplateModal.primaryColor,
                      accentColor: previewTemplateModal.accentColor,
                      textColor: previewTemplateModal.textColor,
                      fontFamily: 'IRANYekan',
                      fontSize: 16,
                      fontWeight: 400,
                      lineHeight: 1.85,
                      textAlign: 'center',
                      buttonStyle: previewTemplateModal.defaultConfig.buttonStyle,
                      borderStyle: previewTemplateModal.defaultConfig.borderStyle,
                      borderRadius: previewTemplateModal.defaultConfig.borderRadius,
                      coverStyle: previewTemplateModal.defaultConfig.coverStyle,
                    },
                    sections: DEFAULT_SECTIONS,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Auth Modal (Standard Login / Register) */}
      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          showToast(`خوش آمدید، ${loggedInUser.name}`);
          if (loggedInUser.role === 'ADMIN') setActivePage('admin');
          else setActivePage('dashboard');
        }}
      />

      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-stone-900 text-white px-5 py-3 rounded-2xl shadow-xl text-xs font-bold flex items-center gap-2 border border-white/10">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
