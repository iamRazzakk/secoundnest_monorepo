/** The app icon drawn for ImageResponse (PNG icons for PWA install and iOS home screen). */
export function AppIconImage({ size, padded = false }: { size: number; padded?: boolean }) {
  const u = size / 64
  return (
    <div
      style={{
        width: size,
        height: size,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#b4461f',
        borderRadius: padded ? 0 : 14 * u,
      }}
    >
      <div
        style={{
          display: 'flex',
          width: (padded ? 34 : 42) * u,
          height: (padded ? 16 : 20) * u,
          background: '#ffffff',
          borderRadius: 3 * u,
          overflow: 'hidden',
        }}
      >
        <div style={{ width: (padded ? 6.5 : 8) * u, height: '100%', background: '#1d4ed8' }} />
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#111111',
            fontSize: (padded ? 10 : 12) * u,
            fontWeight: 700,
            letterSpacing: 0.5 * u,
          }}
        >
          SN
        </div>
      </div>
    </div>
  )
}
