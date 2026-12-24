/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Save, Globe, MessageCircle, Mail, Link as LinkIcon, Instagram, Youtube, Send, Facebook, MapPin, Linkedin, MessageSquare, Smartphone, Image as ImageIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { SiteSettings } from '../types';
import { getSiteSettings, saveSiteSettings } from '../services/settingsService';
import ImageUploadField from '../components/ImageUploadField';

const DEFAULT_SETTINGS: SiteSettings = {
  logoUrl: '',
  faviconUrl: '',
  pitaraImage: '',
  phone: '+91 98765 43210',
  whatsappNumber: '+91 98765 43210',
  email: 'contact@gameacademy.in',
  notifyEmail: '',
  classplusPortalLink: 'https://web.classplusapp.com/login',
  instagram: 'https://instagram.com/game_academy',
  youtube: 'https://youtube.com/@game_academy',
  telegram: 'https://t.me/game_academy',
  facebook: 'https://facebook.com/gameacademy',
  linkedin: '',
  whatsappChannel: '',
  androidAppLink: '',
  iosAppLink: '',
  address: '123, Tech Park, Hyderabad, India',
  referralCode: 'GAME2025',
  referralReward: 'Rs. 500 OFF',
  referralRewardNote: 'On next course purchase',
  referralDescription: 'Knowledge grows when shared. Invite your friends to GAME Academy. When they enroll, you both get Rs. 500 OFF and premium study kits.',
};

export default function SiteSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        const existing = await getSiteSettings();
        if (isMounted && existing) {
          setSettings(existing);
        }
      } catch (error) {
        console.error('Failed to load site settings', error);
        if (isMounted) {
          setErrorMessage('Failed to load settings');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMessage(null);

    try {
      await saveSiteSettings(settings);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Failed to save site settings', error);
      setErrorMessage('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Site Settings</h1>
          <p className="text-slate-500 mt-1">Manage global contact information and social links for GAME Academy.</p>
        </div>
        <div className="admin-card flex items-center justify-center py-16">
          <div className="w-8 h-8 border-2 border-slate-200 border-t-game-teal rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Site Settings</h1>
        <p className="text-slate-500 mt-1">Manage global contact information and social links for GAME Academy.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Branding Section */}
        <section className="admin-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-game-gold/10 rounded-xl flex items-center justify-center text-game-gold">
              <ImageIcon className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">Branding</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ImageUploadField
              label="Company Logo"
              value={settings.logoUrl}
              onChange={(url) => setSettings(prev => ({ ...prev, logoUrl: url }))}
              folder="branding"
              hint="Recommended: 400 × 120 px (transparent PNG)"
            />

            <ImageUploadField
              label="Favicon"
              value={settings.faviconUrl}
              onChange={(url) => setSettings(prev => ({ ...prev, faviconUrl: url }))}
              folder="branding"
              hint="Recommended: 64 × 64 px square (PNG)"
            />
            <ImageUploadField
              label="Knowledge Pitara Image"
              value={settings.pitaraImage}
              onChange={(url) => setSettings(prev => ({ ...prev, pitaraImage: url }))}
              folder="branding"
              hint="Shown in the homepage 'Start Your Preparation Today' section. Portrait image (2:3), e.g. 600 × 900 px."
            />
          </div>
        </section>

        {/* Contact Info Section */}
        <section className="admin-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-game-teal/10 rounded-xl flex items-center justify-center text-game-teal">
              <Globe className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">Contact Information</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="label-text">Phone Number</label>
              <div className="relative">
                <input
                  type="text"
                  name="phone"
                  value={settings.phone}
                  onChange={handleInputChange}
                  className="input-field pl-10"
                  required
                />
                <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="label-text">1:1 Mentorship Fee (₹)</label>
              <div className="relative">
                <input
                  type="number"
                  min={0}
                  name="mentorship1on1Fee"
                  value={settings.mentorship1on1Fee ?? ''}
                  onChange={handleInputChange}
                  className="input-field pl-10"
                  placeholder="e.g. 999"
                />
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">Amount charged on the About page “1:1 Mentorship” button.</p>
            </div>

            <div>
              <label className="label-text">WhatsApp Number</label>
              <div className="relative">
                <input 
                  type="text" 
                  name="whatsappNumber"
                  value={settings.whatsappNumber}
                  onChange={handleInputChange}
                  className="input-field pl-10" 
                  required
                />
                <MessageCircle className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="label-text">Email Address</label>
              <div className="relative">
                <input 
                  type="email" 
                  name="email"
                  value={settings.email}
                  onChange={handleInputChange}
                  className="input-field pl-10" 
                  required
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="label-text">Order notification email</label>
              <div className="relative">
                <input
                  type="email"
                  name="notifyEmail"
                  value={settings.notifyEmail || ''}
                  onChange={handleInputChange}
                  className="input-field pl-10"
                  placeholder="e.g. orders@gameacademy.in"
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
              <p className="text-xs text-slate-400 mt-1">Where you get a “new sale” alert each time a PDF is purchased (which PDF, amount, which student). Leave blank to turn team alerts off.</p>
            </div>

            <div>
              <label className="label-text">Classplus Portal Link</label>
              <div className="relative">
                <input 
                  type="url" 
                  name="classplusPortalLink"
                  value={settings.classplusPortalLink}
                  onChange={handleInputChange}
                  className="input-field pl-10" 
                  required
                />
                <LinkIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="label-text">Physical Address</label>
              <div className="relative">
                <textarea 
                  name="address"
                  value={settings.address}
                  onChange={handleInputChange}
                  className="input-field pl-10 min-h-[100px] py-3" 
                  required
                />
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              </div>
            </div>
          </div>
        </section>

        {/* Social Links Section */}
        <section className="admin-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-game-gold/10 rounded-xl flex items-center justify-center text-game-gold">
              <Globe className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">Social Presence</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="label-text">Instagram URL</label>
              <div className="relative">
                <input 
                  type="url" 
                  name="instagram"
                  value={settings.instagram}
                  onChange={handleInputChange}
                  className="input-field pl-10" 
                  placeholder="https://instagram.com/..."
                />
                <Instagram className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="label-text">YouTube URL</label>
              <div className="relative">
                <input 
                  type="url" 
                  name="youtube"
                  value={settings.youtube}
                  onChange={handleInputChange}
                  className="input-field pl-10" 
                  placeholder="https://youtube.com/..."
                />
                <Youtube className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="label-text">Telegram URL</label>
              <div className="relative">
                <input 
                  type="url" 
                  name="telegram"
                  value={settings.telegram}
                  onChange={handleInputChange}
                  className="input-field pl-10" 
                  placeholder="https://t.me/..."
                />
                <Send className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="label-text">Facebook URL</label>
              <div className="relative">
                <input 
                  type="url" 
                  name="facebook"
                  value={settings.facebook}
                  onChange={handleInputChange}
                  className="input-field pl-10" 
                  placeholder="https://facebook.com/..."
                />
                <Facebook className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="label-text">LinkedIn Page URL</label>
              <div className="relative">
                <input 
                  type="url" 
                  name="linkedin"
                  value={settings.linkedin}
                  onChange={handleInputChange}
                  className="input-field pl-10" 
                  placeholder="https://www.linkedin.com/company/gameacademyindia/"
                />
                <Linkedin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="label-text">WhatsApp Channel Link</label>
              <div className="relative">
                <input 
                  type="url" 
                  name="whatsappChannel"
                  value={settings.whatsappChannel}
                  onChange={handleInputChange}
                  className="input-field pl-10" 
                  placeholder="https://whatsapp.com/channel/..."
                />
                <MessageSquare className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>
        </section>

        {/* App Links Section */}
        <section className="admin-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-game-teal/10 rounded-xl flex items-center justify-center text-game-teal">
              <Smartphone className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">Mobile Applications</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="label-text">Android App Link (Play Store / Classplus)</label>
              <div className="relative">
                <input 
                  type="url" 
                  name="androidAppLink"
                  value={settings.androidAppLink}
                  onChange={handleInputChange}
                  className="input-field pl-10" 
                  placeholder="https://clppenny.page.link/..."
                />
                <Smartphone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="label-text">iOS App Link (App Store)</label>
              <div className="relative">
                <input 
                  type="url" 
                  name="iosAppLink"
                  value={settings.iosAppLink}
                  onChange={handleInputChange}
                  className="input-field pl-10" 
                  placeholder="https://apps.apple.com/..."
                />
                <Smartphone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>
        </section>

        {/* Referral Program Section */}
        <section className="admin-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-2xl bg-game-teal/10 flex items-center justify-center text-game-teal shrink-0">
              <LinkIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">Referral Program</h2>
              <p className="text-sm text-slate-500">The "Invite Friends &amp; Unlock Exclusive Rewards" card on the Courses page.</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="label-text">Referral Code</label>
              <input type="text" name="referralCode" value={settings.referralCode ?? ''} onChange={handleInputChange}
                className="input-field" placeholder="e.g. GAME2025" />
            </div>
            <div>
              <label className="label-text">Reward (big text)</label>
              <input type="text" name="referralReward" value={settings.referralReward ?? ''} onChange={handleInputChange}
                className="input-field" placeholder="e.g. Rs. 500 OFF" />
            </div>
            <div>
              <label className="label-text">Reward note (small text)</label>
              <input type="text" name="referralRewardNote" value={settings.referralRewardNote ?? ''} onChange={handleInputChange}
                className="input-field" placeholder="e.g. On next course purchase" />
            </div>
            <div className="md:col-span-2">
              <label className="label-text">Description</label>
              <textarea name="referralDescription" value={settings.referralDescription ?? ''} onChange={handleInputChange}
                className="input-field min-h-[80px]" placeholder="Short line shown under the heading" />
            </div>
          </div>
        </section>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-4 bg-white/50 backdrop-blur-sm p-4 rounded-2xl border border-slate-200">
          {errorMessage && (
            <motion.p
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-red-500 font-bold text-sm flex items-center gap-2"
            >
              ✕ {errorMessage}
            </motion.p>
          )}
          {showSuccess && (
            <motion.p
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-game-teal font-bold text-sm flex items-center gap-2"
            >
              ✓ Settings saved
            </motion.p>
          )}
          <button 
            type="submit" 
            disabled={isSaving}
            className="btn-primary min-w-[140px] justify-center"
          >
            {isSaving ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
