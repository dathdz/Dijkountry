import type { FeatureCollection, MultiPolygon } from 'geojson'
import { useEffect, useState } from 'react'

type Atlas = FeatureCollection<MultiPolygon, { code: string | null; name: string }>
let pending: Promise<Atlas> | undefined
let cached: Atlas | undefined
function load() {
  return (pending ??= fetch(import.meta.env.BASE_URL + 'data/world.geojson')
    .then(async (response) => {
      if (!response.ok) throw new Error('Map unavailable')
      const data: Atlas = await response.json()
      if (!data.features?.length) throw new Error('Missing features')
      cached = data
      return data
    })
    .catch((error) => {
      pending = undefined
      throw error
    }))
}
export function useAtlas() {
  const [atlas, setAtlas] = useState(cached)
  const [failed, setFailed] = useState(false)
  const [request, setRequest] = useState(0)
  useEffect(() => {
    let active = true
    load()
      .then((data) => {
        if (active) setAtlas(data)
      })
      .catch(() => {
        if (active) setFailed(true)
      })
    return () => {
      active = false
    }
  }, [request])
  return {
    atlas,
    failed,
    retry: () => {
      setFailed(false)
      setRequest((n) => n + 1)
    },
  }
}
