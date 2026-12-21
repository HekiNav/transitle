import express from "express"
import * as GeoJSON from "geojson"
import fs from "fs/promises"
import cors from "cors"

const app = express()
const port = 3030

const osmData: GeoJSON.FeatureCollection = JSON.parse((await fs.readFile("./poi.geojson")).toString())
if (!osmData) throw "No OSM Data"

app.use(cors())

app.get('/', (req, res) => {
  res.send('API')
})

app.get('/poi', (req, res) => {
  const count = Number(req.query.count || "1")
  let i = 0
  let data: GeoJSON.Feature[] = []
  while (i < count) {
    i++
    data.push(osmData.features[Math.floor(Math.random()*osmData.features.length)]!)
  }
  res.json({
    features: data
  } as GeoJSON.FeatureCollection)
})

app.listen(port, () => {
  console.log(`App listening on port ${port}`)
})