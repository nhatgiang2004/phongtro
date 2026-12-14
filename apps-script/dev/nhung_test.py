# Kiểm thử “Ghi nhớ đăng nhập” khi app nằm trong khung của trang khác (mô phỏng GitHub Pages)
import os, sys, subprocess, time
from playwright.sync_api import sync_playwright
PAR = sys.argv[1]
s1 = subprocess.Popen(['python3','-m','http.server','8001','-d',os.path.abspath('dist')],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
s2 = subprocess.Popen(['python3','-m','http.server','8002','-d',PAR],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(1)
def ok(c,m): print(('PASS ' if c else 'FAIL ')+m)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=b.new_context(viewport={'width':390,'height':844}); errs=[]
    a=ctx.new_page(); a.on('pageerror',lambda e:errs.append(str(e)))
    a.goto('http://localhost:8001/demo.html'); a.evaluate("__mockReset()"); a.reload(); a.wait_for_selector('#l-u')
    a.evaluate("PropertiesService.getScriptProperties().setProperty('BR_NHUNG','http://localhost:8002');__mockPersist()"); a.close()
    pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
    def app(): 
        f=pg.frame_locator('#app'); return f
    pg.goto('http://localhost:8002/hotel.html'); app().locator('#l-u').wait_for()
    fr=pg.frames[1]
    ok(fr.evaluate("cau.goc")=='http://localhost:8002','bridge connected to parent')
    fr.check('#l-nho'); fr.fill('#l-u','quanly'); fr.fill('#l-p','123456'); fr.click('#l-b'); fr.wait_for_selector('.tile')
    ok(pg.evaluate("!!localStorage.getItem('qlnt:nt_token')"),'token saved in parent localStorage')
    ok(pg.evaluate("localStorage.getItem('qlnt:nt_user')")=='quanly','username saved in parent')
    # Mô phỏng Safari: khung bị xóa bộ nhớ
    fr.evaluate("localStorage.removeItem('nt_token');localStorage.removeItem('nt_user');sessionStorage.clear()")
    pg.reload(); pg.frames[1].wait_for_selector('.tile',timeout=15000); ok(True,'auto-login after frame storage wiped')
    fr=pg.frames[1]; fr.evaluate("logout()"); fr.wait_for_selector('#l-u')
    ok(not pg.evaluate("localStorage.getItem('qlnt:nt_token')"),'logout clears parent token')
    ok(fr.input_value('#l-u')=='quanly','username prefilled from parent')
    # Không ghi nhớ
    fr.uncheck('#l-nho'); fr.fill('#l-u','admin'); fr.fill('#l-p','123456'); fr.click('#l-b'); fr.wait_for_selector('.tile')
    ok(pg.evaluate("[!!sessionStorage.getItem('qlnt:nt_token'),!!localStorage.getItem('qlnt:nt_token')]")==[True,False],'unchecked -> parent sessionStorage only')
    p2=ctx.new_page(); p2.goto('http://localhost:8002/hotel.html'); p2.frame_locator('#app').locator('#l-u').wait_for(); ok(True,'new tab asks login')
    # Khởi động: chỉ một màn hình chờ, một lần gọi máy chủ để mở app
    pg.reload(); pg.wait_for_selector('#splash:not(.hide)', timeout=3000)
    pg.frame_locator('#app').locator('#nav-bot, #l-u').first.wait_for(timeout=15000); pg.wait_for_timeout(300)
    fr=[f for f in pg.frames if f.url.startswith('http://localhost:8001')][0]
    print('  view:', fr.evaluate("S.user ? 'app' : 'login'"))
    ok('hide' in pg.get_attribute('#splash','class'),'tắt màn hình chờ khi app sẵn sàng')
    goi=fr.evaluate("window.__goi")
    ok(goi.count('khoiDong')==1 and 'taiDuLieuCoSo' not in goi,'mở app: 1 lần khoiDong, không gọi tải dữ liệu lần 2: %s' % goi)
    ok(fr.locator('#main .boot').count()==0,'không có vòng chờ thứ hai')
    # Biểu tượng app theo logo
    pg.wait_for_function("document.getElementById('ic-tab').href.startsWith('data:image/png')", timeout=8000)
    ok(pg.title()=='Hoa Sen Home' and pg.evaluate("document.getElementById('ic-apple').href.startsWith('data:image/png')"),'trang ngoài: tiêu đề + biểu tượng theo logo')
    ok(pg.evaluate("document.getElementById('ic-mf').href.startsWith('blob:')"),'manifest theo logo')
    p3=ctx.new_page(); p3.goto('http://localhost:8002/hotel.html'); ok(p3.title()=='Hoa Sen Home' and p3.evaluate("document.getElementById('sp-img').src.startsWith('data:image/png')"),'mở lại: hiện ngay logo & tên (đã lưu)'); p3.close()
    # Cài ứng dụng & tải lại do app yêu cầu
    fr=pg.frames[1]
    ok(fr.evaluate("!!cau.pwa && cau.pwa.standalone===false"),'app nhận trạng thái cài đặt từ trang ngoài')
    fr.evaluate("caiApp()"); pg.wait_for_selector('#cai.on'); ok('Chrome' in pg.inner_text('#cai-b') or 'Safari' in pg.inner_text('#cai-b'),'trang ngoài mở hướng dẫn cài')
    pg.click('#cai-dong'); ok(not pg.is_visible('#cai'),'đóng hướng dẫn cài')
    pg.evaluate("window.__mark=1"); fr.evaluate("taiLaiBanMoi()"); pg.wait_for_timeout(1500)
    ok(pg.evaluate("window.__mark")==None,'trang ngoài tải lại khi app báo phiên bản mới')
    # Trang lạ không được nhận token
    ev=ctx.new_page(); ev.goto('http://localhost:8001/demo.html'); ev.wait_for_selector('#l-u')
    ok(ev.evaluate("cau.goc")==None,'direct open: no bridge')
    print('errors',errs); b.close()
finally:
  s1.kill(); s2.kill()
