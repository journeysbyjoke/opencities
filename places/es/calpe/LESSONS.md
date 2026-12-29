# What Calpe taught us

- **A few spots of seabed can turn the open sea into a green plain.** The world's heights go 5 m below zero here, and the country past the map's edge counts from the lowest one. So the whole sea stood 5 m high and was drawn as land. `settle` in `builder/cities/es-calpe.mjs` raises those spots to zero.
- **Trees on the brink of a cliff throw streaks into the sky.** With a height every 10 m, the Peñón's walls are so steep that the shadow of a tree at the edge ran up them and far past the top. `clearWalls` keeps trees 10 m away from steep walls. Another place with cliffs and `step: 10` can use it too.
- **Bushes on rock look like lawns from space.** The satellite made the whole Peñón green. `mapped` in `greenery` leaves its walls and ridge as bare limestone, and the pines around its foot stay.
- **Seagrass looks green too.** The satellite put 125 trees in the shallow bay east of the rock. `dry: true` in `greenery` keeps trees off everything WorldCover calls water.
- **`lookUp` in `view` counts for every landmark, not only the opening view.** At 110 it framed the Peñón well, and showed only sea above La Muralla Roja.
- **Las Salinas is open water, though the map calls it a marsh.** The builder doesn't draw marshes, so the lagoon was dry sand. The city's file reads its outline and calls it water, as the Sentinel-2 picture of April 19, 2026, shows it. In a dry summer it can shrink.
- **A photo with a landmark behind it says where it was taken.** The #CALPE sign isn't on the map. The Peñón stands right behind it in a photo, and the letters get smaller from E to #, which gave the direction it faces. That fits the wall of only one bulge of the promenade, beside the Oceanic. `site/scripts/art/calpe-signs.mjs` draws it.
- **What is still simple:** La Muralla Roja has its outline and its reds, but its heights are estimated from its floors, and its blue courtyards and stairs are missing. The church and Xanadú still have their plain blocks.
