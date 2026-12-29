import { WORLDCOVER, woodsFrom } from "../landcover.mjs";
import { overpass } from "../net.mjs";
import { SPAIN, spainGround } from "../spain.mjs";

/** Las Salinas, the old salt lagoon in the middle of town. OpenStreetMap calls it a marsh, which would be drawn as dry ground, but satellites see open water there. */
const lagoon = async () => (await overpass("[out:json][timeout:60];relation(10037488);out body geom;")).map((e) => ({ ...e, tags: { ...e.tags, natural: "water" } }));

/** The walls and the ridge of the Peñón, as [lat, lon]. From space its bushes look like lawns, but it is bare limestone between them. */
const CRAG = [[38.63596, 0.07408], [38.6356, 0.075], [38.63514, 0.07683], [38.63397, 0.07867], [38.63235, 0.08097], [38.63109, 0.08051], [38.63217, 0.07775], [38.63289, 0.07591], [38.63307, 0.07442], [38.6339, 0.0737], [38.6344, 0.0722], [38.6355, 0.0721]];

// Calpe, whose Peñón de Ifach rises 332 m straight out of the sea. Like Nazaré it needs bare rock and a height every 10 m, or its walls become slopes. The ground comes from the national laser scan.
export default {
  box: [38.6, 0.01, 38.68, 0.11], ground: spainGround, groundSource: SPAIN, mountains: true, step: 10, clearWalls: true,
  // A few spots of seabed, 5 m down, would lift the open sea past the edge of the map above the water and draw it as a green plain.
  settle: (up) => up.map((v) => Math.max(v, 0)),
  // The map lacks the pines on the Peñón and most woods between the villas.
  woods: async (box, say, rock) => [...await woodsFrom(box, say, rock), ...await lagoon()], woodsSource: { ...WORLDCOVER, used: "Woods that OpenStreetMap doesn't have" },
  // April 19, 2026, had no clouds, and the slopes were still green from the winter rain. `dry` keeps trees off the seagrass, which looks green in the shallow bays.
  greenery: { day: "S2C_MSIL2A_20260419T105021_R051_T31SBC_20260419T161518", cover: "ESA_WorldCover_10m_2021_v200_N36E000", mapped: CRAG, dry: true,
    source: { name: "ESA WorldCover project 2021, contains modified Copernicus Sentinel data (2021 and 2026) processed by ESA WorldCover consortium", license: "CC BY 4.0", url: "https://esa-worldcover.org/en/data-access", used: "Gardens, farmland and wild trees that the map doesn't have" } },
};
