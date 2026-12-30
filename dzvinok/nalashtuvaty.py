"""Сцена OBS «Ruky» для дзвінків: python3 nalashtuvaty.py [адреса сторінки] [порт і пароль websocket лише для перевірки]
Чужі налаштування OBS не чіпає: пише лише профіль і набір сцен Ruky, а спільні файли створює, тільки якщо їх нема."""
import json,os,sys,uuid
D=os.path.expanduser('~/Library/Application Support/obs-studio'); URL=sys.argv[1] if len(sys.argv)>1 else 'https://danechkabe.github.io/ruky/?dzvinok'
def w(p,s,zavzhdy=True):
    p=os.path.join(D,p); os.makedirs(os.path.dirname(p),exist_ok=True)
    if zavzhdy or not os.path.exists(p): open(p,'w').write(s)
w('global.ini','[General]\nFirstRun=true\nMacOSPermissionsDialogLastShown=1\nEnableAutoUpdates=false\n\n[Locations]\nConfiguration='+os.path.dirname(D)+'\nSceneCollections='+os.path.dirname(D)+'\nProfiles='+os.path.dirname(D)+'\nPluginManagerSettings='+os.path.dirname(D)+'\n',False)
w('user.ini','[General]\nFirstRun=true\nMacOSPermissionsDialogLastShown=1\nConfirmOnExit=false\n\n[Basic]\nProfile=Ruky\nProfileDir=Ruky\nSceneCollection=Ruky\nSceneCollectionFile=Ruky\nConfigOnNewProfile=false\n\n[BasicWindow]\nSysTrayEnabled=true\nSysTrayWhenStarted=true\nSysTrayMinimizeToTray=true\n',False)
w('basic/profiles/Ruky/basic.ini','[General]\nName=Ruky\n\n[Video]\nBaseCX=1280\nBaseCY=720\nOutputCX=1280\nOutputCY=720\nFPSType=0\nFPSCommon=30\n\n[Audio]\nSampleRate=48000\n')
S,C=str(uuid.uuid4()),str(uuid.uuid4()); base=dict(enabled=True,flags=0,mixers=255,muted=False,volume=1.0,balance=.5,sync=0,monitoring_type=0,filters=[],hotkeys={},private_settings={})
w('basic/scenes/Ruky.json',json.dumps(dict(name='Ruky',current_scene='Руки',current_program_scene='Руки',scene_order=[dict(name='Руки')],sources=[
 dict(base,id='browser_source',versioned_id='browser_source',name='Камера з ефектами',uuid=S,settings=dict(url=URL,width=1280,height=720,fps=30,fps_custom=True,reroute_audio=False,shutdown=False,restart_when_active=False,css='')),
 dict(base,id='scene',versioned_id='scene',name='Руки',uuid=C,settings=dict(custom_size=False,id_counter=1,items=[dict(name='Камера з ефектами',source_uuid=S,visible=True,locked=True,id=1,rot=0.0,align=5,bounds_type=0,bounds_align=0,bounds=dict(x=0.0,y=0.0),pos=dict(x=0.0,y=0.0),scale=dict(x=1.0,y=1.0),crop_left=0,crop_top=0,crop_right=0,crop_bottom=0,scale_filter='disable',blend_method='default',blend_type='normal',group_item_backup=False,private_settings={})]))],groups=[],transitions=[],current_transition='Fade',transition_duration=300,modules={'scripts-tool':[dict(path=os.path.join(os.path.dirname(os.path.abspath(__file__)),'kamera.lua'),settings={})]}),ensure_ascii=False))
if len(sys.argv)>3: w('plugin_config/obs-websocket/config.json',json.dumps(dict(alerts_enabled=False,auth_required=True,first_load=False,server_enabled=True,server_password=sys.argv[3],server_port=int(sys.argv[2]))))
