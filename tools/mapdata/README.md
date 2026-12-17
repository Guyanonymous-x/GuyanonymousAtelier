# Map data scripts

These scripts made `src/js/mapdata.js` and `src/js/mapdata-water.js` from Natural Earth shapefiles (public domain, naturalearthdata.com). They need only Python 3; no extra packages.

1. Download the Natural Earth zips into a folder of their own: 110m and 50m admin-0 countries, 50m admin-1 states and provinces, populated places, lakes and rivers; for the Canada waterways map also the 10m `rivers_north_america`, `lakes_north_america`, `rivers_lake_centerlines` and `lakes`.
2. Unpack them with `unzip_ne.py` (arguments: the zip folder, then the folder to unpack into).
3. Build with `make_mapdata.py` (arguments: the unpack folder, then the path of the output mapdata.js), then `make_canwater.py` (arguments: the 10m unpack folder, the 50m unpack folder, then the path of the output mapdata-water.js).

4. For the finer outlines and water, run `make_hires.py` last. It needs the Atlas of Canada 1:1,000,000 boundary polygons, rivers and waterbodies (Natural Resources Canada, ftp.maps.canada.ca/pub/nrcan_rncan/vector/framework_cadre/Atlas_of_Canada_1M/; Open Government Licence – Canada), the USGS 1:1,000,000 states, streams and waterbodies (prd-tnm.s3.amazonaws.com/StagedProducts/Small-scale/data/; public domain) and Natural Earth's 10m admin-0 countries, all unpacked into one folder. Write make_canwater.py's output to a scratch file first, then run `make_hires.py <unpack folder> <mapdata.js> <mapdata-water.js> <the make_canwater.py output>`. It replaces the provinces and states (keeping their names, codes and label points), the world countries, and the Canada and US rivers and lakes. It takes about two minutes. Its settings (simplification, smallest island, lake and Strahler order kept) are at the top of the outline section.

5. For the night and road maps, run `make_night_roads.py <BlackMarble_2016_3km_gray_geo.tif> <folder with ne_10m_roads.*> <src/js/mapdata-extra.js> <folder with ne_10m_railroads.*>`. The night lights are NASA Earth Observatory's Black Marble 2016, grey, 3 km (public domain); the roads and railways are Natural Earth's 10m roads and railroads (public domain). It takes a few seconds.

`inspect_ne10.py` only prints what a shapefile holds. Run the scripts with `python -I` and keep the downloaded files in a folder apart from the scripts.

6. For the French and Spanish map labels (v5.0), run `make_mapnames.py <unpack folder> src/js` last. It reads the names that mapdata.js and mapdata-water.js label and writes `src/js/mapdata-names.js`: the countries' `name_fr` and `name_es` from Natural Earth's 10m admin-0 countries, the official French names of Canadian rivers and lakes from the Atlas of Canada tables (the `nom` field), a table of the usual French and Spanish names for provinces, states, capitals, large cities and well-known lakes and rivers (in the script), and "Lac X" / "Lago X" for the other lakes. The app adds these names to its translation tables. It takes a few seconds.
