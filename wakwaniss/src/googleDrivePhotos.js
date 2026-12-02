/* global process */

const filesEndpoint = 'https://www.googleapis.com/drive/v3/files'
const driveIdPattern = /^[\w-]+$/
const folderMimeType = 'application/vnd.google-apps.folder'

function readLegacyEnv() {
  try {
    return {
      apiKey: process.env.REACT_APP_GOOGLE_API_KEY,
      folderId: process.env.REACT_APP_GOOGLE_FOLDER_ID,
      resourceKey: process.env.REACT_APP_GOOGLE_FOLDER_RESOURCE_KEY,
    }
  } catch {
    return {}
  }
}

const legacyEnv = readLegacyEnv()

export const driveConfig = {
  apiKey: import.meta.env?.VITE_GOOGLE_API_KEY?.trim() || legacyEnv.apiKey?.trim(),
  folderId: import.meta.env?.VITE_GOOGLE_FOLDER_ID?.trim() || legacyEnv.folderId?.trim(),
  resourceKey: import.meta.env?.VITE_GOOGLE_FOLDER_RESOURCE_KEY?.trim() || legacyEnv.resourceKey?.trim(),
}

export const hasDriveConfig = Object.values(driveConfig).some(Boolean)

export const driveConfigurationError = !driveConfig.apiKey || !driveConfig.folderId
  ? 'configuration'
  : !driveIdPattern.test(driveConfig.folderId) || (driveConfig.resourceKey && !driveIdPattern.test(driveConfig.resourceKey))
    ? 'folderId'
    : null

class DriveGalleryError extends Error {
  constructor(code) {
    super(code)
    this.code = code
  }
}

function responseError(response, payload, pageToken) {
  const error = payload?.error
  const reasons = [...(error?.errors ?? []), ...(error?.details ?? [])].map((item) => item.reason)

  if (response.status === 429 || reasons.some((reason) => /rate_?limit|quota|daily_?limit/i.test(reason))) {
    return 'quota'
  }
  if (response.status === 401 || response.status === 403 ||
      reasons.some((reason) => /api.?key|accessNotConfigured|serviceDisabled/i.test(reason))) {
    return 'access'
  }
  if (response.status === 404) return 'folder'
  if (pageToken && response.status === 400) return 'expiredPage'
  return 'request'
}

async function readDrive(url, signal, pageToken) {
  const { folderId, resourceKey } = driveConfig
  const response = await fetch(url, {
    signal,
    headers: resourceKey ? { 'X-Goog-Drive-Resource-Keys': `${folderId}/${resourceKey}` } : undefined,
    credentials: 'omit',
    referrerPolicy: 'strict-origin-when-cross-origin',
  })
  const payload = await response.json().catch(() => {
    if (signal.aborted) throw signal.reason
    return null
  })

  if (!response.ok) throw new DriveGalleryError(responseError(response, payload, pageToken))
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new DriveGalleryError('request')
  return payload
}

function thumbnailUrl(id, width) {
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w${width}`
}

function toPhoto(file) {
  const { width, height } = file.imageMediaMetadata ?? {}
  return {
    src: thumbnailUrl(file.id, 800),
    previewSrc: thumbnailUrl(file.id, 2000),
    title: file.name?.trim() ? [file.name, file.name] : ['Untitled photo', 'शीर्षक नभएको तस्बिर'],
    width,
    height,
  }
}

export async function fetchDrivePhotos(pageToken, signal) {
  const { apiKey, folderId } = driveConfig
  const url = new URL(filesEndpoint)
  url.search = new URLSearchParams({
    key: apiKey,
    q: `'${folderId}' in parents and mimeType contains 'image/' and trashed = false`,
    fields: 'nextPageToken, files(id, name, createdTime, imageMediaMetadata(width, height))',
    orderBy: 'createdTime desc',
    pageSize: '100',
  }).toString()

  const seenTokens = new Set()
  let token = pageToken
  do {
    if (token) {
      if (seenTokens.has(token)) throw new DriveGalleryError('expiredPage')
      seenTokens.add(token)
      url.searchParams.set('pageToken', token)
    }
    const { files = [], nextPageToken } = await readDrive(url, signal, token)
    if (!Array.isArray(files)) throw new DriveGalleryError('request')
    const photos = files.filter((file) => typeof file?.id === 'string' && file.id).map(toPhoto)
    if (nextPageToken && seenTokens.has(nextPageToken)) throw new DriveGalleryError('expiredPage')
    if (photos.length) return { photos, nextPageToken }
    token = nextPageToken
  } while (token)

  // A private or mistyped folder can also produce an empty list response.
  if (!pageToken) {
    const folderUrl = new URL(`${filesEndpoint}/${folderId}`)
    folderUrl.search = new URLSearchParams({ key: apiKey, fields: 'mimeType,trashed', supportsAllDrives: 'true' }).toString()
    const folder = await readDrive(folderUrl, signal)
    if (folder.mimeType !== folderMimeType || folder.trashed) throw new DriveGalleryError('folder')
  }

  return { photos: [], nextPageToken: undefined }
}
