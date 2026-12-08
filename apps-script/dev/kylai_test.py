import os
from playwright.sync_api import sync_playwright
OUT=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','dist','shots'); __import__('os').makedirs(OUT,exist_ok=True)
url='file://'+os.path.abspath('dist/demo.html')
def ok(c,m): print(('PASS ' if c else 'FAIL ')+m)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1366,'height':900}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
    pg.goto(url); pg.evaluate("__mockReset()"); pg.reload(); pg.wait_for_selector('#l-u',timeout=30000)
    pg.click('#l-b'); pg.wait_for_selector('.tile')
    pg.evaluate("loadCs(S.coSo[1].id)"); pg.wait_for_timeout(600); pg.evaluate("setView('thanhly')"); pg.wait_for_timeout(200)
    tl=pg.evaluate("S.d.thanhLy.find(t=>t.trangThaiHoan==='chua')"); hcu=pg.evaluate(f"S.d.HD['{tl['hopDongId']}']")
    pg.click('.li button:has-text("Ký lại HĐ")'); pg.wait_for_selector('.kl-ban')
    pg.wait_for_timeout(400); pg.screenshot(path=OUT+'/kl-form.png')
    ok(pg.input_value('#h-ph')==hcu['phongId'],'old room preselected')
    ok(pg.input_value('#h-dd')==str(tl['dienCuoi']),'meter start = handover reading %s'%pg.input_value('#h-dd'))
    ok(pg.evaluate(f"$$('.h-k:checked').map(x=>x.value).join()")==hcu['khachIds'],'old tenants checked')
    ok(pg.evaluate("($('input[name=h-dd]:checked')||{}).value")==hcu['daiDienId'],'old representative preselected')
    ok(pg.is_checked('#h-cc') and 'nộp thêm' in pg.inner_text('#h-cc-n'),'deposit transfer offered: '+pg.inner_text('#h-cc-n'))
    # cọc mới nhỏ hơn cọc cũ -> lỗi
    pg.fill('#h-coc','1.000.000'); pg.evaluate("ghiChuCoc()"); ok('nhỏ hơn' in pg.inner_text('#h-cc-n'),'warns when new deposit too small')
    pg.click('#h-b'); pg.wait_for_timeout(500); ok('lớn hơn tiền cọc mới' in pg.inner_text('#toast-root'),'server rejects too-small deposit')
    pg.fill('#h-coc','1.800.000'); pg.click('.kl-ban a') if pg.locator('.kl-ban a').count() else None
    pg.locator('a >> text=Dùng giá cũ').click(); ok(pg.input_value('#h-gia')=='1.800.000','use old price link')
    pg.click('#h-b'); pg.wait_for_selector('text=Đã ký lại hợp đồng',timeout=10000)
    ok('chuyển sang hợp đồng mới' in pg.inner_text('.md-b') ,'success shows deposit transfer')
    new=pg.evaluate(f"S.d.hopDong.find(h=>h.hdCu==='{hcu['id']}')")
    ok(new and new['cocChuyen']==tl['hoanTra'] and new['trangThai']=='hieuluc','new contract linked, cocChuyen=%s'%(new and new['cocChuyen']))
    t2=pg.evaluate(f"S.d.TL['{tl['id']}']"); ok(t2['trangThaiHoan']=='da' and new['maHD'] in t2['hinhThucHoan'],'old refund closed: '+t2['hinhThucHoan'])
    ok(pg.evaluate(f"rs(S.d.P['{hcu['phongId']}']).st")!='trong','room occupied again')
    pg.evaluate("closeModal();setView('thanhly')"); pg.wait_for_timeout(200)
    main=pg.inner_text('#main'); ok('Đã ký lại '+new['maHD'] in main,'records list shows re-signed pill')
    ok(pg.locator('.li:has-text("%s") button:has-text("Ký lại HĐ")'%hcu['maHD']).count()==0,'re-sign button hidden after re-sign')
    pg.evaluate(f"mHoSoTL('{tl['id']}')"); pg.wait_for_timeout(200); ok('Khách đã quay lại thuê' in pg.inner_text('.md-b'),'detail shows returning box'); pg.evaluate("closeModal()")
    pg.evaluate("setView('hopdong')"); pg.wait_for_timeout(200); ok('Khách quay lại' in pg.inner_text('#main'),'contract list pill')
    pg.evaluate(f"inHopDong('{new['id']}')"); pg.wait_for_timeout(200); ok('HỢP ĐỒNG THUÊ PHÒNG TRỌ' in pg.inner_text('#print-area'),'new contract prints')
    # cơ sở 1: hồ sơ đã hoàn -> ký lại không có chuyển cọc
    pg.evaluate("loadCs(S.coSo[0].id)"); pg.wait_for_timeout(600); pg.evaluate("setView('thanhly')"); pg.wait_for_timeout(200)
    pg.click('.li button:has-text("Ký lại HĐ")'); pg.wait_for_selector('.kl-ban'); ok(pg.locator('#h-cc').count()==0,'no transfer when already refunded')
    pg.click('#h-b'); pg.wait_for_selector('text=Đã ký lại hợp đồng'); ok(True,'re-sign without transfer'); pg.evaluate("closeModal()")
    # nhân viên: không được chuyển cọc
    pg.evaluate("logout()"); pg.wait_for_selector('#l-u'); pg.fill('#l-u','quanly'); pg.fill('#l-p','123456'); pg.click('#l-b'); pg.wait_for_selector('.tile')
    pg.evaluate("logout()"); pg.wait_for_selector('#l-u'); pg.fill('#l-u','nhanvien'); pg.fill('#l-p','123456'); pg.click('#l-b'); pg.wait_for_selector('.tile')
    r=pg.evaluate("""new Promise(r=>{const h=S.d.hopDong.find(h=>h.trangThai==='thanhly');const p=sortedRooms().find(p=>!hdCuaPhong(p.id));
      call('taoHopDong',{phongId:p.id,khachIds:[S.d.khach.find(k=>k.trangThai!=='dango').id],ngayBatDau:S.homNay,ngayKetThuc:addMonths(S.homNay,6),hdCu:h.id,chuyenCoc:true}).then(()=>r('ok'),e=>r(e.message))})""")
    ok('quyền' in r or 'không còn tiền cọc' in r,'staff cannot transfer deposit: '+r)
    print('errors',errs); b.close()
