import { useEffect, useState } from 'react'
import { useLanguage } from '@/i18n/languageContext'
import heroImage from '@/assets/hero.png'

export type GalleryPhoto = { src: string; name: string }

export function HomeGallery({ photos }: { photos: GalleryPhoto[] }) {
  const { t } = useLanguage()
  const [index, setIndex] = useState(0)
  const [failedImages, setFailedImages] = useState<string[]>([])
  const [reducedMotion, setReducedMotion] = useState(true)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [visible, setVisible] = useState(true)
  const slides = photos.filter(photo => !failedImages.includes(photo.src))
  const activeIndex = slides.length ? index % slides.length : 0
  const photo = slides[activeIndex] || { src: heroImage, name: t('Motorcycle Catalog') }
  const multiple = slides.length > 1

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    function updateMotion() {
      setReducedMotion(preference.matches)
    }
    function updateVisibility() {
      setVisible(document.visibilityState === 'visible')
    }
    updateMotion()
    updateVisibility()
    preference.addEventListener('change', updateMotion)
    document.addEventListener('visibilitychange', updateVisibility)
    return () => {
      preference.removeEventListener('change', updateMotion)
      document.removeEventListener('visibilitychange', updateVisibility)
    }
  }, [])

  useEffect(() => {
    if (reducedMotion || hovered || focused || !visible || !multiple) return
    const timer = window.setTimeout(() => setIndex(activeIndex + 1), 5000)
    return () => window.clearTimeout(timer)
  }, [reducedMotion, hovered, focused, visible, multiple, activeIndex])

  return (
    <section
      aria-label={t('Home motorcycle gallery')}
      aria-roledescription={t('Slideshow')}
      tabIndex={multiple ? 0 : undefined}
      className="overflow-hidden rounded-xl bg-transparent"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      }}
    >
      <img
        key={photo.src}
        src={photo.src}
        alt={photo.name}
        width="960"
        height="900"
        fetchPriority={activeIndex === 0 ? 'high' : 'auto'}
        className="home-gallery-photo aspect-[4/3] w-full object-cover lg:aspect-[1.05/1]"
        onError={() => setFailedImages(current => current.includes(photo.src) ? current : [...current, photo.src])}
      />
    </section>
  )
}
