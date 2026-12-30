# Руки

Ефекти в камері, якими керуєш пальцями: https://danechkabe.github.io/ruky/

Клацання пальцями перемикає ефект. Струна, вікно, час, світло, крапля, луна, рій, точки.
Відео не залишає пристрою: руки шукає MediaPipe Hand Landmarker прямо в браузері, звук синтезується на місці.

- `ruky.js`: згладжування точок, щипок і клацання
- `kartynka.js`: WebGL (стилі вікна, скло, памʼять останніх секунд)
- `zvuk.js`: звук струн
- `app.js`: ефекти, назва, запис відео

`mp/`: MediaPipe Tasks Vision (Apache 2.0). Шрифти: Fira Sans (OFL).

## Для Zoom і Telegram (Mac)

`?dzvinok` показує чистий кадр 16:9 без кнопок. OBS відкриває цю сторінку в собі й віддає як «OBS Virtual Camera».

1. `python3 dzvinok/nalashtuvaty.py` один раз: сцена й профіль «Ruky» в OBS.
2. `open -g -j -a OBS --args --enable-media-stream --minimize-to-tray --collection Ruky --profile Ruky` (`dzvinok/zapusk.applescript` робить це сам). Віртуальну камеру вмикає `dzvinok/kamera.lua`: прапорець `--startvirtualcam` спрацьовує, коли macOS ще не готова. Сторінка бере лише справжню камеру, інакше OBS знімав би сам себе.
3. У дзвінку вибрати камеру «OBS Virtual Camera».

## Маски

- `masky.js`: точки обличчя, намальовані герої (ЧУВАЧОК, РОБОТ, КРЕЙДА). `foto3d.js` + `sitka.js`: фото маски на 3D-сітці з 468 точок. `holova.js` + `holova/`: сіра 3D-голова ICT-FaceKit (MIT), повторює міміку; перезібрати: `python3 holova/zibraty.py <тека .obj> holova/holova.bin` (потрібен numpy).
- Тека `Маски/` лише на Mac: її віддає `dzvinok/server.py` (127.0.0.1:8127), у git фото не йдуть. Як додавати: `Маски/ЯК ДОДАТИ МАСКУ.txt`.
- У масці кадри діляться: пальці торкаються → руки щокадру, інакше обличчя щокадру, руки через один.
