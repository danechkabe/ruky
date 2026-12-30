-- Камеру вмикає скрипт kamera.lua (прапорець --startvirtualcam спрацьовує зарано).
-- Поки macOS не дозволила віртуальну камеру, OBS стартує без неї (інакше може зависнути)
set dozvil to do shell script "/usr/bin/systemextensionsctl list 2>/dev/null | /usr/bin/grep 'com.obsproject.obs-studio.mac-camera-extension' | /usr/bin/grep -q 'activated enabled' && echo tak || echo ni"
set spilne to "--enable-media-stream --collection Ruky --profile Ruky --disable-updater --disable-missing-files-check"
if dozvil is "tak" then
	do shell script "/usr/bin/open -g -j -a OBS --args --minimize-to-tray " & spilne
else
	do shell script "/usr/bin/open -a OBS --args " & spilne
	do shell script "/usr/bin/open 'x-apple.systempreferences:com.apple.LoginItems-Settings.extension'"
	display dialog "Увімкни OBS у «Розширення камери» (Елементи входу й розширення). Якщо Mac спитає про камеру для OBS, дозволь. Потім закрий OBS і відкрий «Руки для дзвінка» ще раз." buttons {"Добре"} default button 1 with title "Руки для дзвінка"
end if
