import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'CareerFind — Discover Careers & Experience Real Job Shadowing';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          background: 'linear-gradient(135deg, #0b0f19 0%, #1e1b4b 55%, #0f172a 100%)',
          color: '#ffffff',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #6366f1 0%, #9333ea 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '26px',
              fontWeight: 800,
            }}
          >
            C
          </div>
          <span style={{ fontSize: '32px', fontWeight: 800, letterSpacing: '-0.02em' }}>
            CareerFind
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '950px' }}>
          <div style={{ fontSize: '56px', fontWeight: 800, lineHeight: 1.12, letterSpacing: '-0.03em' }}>
            Don&apos;t Just Choose a Career. Experience It Before You Commit.
          </div>
          <div style={{ fontSize: '26px', color: '#cbd5e1', lineHeight: 1.4 }}>
            Career Assessment • 100+ Career Dossiers • Day in the Life Documentaries • Verified 1-on-1 Job Shadowing
          </div>
        </div>

        <div style={{ display: 'flex', gap: '24px', fontSize: '20px', color: '#a5b4fc', fontWeight: 600 }}>
          <span>Explore Careers</span>
          <span>•</span>
          <span>Compare Salaries & Skills</span>
          <span>•</span>
          <span>Shadow Verified Industry Mentors</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
