import { useState } from 'react';
import { Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { BrandLogo, Button, Chip, Modal } from '../../components/ui';
import { buttonClasses } from '../../components/ui/buttonStyles';
import { cn } from '../../lib/utils/cn';

interface InfoModalState {
  open: boolean;
  title: string;
  badge: string;
  desc: string;
  fullRoute: '/privacy' | '/terms';
  fullLabel: string;
}

const CLOSED_MODAL: InfoModalState = {
  open: false,
  title: '',
  badge: '',
  desc: '',
  fullRoute: '/privacy',
  fullLabel: '',
};

function FooterHeading({ title }: { title: string }) {
  return (
    <h4 className="mb-4 flex items-center gap-2 text-sm font-extrabold text-[var(--text)]">
      <span aria-hidden="true" className="h-[2.5px] w-4 rounded-full bg-[var(--brand-teal)]" />
      <span>{title}</span>
    </h4>
  );
}

const footerLinkClass =
  'inline-block text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded';

/**
 * Multi-column landing footer matching the CodeBac design tokens in light/dark & RTL/LTR.
 * Keeps the "Pages" link group as a vertical single-column list rather than a 2x2 grid.
 */
export function LandingFooter() {
  const { t } = useTranslation('landing');
  const [infoModal, setInfoModal] = useState<InfoModalState>(CLOSED_MODAL);

  const openInfoModal = (
    title: string,
    badge: string,
    desc: string,
    fullRoute: '/privacy' | '/terms',
    fullLabel: string,
  ) => {
    setInfoModal({ open: true, title, badge, desc, fullRoute, fullLabel });
  };

  return (
    <footer className="relative overflow-hidden rounded-t-[28px] border-t border-[var(--border)] bg-[var(--surface)] text-[var(--text)] sm:rounded-t-[36px]">
      {/* Subtle ambient glow matching page palette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 start-0 h-56 w-80 rounded-full bg-[var(--ice-halo-surface)] opacity-45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 end-0 h-56 w-80 rounded-full bg-[var(--butter-surface)] opacity-35 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-8 sm:px-6 lg:pt-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.45fr_0.95fr_0.85fr_1.15fr] lg:gap-8">
          {/* Column 1: Brand and tagline */}
          <div className="sm:col-span-2 lg:col-span-1 lg:border-e lg:border-[var(--border-subtle)] lg:pe-8">
            <div className="flex flex-col items-start gap-1">
              <div className="text-[var(--text)]">
                <BrandLogo size="lg" />
              </div>
              <p className="text-[11px] font-medium text-[var(--text-muted)]">
                {t('footerSubtitle')}
              </p>
            </div>

            <p className="mt-3 max-w-sm text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              {t('footerTagline')}
            </p>
          </div>

          {/* Column 2: Pages (explicitly vertical single-column list, not a 2x2 grid) */}
          <div>
            <FooterHeading title={t('footerPagesTitle')} />
            <ul data-testid="footer-pages-list" className="flex flex-col space-y-2.5">
              <li>
                <a href="#heroSection" className={footerLinkClass}>
                  {t('footerLinks.home')}
                </a>
              </li>
              <li>
                <a href="#tracks" className={footerLinkClass}>
                  {t('footerLinks.tracks')}
                </a>
              </li>
              <li>
                <a href="#sandbox" className={footerLinkClass}>
                  {t('footerLinks.liveIde')}
                </a>
              </li>
              <li>
                <a href="#flashcards" className={footerLinkClass}>
                  {t('footerLinks.flashcards3d')}
                </a>
              </li>
              <li>
                <a href="#workspace-preview" className={footerLinkClass}>
                  {t('footerLinks.weeklyLeaderboard')}
                </a>
              </li>
              <li>
                <a href="#faq" className={footerLinkClass}>
                  {t('footerLinks.faq')}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Grade Levels */}
          <div>
            <FooterHeading title={t('footerGradesTitle')} />
            <ul className="flex flex-col space-y-2.5">
              <li>
                <a href="#tracks" className={footerLinkClass}>
                  {t('footerLinks.grade1')}
                </a>
              </li>
              <li>
                <a href="#tracks" className={footerLinkClass}>
                  {t('footerLinks.grade2')}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: My Account + Support / Community Pills */}
          <div>
            <FooterHeading title={t('footerAccountTitle')} />
            <ul className="flex flex-col space-y-2.5">
              <li>
                <Link to="/register" className={footerLinkClass}>
                  {t('footerLinks.createAccount')}
                </Link>
              </li>
              <li>
                <Link to="/login" className={footerLinkClass}>
                  {t('footerLinks.logIn')}
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    openInfoModal(
                      t('footerLinks.privacyPolicy'),
                      t('footerLegal.badge'),
                      t('footerLegal.privacyDesc'),
                      '/privacy',
                      t('footerLegal.readFullPrivacy'),
                    )
                  }
                  className={cn(footerLinkClass, 'cursor-pointer text-start')}
                >
                  {t('footerLinks.privacyPolicy')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    openInfoModal(
                      t('footerLinks.termsOfUse'),
                      t('footerLegal.badge'),
                      t('footerLegal.termsDesc'),
                      '/terms',
                      t('footerLegal.readFullTerms'),
                    )
                  }
                  className={cn(footerLinkClass, 'cursor-pointer text-start')}
                >
                  {t('footerLinks.termsOfUse')}
                </button>
              </li>
            </ul>

            <div className="mt-5 flex flex-col items-start">
              <Link
                to="/app/community"
                className="inline-flex w-full max-w-[230px] items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-5 py-2 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--border-active)] hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t('footerStudentCommunity')}</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 flex items-center justify-center border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-muted)] sm:justify-start">
          <span>{t('footerCopyright')}</span>
        </div>
      </div>

      <Modal
        open={infoModal.open}
        onClose={() => setInfoModal((prev) => ({ ...prev, open: false }))}
        title={infoModal.title}
        badge={<Chip variant="ice">{infoModal.badge}</Chip>}
        footer={
          <>
            <Link
              to={infoModal.fullRoute}
              onClick={() => setInfoModal((prev) => ({ ...prev, open: false }))}
              className={buttonClasses({ variant: 'outline', size: 'sm' })}
            >
              {infoModal.fullLabel}
            </Link>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setInfoModal((prev) => ({ ...prev, open: false }))}
            >
              {t('close', { ns: 'common' })}
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{infoModal.desc}</p>
      </Modal>
    </footer>
  );
}
