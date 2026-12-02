import { useEffect, useState } from 'react'
import PhotoGallery from './PhotoGallery.jsx'
import { driveConfigurationError, fetchDrivePhotos, hasDriveConfig } from './googleDrivePhotos.js'

const messages = {
  configuration: [
    'Set both the Google Drive API key and folder ID to connect the gallery.',
    'ग्यालरी जोड्न Google Drive API कुञ्जी र फोल्डरको आईडी दुवै राख्नुहोस्।',
  ],
  folderId: [
    'Check the Drive folder ID and resource key. Use the ID from the folder link.',
    'Drive फोल्डरको आईडी र स्रोत कुञ्जी जाँच गर्नुहोस्। फोल्डरको लिङ्कमा भएको आईडी प्रयोग गर्नुहोस्।',
  ],
  folder: [
    'Drive could not find this folder. Check its ID and share it as “Anyone with the link” with Viewer access.',
    'Drive ले यो फोल्डर भेटेन। आईडी जाँच गर्नुहोस् र लिङ्क भएका सबैलाई हेर्ने अनुमति दिनुहोस्।',
  ],
  access: [
    'Drive denied access. Check the API key, website restrictions, and folder sharing, and confirm the Drive API is enabled.',
    'Drive ले पहुँच दिएन। API कुञ्जी, वेबसाइट प्रतिबन्ध र फोल्डरको साझेदारी जाँच गर्नुहोस्। Drive API सक्षम भएको पनि सुनिश्चित गर्नुहोस्।',
  ],
  quota: [
    'The Drive API request limit was reached. Try again in a moment.',
    'Drive API अनुरोधको सीमा पुग्यो। केही समयपछि फेरि प्रयास गर्नुहोस्।',
  ],
  expiredPage: [
    'The Drive photo list changed or expired. Reload the gallery to continue.',
    'Drive को तस्बिर सूची बदलिएको वा म्याद सकिएको छ। ग्यालरी फेरि लोड गर्नुहोस्।',
  ],
  request: [
    'The gallery could not reach Google Drive. Check your connection and try again.',
    'ग्यालरी Google Drive मा जोडिन सकेन। इन्टरनेट जाँच गरेर फेरि प्रयास गर्नुहोस्।',
  ],
  timeout: [
    'Google Drive took too long to respond. Try again.',
    'Google Drive बाट जवाफ आउन धेरै समय लाग्यो। फेरि प्रयास गर्नुहोस्।',
  ],
}

function DrivePhotos({ lang, id }) {
  const [request, setRequest] = useState({ token: undefined })
  const [view, setView] = useState({ photos: [], nextPageToken: undefined, loading: true, error: null })

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    const timeout = window.setTimeout(() => {
      controller.abort(new DOMException('Google Drive request timed out', 'TimeoutError'))
    }, 15000)

    fetchDrivePhotos(request.token, controller.signal).then(
      ({ photos, nextPageToken }) => {
        if (!active) return
        setView((current) => {
          const merged = new Map((request.token ? current.photos : []).map((photo) => [photo.src, photo]))
          for (const photo of photos) merged.set(photo.src, photo)
          return { photos: [...merged.values()], nextPageToken, loading: false, error: null }
        })
      },
      (error) => {
        if (!active) return
        const code = error.name === 'TimeoutError'
          ? 'timeout'
          : Object.hasOwn(messages, error.code) ? error.code : 'request'
        setView((current) => ({ ...current, loading: false, error: code }))
      },
    ).finally(() => window.clearTimeout(timeout))

    return () => {
      active = false
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [request])

  function load(token) {
    setView((current) => ({ ...current, loading: true, error: null }))
    setRequest({ token })
  }

  const restart = view.error === 'expiredPage'
  return (
    <PhotoGallery
      lang={lang}
      id={id}
      photos={view.photos}
      loading={view.loading}
      error={view.error ? messages[view.error][lang] : undefined}
      onRetry={view.error ? () => load(restart ? undefined : request.token) : undefined}
      retryLabel={restart ? (lang ? 'ग्यालरी फेरि लोड गर्नुहोस्' : 'Reload Gallery') : undefined}
      onLoadMore={view.nextPageToken && !view.error ? () => load(view.nextPageToken) : undefined}
    />
  )
}

export default function GoogleDrivePhotoGallery({ fallbackPhotos, lang = 0, id = 'media' }) {
  if (!hasDriveConfig && fallbackPhotos) {
    return <PhotoGallery lang={lang} id={id} photos={fallbackPhotos} />
  }
  if (driveConfigurationError) {
    return <PhotoGallery lang={lang} id={id} error={messages[driveConfigurationError][lang]} />
  }
  return <DrivePhotos lang={lang} id={id} />
}
