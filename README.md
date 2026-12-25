# この一便 / This One Bus

https://alexisbladimir0905-max.github.io/kono-ichibin/

高知県のバス時刻表（オープンデータ）から、「なくなると病院へ行って帰れなくなる人がいる便」を見つける時刻表と地図です。
A bus-stop timetable and a map that find the bus trips in Kochi, Japan, without which elderly people can no longer get to a hospital and be home the same day.

- `site/`: the page. Static files, no server. `site/js/nucleo.js` does the routing, in the browser and offline.
- `baja.py`, `prepara.py`, `relieve.py`, `calcula.mjs`: download the open data and build `site/data/`.
- `pruebas/verifica.py`: a second program, sharing no code with the first, that checks random areas.

```shell
python baja.py && python prepara.py 2027-01-13 && python relieve.py && node calcula.mjs
node sirve.mjs 8170 site 127.0.0.1
```

Browser tests: `python pruebas/usa.py` and `python pruebas/mira.py ja 390 844` (set `URL` to test a published copy).

The page asks nothing of other servers: its font (BIZ UDPGothic, SIL OFL) is cut down by `letra.py` and served with it.

Data: [GTFS Data Repository](https://gtfs-data.jp/) (CC BY 4.0); National Land Numerical Information (MLIT); elevation tiles (GSI Japan). All processed. Limits are listed on the page under "Method and data". Made with AI tools. Not an official service.
