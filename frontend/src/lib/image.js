const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
export const IMAGE_ACCEPT = ACCEPTED.join(',')
const MAX_FILE_BYTES = 8 * 1024 * 1024

/**
 * Turn a picked file into a small JPEG data URL. The picture is scaled down so its longest side
 * is at most `max` pixels, which keeps what we store and send to the server small.
 */
export function readImage(file, { max = 800, quality = 0.82 } = {}) {
  return new Promise((resolve, reject) => {
    if (!ACCEPTED.includes(file.type)) {
      return reject(new Error('Use a JPG, PNG, WebP or GIF image.'))
    }
    if (file.size > MAX_FILE_BYTES) {
      return reject(new Error('That picture is over 8 MB. Choose a smaller one.'))
    }
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      const scale = Math.min(1, max / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(img.width * scale))
      canvas.height = Math.max(1, Math.round(img.height * scale))
      const ctx = canvas.getContext('2d')
      // JPEG has no transparency, so paint a white background first.
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL('image/jpeg', quality))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('We could not read that picture. Try another one.'))
    }
    img.src = url
  })
}
