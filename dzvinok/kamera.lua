-- Вмикає віртуальну камеру через 4 с після старту OBS (раніше macOS ще не готова) і повторює, поки не ввімкнеться
local o, sprob = obslua, 0
function script_description() return "Руки: сама вмикає віртуальну камеру" end
function sproba()
  if o.obs_frontend_virtualcam_active() then
    o.script_log(o.LOG_INFO, "RUKY camera on, sprob " .. sprob); o.timer_remove(sproba); return
  end
  sprob = sprob + 1
  if sprob > 8 then o.script_log(o.LOG_WARNING, "RUKY camera did not start"); o.timer_remove(sproba); return end
  o.obs_frontend_start_virtualcam()
end
function script_load(s) o.timer_add(sproba, 4000) end
