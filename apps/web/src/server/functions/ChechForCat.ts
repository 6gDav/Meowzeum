let catModelPromise: ReturnType<typeof loadCatModel> | undefined

async function loadCatModel() {
  if (import.meta.env.SSR) {
    throw new Error('Cat detection is only available in the browser.')
  }

  await import('@tensorflow/tfjs')
  const cocoSsd = await import('@tensorflow-models/coco-ssd')
  return cocoSsd.load()
}

function getCatModel() {
  if (!catModelPromise) {
    catModelPromise = loadCatModel().catch((error: unknown) => {
      catModelPromise = undefined
      throw error
    })
  }
  return catModelPromise
}

export async function imageContainsCat(imageUrl: string) {
  const image = new Image()
  image.crossOrigin = 'anonymous'
  image.src = imageUrl

  const [model] = await Promise.all([getCatModel(), image.decode()])
  const detections = await model.detect(image)
  return detections.some((detection) => detection.class === 'cat' && detection.score > 0.625)
}