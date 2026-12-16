import type { LocalImage } from './types'

const databaseName = 'infinite-warfare-guide-writer'
const databaseVersion = 2
const previousImageStoreName = 'draft'
const imageStoreName = 'images'
const imageRecordKey = 'local-images'

function openDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('IndexedDB is unavailable in this browser.'))
      return
    }

    const request = window.indexedDB.open(databaseName, databaseVersion)
    request.addEventListener('upgradeneeded', () => {
      const database = request.result
      const transaction = request.transaction
      if (!database.objectStoreNames.contains(imageStoreName)) {
        database.createObjectStore(imageStoreName)
      }
      if (
        transaction &&
        database.objectStoreNames.contains(previousImageStoreName)
      ) {
        const previousStore = transaction.objectStore(previousImageStoreName)
        const readRequest = previousStore.get(imageRecordKey)
        readRequest.addEventListener('success', () => {
          if (readRequest.result !== undefined) {
            transaction.objectStore(imageStoreName).put(
              readRequest.result,
              imageRecordKey,
            )
          }
          database.deleteObjectStore(previousImageStoreName)
        })
      }
    })
    request.addEventListener('success', () => resolve(request.result))
    request.addEventListener('error', () => {
      reject(request.error ?? new Error('Could not open local image storage.'))
    })
  })
}

function isLocalImageList(value: unknown): value is LocalImage[] {
  return (
    Array.isArray(value) &&
    value.every((image: unknown) => {
      if (image === null || typeof image !== 'object') return false
      return (
        'name' in image &&
        typeof image.name === 'string' &&
        'url' in image &&
        typeof image.url === 'string'
      )
    })
  )
}

export async function loadLocalImages() {
  const database = await openDatabase()
  try {
    return await new Promise<LocalImage[]>((resolve, reject) => {
      const transaction = database.transaction(imageStoreName, 'readonly')
      const request = transaction
        .objectStore(imageStoreName)
        .get(imageRecordKey)
      let savedImages: unknown

      request.addEventListener('success', () => {
        savedImages = request.result
      })
      request.addEventListener('error', () => {
        reject(request.error ?? new Error('Could not read saved images.'))
      })
      transaction.addEventListener('complete', () => {
        if (savedImages === undefined) {
          resolve([])
        } else if (isLocalImageList(savedImages)) {
          resolve(savedImages)
        } else {
          reject(new Error('Saved local image data is invalid.'))
        }
      })
      transaction.addEventListener('abort', () => {
        reject(transaction.error ?? new Error('Could not read saved images.'))
      })
    })
  } finally {
    database.close()
  }
}

export async function saveLocalImages(images: LocalImage[]) {
  const database = await openDatabase()
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(imageStoreName, 'readwrite')
      transaction.objectStore(imageStoreName).put(images, imageRecordKey)
      transaction.addEventListener('complete', () => resolve())
      transaction.addEventListener('error', () => {
        reject(transaction.error ?? new Error('Could not save local images.'))
      })
      transaction.addEventListener('abort', () => {
        reject(transaction.error ?? new Error('Could not save local images.'))
      })
    })
  } finally {
    database.close()
  }
}

export async function clearLocalImages() {
  const database = await openDatabase()
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(imageStoreName, 'readwrite')
      transaction.objectStore(imageStoreName).delete(imageRecordKey)
      transaction.addEventListener('complete', () => resolve())
      transaction.addEventListener('error', () => {
        reject(transaction.error ?? new Error('Could not clear saved images.'))
      })
      transaction.addEventListener('abort', () => {
        reject(transaction.error ?? new Error('Could not clear saved images.'))
      })
    })
  } finally {
    database.close()
  }
}
