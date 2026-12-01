import { useEffect, useMemo, useRef, useState } from 'react'
import MapView, { Marker, Source, Layer } from 'react-map-gl/maplibre'
import 'maplibre-gl/dist/maplibre-gl.css'
import { LocateFixed, WifiOff } from 'lucide-react'
import clsx from 'clsx'
import { calcAQI } from '../../utils/aqi'

const MAP_STYLE = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors',
    },
  },
  layers: [
    { id: 'bg', type: 'background', paint: { 'background-color': '#070b14' } },
    { id: 'osm', type: 'raster', source: 'osm' },
  ],
}

const DEFAULT_VIEW = { longitude: 72.5873, latitude: 23.0258, zoom: 14, pitch: 0 }

// The parent decides the size and position (for example "absolute inset-0").
export default function LiveMap({ trail, latest, hasFix, aqi, className }) {
  const mapRef = useRef(null)
  const [follow, setFollow] = useState(true)
  const [tileError, setTileError] = useState(false)

  const geojson = useMemo(() => {
    const pts = trail.filter((r) => r.latitude && r.longitude)
    const features = []
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1]
      const b = pts[i]
      if (Math.abs(a.latitude - b.latitude) + Math.abs(a.longitude - b.longitude) > 0.01) continue
      features.push({
        type: 'Feature',
        properties: { color: calcAQI(b.pm25, b.pm10).color },
        geometry: {
          type: 'LineString',
          coordinates: [
            [a.longitude, a.latitude],
            [b.longitude, b.latitude],
          ],
        },
      })
    }
    return { type: 'FeatureCollection', features }
  }, [trail])

  useEffect(() => {
    if (follow && hasFix && latest) {
      mapRef.current?.easeTo({ center: [latest.longitude, latest.latitude], duration: 1500 })
    }
  }, [latest, follow, hasFix])

  return (
    <div className={clsx('overflow-hidden', className)}>
      <MapView
        ref={mapRef}
        initialViewState={DEFAULT_VIEW}
        mapStyle={MAP_STYLE}
        style={{ width: '100%', height: '100%' }}
        onDragStart={() => setFollow(false)}
        onError={() => setTileError(true)}
        onData={(e) => {
          if (e.dataType === 'source' && e.isSourceLoaded) setTileError(false)
        }}
      >
        <Source id="trail" type="geojson" data={geojson}>
          <Layer
            id="trail-glow"
            type="line"
            layout={{ 'line-cap': 'round', 'line-join': 'round' }}
            paint={{ 'line-color': ['get', 'color'], 'line-width': 10, 'line-blur': 8, 'line-opacity': 0.4 }}
          />
          <Layer
            id="trail-line"
            type="line"
            layout={{ 'line-cap': 'round', 'line-join': 'round' }}
            paint={{ 'line-color': ['get', 'color'], 'line-width': 4 }}
          />
        </Source>

        {hasFix && (
          <Marker longitude={latest.longitude} latitude={latest.latitude} anchor="center">
            <div className="relative grid h-11 w-11 place-items-center">
              <span
                className="absolute inset-0 animate-ping rounded-full opacity-25"
                style={{ backgroundColor: aqi.color }}
              />
              <span
                className="relative h-4 w-4 rounded-full border-2 border-white"
                style={{ backgroundColor: aqi.color, boxShadow: `0 0 14px ${aqi.color}` }}
              />
            </div>
          </Marker>
        )}
      </MapView>

      <button
        onClick={() => setFollow((f) => !f)}
        className={clsx(
          'absolute left-3 top-3 flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium backdrop-blur transition',
          follow
            ? 'border-aurora-mint/40 bg-aurora-mint/15 text-aurora-mint'
            : 'border-white/10 bg-ink-950/80 text-slate-300 hover:text-white',
        )}
      >
        <LocateFixed size={13} />
        {follow ? 'Following station' : 'Follow station'}
      </button>

      {tileError && (
        <div className="absolute bottom-3 left-3 right-3 flex items-center gap-2 rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-200 backdrop-blur sm:right-auto sm:max-w-sm">
          <WifiOff size={14} className="shrink-0" />
          Map tiles could not load. Check your connection or ad blocker. The route and marker still work.
        </div>
      )}

      {!hasFix && (
        <div className="absolute inset-0 grid place-items-center bg-ink-950/70 backdrop-blur-sm">
          <p className="text-sm text-slate-300">Waiting for GPS fix…</p>
        </div>
      )}
    </div>
  )
}