"use client"

// Top-level imports are safe here — this component is always loaded via
// dynamic(() => import("./PropertyMap"), { ssr: false }), so it never runs on the server.
import { useEffect, useRef } from "react"
import L from "leaflet"
import "leaflet.markercluster"
import "leaflet/dist/leaflet.css"
import "leaflet.markercluster/dist/MarkerCluster.css"
import "leaflet.markercluster/dist/MarkerCluster.Default.css"
import type { Property } from "@/lib/types"

interface Props {
  properties: Property[]
  selectedId: number | null
  onSelect: (p: Property) => void
}

function getColor(p: Property): string {
  if (p.yield_rating === "High")   return "#16a34a"
  if (p.yield_rating === "Medium") return "#2563eb"
  if (p.yield_rating === "Low")    return "#f97316"
  return "#64748b"
}

function pinIcon(color: string) {
  return L.divIcon({
    className: "",
    html: `<div style="width:13px;height:13px;background:${color};border:2.5px solid white;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.45);"></div>`,
    iconSize: [13, 13],
    iconAnchor: [6, 6],
  })
}

function popupHtml(p: Property, color: string): string {
  return `
    <div style="min-width:210px;font-family:system-ui,sans-serif;padding:2px 0">
      <div style="font-weight:700;font-size:13px;margin-bottom:5px;color:#0f172a;line-height:1.3">${p.project}</div>
      <div style="font-size:11px;color:#475569;margin:2px 0">${p.zone ?? ""}</div>
      <div style="font-size:11px;color:#475569;margin:2px 0">${p.price ?? "—"}</div>
      <div style="font-size:11px;color:#475569;margin:2px 0">${p.property_type ?? ""}</div>
      <div style="margin-top:7px;font-size:11px;font-weight:700;color:${color}">Yield: ${p.yield_rating ?? "—"}</div>
    </div>`
}

export default function PropertyMap({ properties, selectedId, onSelect }: Props) {
  const containerRef  = useRef<HTMLDivElement>(null)
  const mapRef        = useRef<L.Map | null>(null)
  const clusterRef    = useRef<any>(null)
  const markerMapRef  = useRef<Map<number, L.Marker>>(new Map())

  // ── Initialise map once ──────────────────────────────────
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = L.map(containerRef.current, {
      center: [13.75, 100.52],
      zoom: 12,
      zoomControl: false,
    })

    L.control.zoom({ position: "bottomright" }).addTo(map)

    L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
      maxZoom: 19,
    }).addTo(map)

    const cluster = (L as any).markerClusterGroup({
      chunkedLoading: true,
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
      maxClusterRadius: 50,
    })
    map.addLayer(cluster)

    mapRef.current    = map
    clusterRef.current = cluster

    return () => {
      map.remove()
      mapRef.current    = null
      clusterRef.current = null
    }
  }, [])

  // ── Rebuild markers whenever filtered properties change ──
  useEffect(() => {
    const cluster = clusterRef.current
    const map     = mapRef.current
    if (!cluster || !map) return

    cluster.clearLayers()
    markerMapRef.current.clear()

    properties.forEach(p => {
      if (p.lat == null || p.lon == null) return
      const color  = getColor(p)
      const marker = L.marker([p.lat, p.lon], { icon: pinIcon(color) })
      marker.bindPopup(popupHtml(p, color), { maxWidth: 280 })
      marker.on("click", () => onSelect(p))
      cluster.addLayer(marker)
      markerMapRef.current.set(p.id, marker)
    })
  }, [properties, onSelect])

  // ── Pan to selected marker ───────────────────────────────
  useEffect(() => {
    if (!mapRef.current || !selectedId) return
    const marker = markerMapRef.current.get(selectedId)
    if (marker) {
      mapRef.current.setView(
        marker.getLatLng(),
        Math.max(mapRef.current.getZoom(), 14),
        { animate: true }
      )
    }
  }, [selectedId])

  return <div ref={containerRef} className="w-full h-full" />
}
