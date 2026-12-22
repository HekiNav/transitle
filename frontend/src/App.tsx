import { Suspense, use, useEffect, useRef, useState } from 'react'
import * as GeoJSON from 'geojson'
import Map, { Layer, Source, type MapRef } from '@vis.gl/react-maplibre'
import "maplibre-gl/dist/maplibre-gl.css"
import { LngLatBounds, setWorkerUrl } from "maplibre-gl"
import center from '@turf/center'
import type { DigitransitRoute, DigitransitStop, DigitransitTrip } from './digitransit'

const API_URL = "https://transitle-api.hekinav.dev"

const MAP_IMAGES: { id: string, path?: string }[] = [
  { id: "pin_origin" },
  { id: "pin_destination" },
]

setWorkerUrl("/maplibre-gl-worker.js")

function App() {
  const [playedToday, setPlayedToday] = useState<boolean>(!!localStorage.getItem("played"))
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
  gtfs: DigitransitRoute
}

export type AnyLocation = StopLocation | GenericLocation

export interface Leg {
  start: number,
  end: number,
}
export interface WalkingLeg extends Leg {
  from: AnyLocation,
  to: AnyLocation,
}
export interface TransitLeg extends Leg {
  from: StopLocation,
  to: StopLocation,
  trip: DigitransitTrip
}
export type AnyLeg = WalkingLeg | TransitLeg

function Play() {
  const data: GeoJSON.FeatureCollection = use(pointsPromise)
  if (data.features.length != 2) return ""

  const legs: Leg[] = []

  const map = useRef<MapRef>(null)

  useEffect(() => {

  }, [data])

  const onload = () => {
    const centers = data.features.map(f => center(f.geometry).geometry.coordinates as [number, number])
    console.log(centers, new LngLatBounds(centers as never))
    map.current?.fitBounds(
      new LngLatBounds(centers[0], centers[0]).extend(centers[1]),
      {
        padding: 50,
        animate: true,
        duration: 2000
      })

    const m = map.current?.getMap()
    if (!m) return
    MAP_IMAGES.forEach(async ({ id, path }) => !m.hasImage(id) && m.addImage(id, (await m.loadImage(path || `/icon/${id}.png`)).data))
  }

  return <>
    <h1 className='text-2xl font-medium text-80'>Find a route from <span className="text-blue">{data.features[0].properties?.name}</span> to <span className="text-blue">{data.features[1].properties?.name}</span></h1>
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
            geometry: center(data.features[0]).geometry,
            properties: {
              type: "origin"
            }
          },
          {
            type: "Feature",
            geometry: center(data.features[1]).geometry,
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
    </Map>
  </>
}

const pointsPromise = getPoints()

async function getPoints() {
  return (await fetch(API_URL + "/poi?count=2")).json()
}

export default App

