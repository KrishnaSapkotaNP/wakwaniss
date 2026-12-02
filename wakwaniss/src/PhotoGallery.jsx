import { useId, useRef, useState } from 'react'
import './PhotoGallery.css'

function GalleryImage({ photo, preview = false, lang }) {
  const [tryThumbnail, setTryThumbnail] = useState(false)
  const [unavailable, setUnavailable] = useState(false)
  const src = preview && !tryThumbnail ? photo.previewSrc ?? photo.src : photo.src

  if (unavailable) {
    return (
      <span className="photo-gallery-unavailable" role={preview ? 'status' : undefined}>
        {lang ? 'तस्बिर उपलब्ध छैन।' : 'Photo unavailable.'}
      </span>
    )
  }

  return (
    <img
      src={src}
      alt={preview ? photo.title[lang] : ''}
      width={photo.width}
      height={photo.height}
      loading={preview ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => preview && src !== photo.src ? setTryThumbnail(true) : setUnavailable(true)}
    />
  )
}

export default function PhotoGallery({
  photos = [],
  lang = 0,
  id = 'media',
  loading = false,
  error,
  onRetry,
  retryLabel,
  onLoadMore,
}) {
  const [selectedIndex, setSelectedIndex] = useState(null)
  const dialog = useRef(null)
  const titleId = useId()
  const selected = photos[selectedIndex]
  const hasNavigation = photos.length > 1
  const t = (en, ne) => lang ? ne : en

  function openPhoto(index) {
    setSelectedIndex(index)
    dialog.current.showModal()
  }

  function changePhoto(offset) {
    setSelectedIndex((index) => (index + offset + photos.length) % photos.length)
  }

  function handlePreviewKeys(event) {
    if (!hasNavigation || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return
    event.preventDefault()
    changePhoto(event.key === 'ArrowLeft' ? -1 : 1)
  }

  return (
    <section id={id} className="photo-gallery section wrap" aria-labelledby={titleId}>
      <div className="section-title">
        <h2 id={titleId}>{t('Photo Gallery', 'तस्बिर ग्यालरी')}</h2>
      </div>
      {photos.length > 0 && (
        <div className="photo-gallery-grid">
          {photos.map((photo, index) => (
            <button
              type="button"
              className="photo-gallery-card"
              key={photo.src}
              aria-label={t(`Open photo: ${photo.title[lang]}`, `तस्बिर खोल्नुहोस्: ${photo.title[lang]}`)}
              onClick={() => openPhoto(index)}
            >
              <span className="photo-gallery-image">
                <GalleryImage photo={photo} lang={lang} />
                <span className="photo-gallery-action icon" aria-hidden="true">open_in_full</span>
              </span>
            </button>
          ))}
        </div>
      )}
      {loading && photos.length === 0 && (
        <>
          <p className="photo-gallery-status" role="status">{t('Loading photos…', 'तस्बिरहरू लोड हुँदै छन्…')}</p>
          <div className="photo-gallery-grid" aria-hidden="true">
            {Array.from({ length: 6 }, (_, index) => <div className="photo-gallery-skeleton" key={index} />)}
          </div>
        </>
      )}
      {error && (
        <div className="photo-gallery-feedback">
          <p role="alert">{error}</p>
          {onRetry && (
            <button type="button" className="photo-gallery-button" onClick={onRetry}>
              {retryLabel ?? t('Try Again', 'फेरि प्रयास गर्नुहोस्')}
            </button>
          )}
        </div>
      )}
      {!loading && !error && photos.length === 0 && (
        <p className="photo-gallery-status">{t('No photos to show yet.', 'अहिलेसम्म तस्बिरहरू राखिएका छैनन्।')}</p>
      )}
      {onLoadMore && (
        <div className="photo-gallery-pagination">
          <button type="button" className="photo-gallery-button" disabled={loading} onClick={onLoadMore}>
            {loading ? t('Loading more photos…', 'थप तस्बिरहरू लोड हुँदै छन्…') : t('Load More', 'थप तस्बिरहरू हेर्नुहोस्')}
          </button>
        </div>
      )}
      <dialog
        ref={dialog}
        className="photo-lightbox"
        aria-label={t('Photo preview', 'तस्बिरको पूर्वावलोकन')}
        onClose={() => setSelectedIndex(null)}
        onKeyDown={handlePreviewKeys}
      >
        <div className="photo-lightbox-content">
          <div className="photo-lightbox-stage">
            <div className="photo-lightbox-frame">
              <button
                type="button"
                className="photo-lightbox-close"
                onClick={() => dialog.current.close()}
                aria-label={t('Close preview', 'पूर्वावलोकन बन्द गर्नुहोस्')}
              >
                <span className="icon" aria-hidden="true">close</span>
              </button>
              {selected && <GalleryImage key={selected.src} photo={selected} preview lang={lang} />}
            </div>
          </div>
          {hasNavigation && (
            <div className="photo-lightbox-controls">
              <button type="button" onClick={() => changePhoto(-1)} aria-label={t('Previous photo', 'अघिल्लो तस्बिर')}>
                <span className="icon" aria-hidden="true">chevron_left</span>
              </button>
              <button type="button" onClick={() => changePhoto(1)} aria-label={t('Next photo', 'अर्को तस्बिर')}>
                <span className="icon" aria-hidden="true">chevron_right</span>
              </button>
            </div>
          )}
        </div>
      </dialog>
    </section>
  )
}
