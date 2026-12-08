import os
from playwright.sync_api import sync_playwright
url='file://'+os.path.abspath('dist/demo.html')
def ok(c,m): print(('PASS ' if c else 'FAIL ')+m)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1280,'height':900}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
    pg.goto(url); pg.evaluate("__mockReset()"); pg.reload(); pg.wait_for_selector('#l-u',timeout=30000)
    pg.evaluate("window.print=()=>{}"); pg.click('#l-b'); pg.wait_for_selector('.tile')
    pg.evaluate("setView('hopdong')"); pg.wait_for_timeout(200)
    ok('Sửa nội dung' not in pg.inner_text('#main'),'no per-contract edit buttons')
    ok(pg.locator('text=Sửa mẫu hợp đồng').count()==1,'template button on contracts page')
    pg.click('text=Sửa mẫu hợp đồng'); pg.wait_for_selector('#ed-paper .ph')
    ok(pg.locator('.md-f >> text=Lưu & in').count()==0,'no save&print in template editor')
    pg.evaluate("""(()=>{const h=document.querySelector('#ed-paper h1');h.textContent='HỢP ĐỒNG CHO THUÊ PHÒNG Ở';const p=document.getElementById('ed-paper');const x=document.createElement('p');x.textContent='Liên hệ khẩn: ';p.appendChild(x);const r=document.createRange();r.selectNodeContents(x);r.collapse(false);const s=getSelection();s.removeAllRanges();s.addRange(r);})()""")
    pg.select_option('.ed-ins','sdtKhach'); pg.click('.md-f >> text=Lưu'); pg.wait_for_timeout(500)
    tpl=pg.evaluate("S.d.coSo.mauHopDong"); ok('{{sdtKhach}}' in tpl and 'class="ph"' not in tpl,'template saved with placeholders')
    ids=pg.evaluate("S.d.hopDong.filter(h=>h.trangThai==='hieuluc').slice(0,2).map(h=>h.id)")
    for i in ids:
        sdt=pg.evaluate(f"S.d.K[S.d.HD['{i}'].daiDienId].sdt"); pg.evaluate(f"inHopDong('{i}')"); pg.wait_for_timeout(200)
        pa=pg.inner_text('#print-area'); ok('HỢP ĐỒNG CHO THUÊ PHÒNG Ở' in pa and sdt in pa and '{{' not in pa,'contract %s printed from template'%i)
    # nội dung độc hại trong mẫu bị loại bỏ
    pg.evaluate("""(()=>{const c=S.d.coSo;c.mauHopDong='<p>A</p><img src=x onerror="window.__xss=1"><p onclick="window.__xss=2">B</p><script>window.__xss=3</script>';})()""")
    pg.evaluate(f"inHopDong('{ids[0]}')"); pg.wait_for_timeout(300); pg.evaluate("suaMauHD()"); pg.wait_for_timeout(300); pg.evaluate("closeModal()")
    ok(pg.evaluate("!window.__xss") and 'onerror' not in pg.inner_html('#print-area'),'malicious template neutralised')
    pg.evaluate("suaMauHD()"); pg.wait_for_selector('#ed-paper'); pg.click('.md-f >> text=Khôi phục mẫu mặc định'); pg.click('#cf-ok'); pg.click('.md-f >> text=Lưu'); pg.wait_for_timeout(400)
    ok(pg.evaluate("S.d.coSo.mauHopDong")=='','reset to default')
    pg.evaluate("logout()"); pg.wait_for_selector('#l-u'); pg.fill('#l-u','nhanvien'); pg.fill('#l-p','123456'); pg.click('#l-b'); pg.wait_for_selector('.tile')
    pg.evaluate("setView('hopdong')"); pg.wait_for_timeout(200)
    ok('Sửa mẫu hợp đồng' not in pg.inner_text('#main'),'staff has no template button')
    r=pg.evaluate("new Promise(r=>call('luuMauHopDong',S.csId,'<p>x</p>').then(()=>r('ok'),e=>r(e.message)))"); ok('quyền' in r,'server blocks staff')
    # phân tích doanh thu: số liệu khớp
    pg.evaluate("logout()"); pg.wait_for_selector('#l-u'); pg.fill('#l-u','admin'); pg.fill('#l-p','123456'); pg.click('#l-b'); pg.wait_for_selector('.tile')
    pg.evaluate("setView('baocao')"); pg.wait_for_selector('.donut')
    chk=pg.evaluate("""(()=>{const P=S.bc.r.phanTich,y=S.bc.r.nam;const hd=S.d.hoaDon.filter(h=>h.thang.startsWith(y));
      const ps=hd.reduce((s,h)=>s+h.tongTien,0);const kh=S.d.thuChi.filter(x=>x.loai==='thu'&&x.ngay.startsWith(y)).reduce((s,x)=>s+x.soTien,0);
      const thu=S.d.hoaDon.reduce((s,h)=>s+(h.lichSuThu||[]).filter(t=>t.ngay.startsWith(y)).reduce((q,t)=>q+t.soTien,0),0);
      const cc=Object.values(P.coCau).reduce((s,v)=>s+v,0);
      return [P.tong.phatSinh===ps+kh, cc===P.tong.phatSinh, P.tong.thucThu===thu+kh, P.tong.thucThu===S.bc.r.thang.reduce((s,t)=>s+t.thuPhong+t.thuKhac,0)];})()""")
    ok(all(chk),'analysis totals reconcile %s'%chk)
    print('errors',errs); b.close()
