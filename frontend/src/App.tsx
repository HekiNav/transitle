import { Suspense, use, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import * as GeoJSON from 'geojson'
import Map, { Layer, Source, type MapRef } from '@vis.gl/react-maplibre'
import "maplibre-gl/dist/maplibre-gl.css"
import { LngLatBounds, MapMouseEvent, setWorkerUrl } from "maplibre-gl"
import center from '@turf/center'
import { getNearbyStops, getRouteColor, getStopDepartures, type DigitransitStop, type DigitransitTrip, type WithDigitransitRoutes } from './digitransit'
import { cachePromise } from './cache'

const API_URL = "https://transitle-api.hekinav.dev"

const MAP_IMAGES: { id: string, path?: string }[] = [
  { id: "pin_origin" },
  { id: "pin_destination" },
]

const HOUR_WEIGHTS = [
  265,
  169,
  32,
  15,
  172,
  860,
  1352,
  1674,
  1549,
  1367,
  1264,
  1247,
  1317,
  1401,
  1561,
  1624,
  1565,
  1412,
  1189,
  1072,
  961,
  814,
  715,
  495,
]

setWorkerUrl("/maplibre-gl-worker.js")

function App() {
  const [playedToday, _setPlayedToday] = useState<boolean>(!!localStorage.getItem("played"))
  return (
    <main className="bg-white px-6 py-10 md:w-250 md:max-w-8/10 mx-auto shadow-lg overflow-y-scroll">
      <section className="flex flex-col gap-8 px-4 md:px-12">
        {
          playedToday && <>
            You already played
          </>
        }
        {!playedToday &&
          <Suspense fallback={<>Loading game</>}>
            <Play></Play>
          </Suspense>
        }
      </section>
    </main>
  )
}

export interface Location<T extends string> {
  lat: number,
  lng: number,
  name: string,
  type: T
}

export interface StopLocation extends Location<"stop"> {
  gtfs: DigitransitStop
}

export interface GenericLocation extends Location<"generic"> {
}

export type AnyLocation = StopLocation | GenericLocation

export interface Leg {
  start: number,
  end?: number,
}
export interface WalkingLeg extends Leg {
  from: AnyLocation,
  to?: AnyLocation,
}
export interface TransitLeg extends Leg {
  from: StopLocation,
  to?: StopLocation,
  trip: DigitransitTrip
}
export type AnyLeg = WalkingLeg | TransitLeg

const EMPTY: GeoJSON.FeatureCollection = { features: [], type: "FeatureCollection" }

function Play() {
  const data: GeoJSON.FeatureCollection = use(pointsPromise)
  if (data.features.length != 2) return ""
  const time = useMemo(getTimeOfDay, [])

  const centers = data.features.map(f => center(f.geometry).geometry.coordinates as [number, number])

  const startOfToday = new Date()
  startOfToday.setUTCHours(0, 0, 0, 0)

  const [legs, setLegs] = useState<AnyLeg[]>([
    {
      start: startOfToday.getTime() + 24 * time.hour + 24 * 60 * time.minutes,
      from: {
        type: "generic",
        lat: centers[0][1],
        lng: centers[0][0],
        name: data.features[0].properties?.name
      }
    }
  ])

  const [mapLoaded, setMapLoaded] = useState<boolean>(false)
  const [mapData, setMapData] = useState<GeoJSON.FeatureCollection>(EMPTY)

  const lastLeg = legs[legs.length - 1]

  const map = useRef<MapRef>(null)

  const onload = () => {

    map.current?.fitBounds(
      new LngLatBounds(centers[0], centers[0]).extend(centers[1]),
      {
        padding: 50,
        animate: true,
        duration: 2000
      }).once("idle", () => setMapLoaded(true))

    const m = map.current?.getMap()
    if (!m) return
    MAP_IMAGES.forEach(async ({ id, path }) => !m.hasImage(id) && m.addImage(id, (await m.loadImage(path || `/icon/${id}.png`)).data))
  }

  return <>
    <h1 className='text-2xl font-medium text-80'>Find a route from <span className="text-blue">{data.features[0].properties?.name}</span> to <span className="text-blue">{data.features[1].properties?.name}</span> at <span className="text-blue">{time.hour}:{time.minutes.toString().padStart(2, "0")}</span></h1>
    {mapLoaded && <Suspense fallback={"Loading"}>
      {!lastLeg.to && lastLeg.from.type == "generic" && <NearbyStops setLastLeg={(l) => setLegs([...legs.slice(0,-1), l])} lastLeg={lastLeg} map={map} setMapData={setMapData}></NearbyStops>}
    </Suspense>}
    <Map
      ref={map}
      onLoad={onload}
      initialViewState={{
        longitude: 24.9,
        latitude: 60.3,
        zoom: 9
      }}
      style={{ width: "100%", height: 600 }}
      mapStyle="/map_style.json"
    >
      <Source id='data' type='geojson' data={{
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            geometry: {
              type: "Point",
              coordinates: centers[0]
            },
            properties: {
              type: "origin"
            }
          },
          {
            type: "Feature",
            geometry: {
              type: "Point",
              coordinates: centers[1]
            },
            properties: {
              type: "destination"
            }
          }
        ]
      }}>
        <Layer filter={["in", ["get", "type"], ["literal", ["origin", "destination"]]]} type='symbol'
          paint={{

          }}
          layout={{
            "icon-image": ["concat", "pin_", ["get", "type"]],
            "icon-anchor": "bottom",
            "icon-size": 0.3
          }}
        />
      </Source>
      <Source id="thingies" type="geojson" data={mapData}>
        <Layer type='circle'
          filter={["==", ["get", "type"], "nearby_stop"]}
          paint={{
            "circle-radius": [
              "interpolate",
              ["exponential", 2],
              ["zoom"],
              10, 5,
              18, 10
            ],
            "circle-color": ["get", "color"],
          }}
        />
        <Layer type='circle'
          filter={["==", ["get", "type"], "nearby_stop"]}
          paint={{
            "circle-radius": [
              "interpolate",
              ["exponential", 2],
              ["zoom"],
              10, 3,
              18, 8
            ],
            "circle-color": "#fff",
          }}
        />
      </Source>
    </Map>
  </>
}

export interface LocationThingyProps {
  map: RefObject<MapRef | null>,
  setMapData: (f: GeoJSON.FeatureCollection) => void
  lastLeg: AnyLeg,
  setLastLeg: (l: AnyLeg) => void
}
const cachedNearbyStops = cachePromise(getNearbyStops)

function NearbyStops({ lastLeg, map, setMapData, setLastLeg }: LocationThingyProps) {
  const nearbyStops = use(cachedNearbyStops(lastLeg.from))

  const [selectedStop, setSelectedStop] = useState<{ stop: WithDigitransitRoutes<DigitransitStop>, pos: { x: number, y: number } } | null>()

  useEffect(() => {
    console.log(nearbyStops.data.stopsByRadius.edges)
    setMapData({
      type: "FeatureCollection",
      features: nearbyStops.data.stopsByRadius.edges.map(m => ({
        type: "Feature",
        properties: { ...m, type: "nearby_stop", color: getRouteColor(Math.max(...m.node.stop.routes.map(r => r.type))) },
        geometry: {
          type: "Point",
          coordinates: [m.node.stop.lon, m.node.stop.lat]
        }
      }))
    })
    map.current?.flyTo({
      center: lastLeg.from,
      duration: 5000,
      zoom: 13.5
    })
    if (!map.current) return
    function onMouseMove(e: MapMouseEvent & Object) {
      const stop = getStop(e)
      if (stop && stop?.stop.gtfsId == selectedStop?.stop.gtfsId) return
      setSelectedStop(stop ? { stop: stop?.stop, pos: { x: e.originalEvent.clientX, y: e.originalEvent.clientY } } : null)
    }
    function getStop(e: MapMouseEvent) {
      return nearbyStops.data.stopsByRadius.edges.map(s => s.node.stop).reduce<{ stop: WithDigitransitRoutes<DigitransitStop>; score: number } | null>((p, c) => {
        const fpoint = map.current?.project(c)
        if (!fpoint) return p
        const d = fpoint.distSqr(e.point)
        if (d < 100 && (!p || p.score > d)) return { score: d, stop: c }
        return p
      }, null)
    }
    function onClick(_: MapMouseEvent & Object) {
      //const stop = getStop(e)
      setLastLeg({
        from: lastLeg.from,
        start: lastLeg.start,
      })
    }
    map.current?.on("mousemove", onMouseMove)
    map.current?.on("click", onClick)
    return () => {
      map.current?.off("mousemove", onMouseMove)
      map.current?.off("click", onClick)
    }
  }, [nearbyStops])


  return <>
    <div>
      <h2 className="text-xl font-medium text-blue">Current step</h2>
      <p>Select the first stop to walk to</p>
    </div>
    {selectedStop && <div className='absolute z-2000 flex flex-col gap-2 font-round bg-white border-2 border-30 p-4 shadow-xl/10 rounded-xl' style={{
      top: selectedStop.pos.y,
      left: selectedStop.pos.x + 20
    }}>
      <h1 className='text-blue text-2xl font-medium'>{selectedStop.stop.name}</h1>
      <div className='flex gap-1 text-lg'>
        <span className='px-1 bg-10 font-narrow rounded' hidden={!selectedStop.stop.code}>{selectedStop.stop.code}</span>
        <span className='px-1 bg-10 font-narrow rounded' hidden={!selectedStop.stop.platformCode}>pl. {selectedStop.stop.platformCode}</span>
      </div>
      <h2 className='text-blue text-xl font-medium'>Departures</h2>
      <Suspense fallback="Loading departures">
        <StopDepartures stopId={selectedStop.stop.gtfsId}></StopDepartures>
      </Suspense>
    </div>}
  </>
}
const cachedStopDepartures = cachePromise(getStopDepartures)
function StopDepartures({ stopId }: { stopId: string, time?: number }) {

  const data = use(cachedStopDepartures(stopId))

  console.log(data)
  return <div className='flex flex-col gap-1'>
    {
      data.data.stop.stoptimesWithoutPatterns.map((d, i) =>
        <div key={i} className={`p-1 w-full flex gap-2 rounded-lg ${i % 2 == 0 ? "bg-10" : "bg-white"}`}>
          <div className='px-1 font-round font-medium text-white rounded' style={{ backgroundColor: getRouteColor(d.trip.route.type) }}>{d.trip.route.shortName}</div>
          <div className='font-narrow'>{d.headsign}</div>
          <div className='ml-auto pl-8'><DepartureTime realtime={d.realtime} time={d.serviceDay + (d.realtimeDeparture || d.scheduledDeparture)}></DepartureTime></div>
        </div>
      )
    }
    {
      data.data.stop.stoptimesWithoutPatterns.length == 0 && <p>No departures</p>
    }
  </div>
}

const pointsPromise = getPoints()

async function getPoints() {
  return (await fetch(API_URL + "/poi?count=2")).json()
}

function getTimeOfDay() {
  const total = HOUR_WEIGHTS.reduce((p, c) => p + c, 0)
  const random = Math.floor(Math.random() * total)
  const hour = HOUR_WEIGHTS.reduce((p, c, i) => p.index >= 0 ? p : p.total >= random ? { index: i, total: p.total } : { index: p.index, total: p.total + c }, { index: -1, total: 0 }).index
  return { hour: hour, minutes: Math.floor(Math.random() * 60) }
}

function DepartureTime({ time, realtime }: { time: number, realtime: boolean }) {
  console.log(time)
  const diff = time - (Date.now() / 1000)
  if (diff < 600) return <span className={`${realtime ? "text-lime" : ""}`}>{Math.floor(diff / 60)} min</span>
  const timeAsDate = new Date(time*1000)
  return <span className={`${realtime ? "text-lime" : ""}`}>{timeAsDate.getHours()}:{timeAsDate.getMinutes().toString().padStart(2, "0")}</span>
}

export default App

