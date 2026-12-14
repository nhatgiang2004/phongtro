import os
from playwright.sync_api import sync_playwright
OUT=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','dist','shots'); __import__('os').makedirs(OUT,exist_ok=True)
url='file://'+os.path.abspath('dist/demo.html')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1280,'height':800}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(url); pg.evaluate("__mockReset()"); pg.reload(); pg.wait_for_selector('#l-u'); pg.click('#l-b'); pg.wait_for_selector('.tile')
    pg.evaluate("setView('caidat')"); pg.wait_for_selector('#th-logo')
    pg.evaluate("GAS.luuThuongHieu(S.token,{ten:'Nhà Trọ An Phát',khauHieu:'Công ty CP An Phát',logo:'',mau:S.brand.mau});S.brand.ten='Nhà Trọ An Phát';S.brand.khauHieu='Công ty CP An Phát'")
    pg.fill('#th-logo','not a link'); pg.click('text=Xem trước'); pg.wait_for_timeout(300); print('bad link toast:', pg.inner_text('#toast-root'))
    pg.fill('#th-logo',''); pg.click('text=Xem trước'); pg.wait_for_timeout(200)
    pg.click('button[onclick^="luuTH"]'); pg.wait_for_timeout(500)
    print('side:', pg.inner_text('.side-brand').replace('\n',' | '), '| brand var:', pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--brand')"), '| title:', pg.title())
    print('placeholder logo:', pg.locator('.side .logo.ph').count())
    pg.evaluate("logout()"); pg.wait_for_selector('#l-u'); pg.reload(); pg.wait_for_selector('#l-u')
    print('login brand:', pg.inner_text('.auth-side h1'), pg.inner_text('.auth-side .kh'))
    pg.screenshot(path=f'{OUT}/brand-login.png')
    # nhân viên không được sửa thương hiệu
    pg.fill('#l-u','nhanvien'); pg.fill('#l-p','123456'); pg.click('#l-b'); pg.wait_for_selector('.tile')
    r=pg.evaluate("new Promise(r=>call('luuThuongHieu',{ten:'x'}).then(()=>r('ok'),e=>r(e.message)))"); print('staff save:', r)
    print('staff sees brand card:', pg.evaluate("setView('caidat'),!!document.getElementById('th-logo')"))
    print('errors', errs); b.close()
