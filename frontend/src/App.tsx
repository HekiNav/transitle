import { Suspense, use } from 'react'
import './App.css'
import type { GeoJSON } from 'geojson'

const API_URL ="https://transitle-api.hekinav.dev"

function App() {
  return (
    <>
      <Suspense fallback={<>Loading</>}>
        <Play></Play>
      </Suspense>
    </>
  )
}

function Play() {
  const data: GeoJSON.FeatureCollection = use(getPoints())
  return <>
      {data.features[0].properties?.id}
  </>
}

async function getPoints() {
  return (await fetch(API_URL + "/poi?count=2")).json()
}

export default App

