# What Calpe taught us

- **A few spots of seabed can turn the open sea into a green plain.** The world's heights go 5 m below zero here, and the country past the map's edge counts from the lowest one. So the whole sea stood 5 m high and was drawn as land. `settle` in `builder/cities/es-calpe.mjs` raises those spots to zero.
- **Trees on the brink of a cliff throw streaks into the sky.** With a height every 10 m, the Peñón's walls are so steep that the shadow of a tree at the edge ran up them and far past the top. `clearWalls` keeps trees 10 m away from steep walls. Another place with cliffs and `step: 10` can use it too.
- **Bushes on rock look like lawns from space.** The satellite made the whole Peñón green. `mapped` in `greenery` leaves its walls and ridge as bare limestone, and the pines around its foot stay.
- **Seagrass looks green too.** The satellite put 125 trees in the shallow bay east of the rock. `dry: true` in `greenery` keeps trees off everything WorldCover calls water.
- **`lookUp` in `view` counts for every landmark, not only the opening view.** At 110 it framed the Peñón well, and showed only sea above La Muralla Roja.
- **Las Salinas is open water, though the map calls it a marsh.** The builder doesn't draw marshes, so the lagoon was dry sand. The city's file reads its outline and calls it water, as the Sentinel-2 picture of April 19, 2026, shows it. In a dry summer it can shrink.
- **The Baños de la Reina are a cut in the ground with a rock model over it.** The map paints water on the ground, so the floor of the cut becomes the water of the tanks, and `calpe-banos.mjs` gives the pool and its channels one outline of water. The sizes come from an archaeologist's survey. The PDF's text loses the digit 1, so check "9,75 m" against the drawing: the pool is about 19 m long.
- **Flamingos stand where people watch them,** in front of the bird viewpoints that OpenStreetMap has around Las Salinas. Their model has a viewpoint's map id, because a landmark with a `shape` can't have a model of its own too.
- **After a rebuild,** run `node site/scripts/art/calpe-flamingos.mjs` and `node site/scripts/art/calpe-banos.mjs` again.
- **What is still simple:** La Muralla Roja has its outline and its reds, but its heights are estimated from its floors, and its blue courtyards and stairs are missing. The church and Xanadú still have their plain blocks.
