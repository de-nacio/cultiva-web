export function Spinner({ size = 20 }: { size?: number }) {
  return (
    <div
      className="animate-spin"
      style={{
        width: size,
        height: size,
        border: `2px solid var(--border)`,
        borderTopColor: 'var(--green-500)',
        borderRadius: '50%',
        flexShrink: 0,
      }}
    />
  )
}

export function PageSpinner() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 80 }}>
      <Spinner size={32} />
    </div>
  )
}
