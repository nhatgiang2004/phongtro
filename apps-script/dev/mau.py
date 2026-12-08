import os
from playwright.sync_api import sync_playwright
OUT=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','dist','shots'); __import__('os').makedirs(OUT,exist_ok=True)
url='file://'+os.path.abspath('dist/test.html')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1280,'height':900}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(url); pg.evaluate("__mockReset()"); pg.reload(); pg.wait_for_selector('#s-c')
    # real-ish scenario: existing admin + real data, then sample
    code=pg.evaluate("GAS.caiDatBanDau()")
    t=pg.evaluate(f"GAS.setupAdmin({{maKichHoat:'{code}',hoTen:'Chủ',tenDangNhap:'chu',matKhau:'abc123'}}).token")
    pg.evaluate(f"GAS.luuCoSo('{t}',{{ten:'Trọ thật'}})")
    print(pg.evaluate("GAS.taoDuLieuMau()"))
    print(pg.evaluate("GAS.taoDuLieuMau()"))
    print(pg.evaluate("GAS.kiemTraHeThong()"))
    __=pg.evaluate("__mockPersist()")
    pg.reload(); pg.fill('#l-u','chu'); pg.fill('#l-p','abc123'); pg.click('#l-b'); pg.wait_for_selector('#cs-sel')
    pg.select_option('#cs-sel', index=1); pg.wait_for_selector('.tile')
    print('sodo', pg.evaluate("[document.querySelectorAll('.tile.thue').length,document.querySelectorAll('.tile.quahan').length,document.querySelectorAll('.tile.trong').length,document.querySelectorAll('.tile .dot').length]"))
    for v in ['sodo','thutien','khach','hopdong','thuchi','baocao']:
        pg.evaluate(f"setView('{v}')"); pg.wait_for_timeout(700); pg.screenshot(path=f'{OUT}/mau-{v}.png', full_page=True)
    print('badges', pg.inner_text('#nav-side').replace('\n',' '))
    print('sodo', pg.evaluate("[document.querySelectorAll('.tile.thue').length,document.querySelectorAll('.tile.quahan').length,document.querySelectorAll('.tile.trong').length,document.querySelectorAll('.tile .dot').length]"))
    pg.select_option('#cs-sel', index=2); pg.wait_for_timeout(800); pg.evaluate("setView('thutien')"); pg.wait_for_timeout(500)
    pg.screenshot(path=f'{OUT}/mau-cs2-thutien.png', full_page=True)
    print(pg.evaluate("GAS.xoaDuLieuMau()"))
    print(pg.evaluate("Object.keys(SCHEMA_COUNT={}),['CoSo','Phong','KhachThue','HopDong','HoaDon','ThuChi','NguoiDung'].map(n=>n+':'+(__mockDB().sheets[n].rows.filter(r=>r&&r[0]).length-1))"))
    # loading-fail scenario: break server
    pg.evaluate("GAS.getSetupState=()=>{throw new Error('Lỗi thử')};store.set('nt_token',null)"); pg.evaluate("document.getElementById('app').innerHTML='';window.__booted=false;boot()")
    pg.wait_for_timeout(600); print('fail screen:', pg.inner_text('#app')[:120].replace('\n',' | '))
    print('errors',errs); b.close()
