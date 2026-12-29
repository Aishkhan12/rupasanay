'use client'

export const downloadApkFile = async (
  apkUrl: string,
  fileName = 'my-app.apk'
): Promise<void> => {
  try {
    const response = await fetch(apkUrl)

    if (!response.ok) {
      throw new Error('Failed to download APK')
    }

    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()

    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error('APK download error:', error)
    alert('Unable to download app. Please try again.')
  }
}
