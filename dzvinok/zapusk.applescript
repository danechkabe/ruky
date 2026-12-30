-- Камеру вмикає скрипт kamera.lua (прапорець --startvirtualcam спрацьовує зарано).
-- Поки macOS не дозволила віртуальну камеру, OBS стартує без неї (інакше може зависнути)
set ruky to POSIX path of (path to home folder) & "03_Проєкти/ruky"
-- місцевий сервер: сторінка й папка «Маски» лише на цьому Mac; гасне сам після закриття OBS
do shell script "/usr/bin/curl -s -m 2 -o /dev/null http://127.0.0.1:8127/masky.json || { /usr/bin/nohup /usr/bin/python3 " & quoted form of (ruky & "/dzvinok/server.py") & " >/dev/null 2>&1 & /bin/sleep 1; }"
set dozvil to do shell script "/usr/bin/systemextensionsctl list 2>/dev/null | /usr/bin/grep 'com.obsproject.obs-studio.mac-camera-extension' | /usr/bin/grep -q 'activated enabled' && echo tak || echo ni"
set spilne to "--enable-media-stream --collection Ruky --profile Ruky --disable-updater --disable-missing-files-check"
if dozvil is "tak" then
	do shell script "/usr/bin/open -g -j -a OBS --args --minimize-to-tray " & spilne
	do shell script "/usr/bin/open http://127.0.0.1:8127/pult.html"
else
	do shell script "/usr/bin/open -a OBS --args " & spilne
	do shell script "/usr/bin/open 'x-apple.systempreferences:com.apple.LoginItems-Settings.extension'"
	display dialog "Автозапуск і розширення → рядок OBS → ⓘ → увімкни. Якщо Mac спитає про камеру для OBS, дозволь. Потім закрий OBS і відкрий «Руки для дзвінка» ще раз." buttons {"Добре"} default button 1 with title "Руки для дзвінка"
end if
