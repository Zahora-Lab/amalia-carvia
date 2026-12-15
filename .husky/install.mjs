// Instala los hooks de git salvo en CI, en despliegues (Vercel, Docker) o con HUSKY=0.
if (process.env.CI || process.env.HUSKY === '0' || process.env.NODE_ENV === 'production') {
  process.exit(0)
}

try {
  const husky = (await import('husky')).default
  const output = husky()
  if (output) console.log(output)
} catch {
  console.warn('husky no está disponible; se omiten los hooks de git.')
}
