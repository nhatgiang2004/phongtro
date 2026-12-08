import os, json
from playwright.sync_api import sync_playwright
url='file://'+os.path.abspath('dist/demo.html')
def ok(c,m): print(('PASS ' if c else 'FAIL ')+m)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=b.new_context(viewport={'width':390,'height':844}); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(url); pg.evaluate("__mockReset();localStorage.removeItem('nt_nho');localStorage.removeItem('nt_user')"); pg.reload(); pg.wait_for_selector('#l-u')
    ok(pg.is_checked('#l-nho'),'remember checked by default')
    pg.click('.pw-b'); ok(pg.get_attribute('#l-p','type')=='text','show password'); pg.click('.pw-b'); ok(pg.get_attribute('#l-p','type')=='password','hide password')
    # không ghi nhớ
    pg.uncheck('#l-nho'); pg.click('#l-b'); pg.wait_for_selector('.tile')
    st=pg.evaluate("[!!sessionStorage.getItem('nt_token'), !!localStorage.getItem('nt_token')]"); ok(st==[True,False],'unchecked -> sessionStorage only %s'%st)
    exp=pg.evaluate("(()=>{const t=sessionStorage.getItem('nt_token');const v=JSON.parse(PropertiesService.getScriptProperties().getProperty('ss_'+t));return (v.e-Date.now())/36e5})()")
    ok(11.9<exp<=12.01,'server session 12h (%.2f)'%exp)
    pg.reload(); pg.wait_for_selector('.tile'); ok(True,'reload in same tab stays logged in')
    pg2=ctx.new_page(); pg2.goto(url); pg2.wait_for_selector('#l-u'); ok(True,'new tab requires login'); ok(not pg2.is_checked('#l-nho'),'unchecked preference remembered')
    pg2.close()
    pg.evaluate("logout()"); pg.wait_for_selector('#l-u')
    # ghi nhớ
    pg.check('#l-nho'); pg.fill('#l-u','quanly'); pg.fill('#l-p','123456'); pg.click('#l-b'); pg.wait_for_selector('.tile')
    st=pg.evaluate("[!!sessionStorage.getItem('nt_token'), !!localStorage.getItem('nt_token')]"); ok(st==[False,True],'checked -> localStorage %s'%st)
    exp=pg.evaluate("(()=>{const t=localStorage.getItem('nt_token');const v=JSON.parse(PropertiesService.getScriptProperties().getProperty('ss_'+t));return (v.e-Date.now())/864e5})()")
    ok(29.9<exp<=30.01,'server session 30 days (%.2f)'%exp)
    pg3=ctx.new_page(); pg3.goto(url); pg3.wait_for_selector('.tile'); ok(True,'new tab auto-login')
    pg3.evaluate("logout()"); pg3.wait_for_selector('#l-u'); ok(pg3.input_value('#l-u')=='quanly','username remembered')
    ok(pg3.evaluate("localStorage.getItem('nt_token')") is None,'logout clears token')
    print('errors',errs); b.close()
