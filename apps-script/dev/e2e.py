import os, base64
from playwright.sync_api import sync_playwright
OUT=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','dist','shots'); __import__('os').makedirs(OUT,exist_ok=True)
url='file://'+os.path.abspath('dist/test.html')
# tiny jpeg
from io import BytesIO
img=OUT+'/cccd.png'
import struct,zlib
def png(w,h):
    raw=b''.join(b'\x00'+bytes([200,120,40])*w for _ in range(h))
    def ch(t,d): return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
    return b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+ch(b'IDAT',zlib.compress(raw))+ch(b'IEND',b'')
open(img,'wb').write(png(300,200))
def ok(c,m):
    print(('PASS ' if c else 'FAIL ')+m)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1200,'height':900})
    errs=[]; pg.on('pageerror',lambda e:(errs.append(str(e)),print('PAGEERR',e.stack)))
    pg.goto(url); pg.evaluate("__mockReset()"); pg.reload()
    pg.add_init_script("window.print=()=>{window.__printed=(window.__printed||0)+1}")
    pg.reload(); pg.evaluate("window.print=()=>{window.__printed=(window.__printed||0)+1}")
    pg.wait_for_selector('#s-c')
    ok(pg.is_visible('.warnbox'),'setup warns about missing code')
    code=pg.evaluate("GAS.caiDatBanDau()")
    pg.fill('#s-c','000000'); pg.fill('#s-n','Chủ Test'); pg.fill('#s-u','chu'); pg.fill('#s-p','abc123'); pg.click('#s-b')
    pg.wait_for_selector('.toast.err'); ok('Mã kích hoạt' in pg.inner_text('#toast-root'),'wrong code rejected')
    pg.fill('#s-c',code); pg.click('#s-b'); pg.locator('main >> text=Chưa có cơ sở').first.wait_for()
    pg.click('button:has-text("Tạo cơ sở")'); pg.fill('#n-ten','Trọ Test'); pg.fill('#n-dc','1 Đường A'); pg.click('#n-b')
    pg.wait_for_selector('text=Tạo phòng hàng loạt'); pg.click('.empty >> text=Tạo phòng hàng loạt')
    pg.fill('#b-den','2'); pg.fill('#b-n','3'); pg.fill('#b-gia','2500000'); pg.click('#b-go')
    pg.wait_for_selector('.tile'); ok(pg.locator('.tile').count()==6,'bulk created 6 rooms')
    ok(pg.locator('.tile.trong').count()==6,'all empty')
    # contract from empty room
    pg.click('.tile >> text=101'); pg.click('.md-f >> text=Lập hợp đồng')
    ok(pg.input_value('#h-gia')=='2.500.000' and pg.input_value('#h-coc')=='2.500.000','price & deposit autofilled')
    pg.fill('.nk-ten','Nguyễn Khách Một'); pg.fill('.nk-sdt','0901000111'); pg.fill('.nk-cccd','038000111222')
    pg.fill('#h-dd','1000'); pg.fill('#h-nd','50')
    pg.click('#h-b'); pg.wait_for_selector('text=Đã lập hợp đồng')
    pg.click('.md-f >> text=In hợp đồng'); pg.wait_for_timeout(200)
    pa=pg.inner_text('#print-area'); ok('Hai triệu năm trăm nghìn đồng'.lower() in pa.lower() and 'Nguyễn Khách Một' in pa,'contract print w/ words')
    pg.evaluate("closeModal()")
    ok(pg.locator('.tile.thue').count()==1 and pg.locator('.tile .dot').count()==1,'room rented + red dot')
    # tenant: upload photo + paste link
    pg.evaluate("setView('khach')"); pg.click('text=Nguyễn Khách Một')
    with pg.expect_file_chooser() as fc: pg.click('#doc-truoc >> text=Chụp / tải ảnh')
    fc.value.set_files(img); pg.wait_for_selector('#doc-truoc.has')
    pg.click('#doc-sau >> text=Dán link'); pg.fill('#lki-sau','https://drive.google.com/file/d/abcDEFghiJKLmnoPQRstuVWXyz1234/view'); pg.click('#doc-sau >> text=Lưu')
    pg.wait_for_selector('#doc-sau.has'); pg.click('#doc-truoc >> text=Xem'); pg.wait_for_selector('.viewer img')
    ok(pg.get_attribute('.viewer img','src').startswith('data:image'),'photo served back from Drive mock')
    pg.click('.viewer >> text=Đóng'); pg.click('.md-f >> text=Lưu'); pg.wait_for_timeout(400)
    ok('CCCD 2 mặt' in pg.inner_text('#main'),'tenant has both sides')
    ok(len(pg.evaluate("Object.keys(__mockDB().folders)"))==3,'root/coso/tenant folders')
    # add second tenant waiting, bulk tam tru
    pg.click('text=Thêm khách'); pg.fill('#k-ten','Trần Khách Hai'); pg.select_option('#k-ph',label='Phòng 101'); pg.click('.md-f >> text=Lưu'); pg.wait_for_timeout(400)
    pg.click('text=Chọn tất cả'); pg.click('#bulk >> text=Đánh dấu đã ĐK tạm trú'); pg.click('#tt-b'); pg.wait_for_timeout(400)
    ok(pg.locator('text=Chưa ĐK tạm trú').count()<=1,'bulk tam tru marked: '+str(pg.evaluate("S.d.khach.map(k=>k.tamTru)")))
    ok(pg.evaluate("S.d.hopDong[0].soNguoi")==2,'contract now 2 people')
    # readings
    pg.evaluate("setView('thutien')"); pg.fill('.meter[data-p] [data-k=dm]','1100'); pg.fill('.meter[data-p] [data-k=nm]','55')
    tt=pg.inner_text('.meter[data-p] [data-tt]')
    # expected: 2500000+100*3500+5*20000+100000+20000*2 = 3,090,000
    ok('3.090.000' in tt,'live preview '+tt)
    pg.click('text=Lưu chỉ số & tính tiền'); pg.wait_for_selector('.list >> text=Chưa thu')
    pg.click('.list >> text=Thu tiền'); pg.fill('#t-st','1.000.000'); pg.click('#t-b'); pg.wait_for_selector('text=Đã thu tiền')
    pg.click('.md-f >> text=In phiếu thu'); pg.wait_for_timeout(200)
    ok('PHIẾU THU' in pg.inner_text('#print-area') and 'Một triệu đồng' in pg.inner_text('#print-area'),'receipt printed')
    pg.evaluate("closeModal()")
    ok('Còn nợ 2.090.000' in pg.inner_text('#main'),'partial payment')
    # editing reading again keeps payment
    pg.fill('.meter[data-p] [data-k=dm]','1110'); pg.click('text=Lưu chỉ số & tính tiền'); pg.wait_for_timeout(500)
    ok(pg.evaluate("S.d.hoaDon[0].daThu")==1000000 and pg.evaluate("S.d.hoaDon[0].tongTien")==3125000,'re-save keeps paid amount')
    # thu chi
    pg.evaluate("setView('thuchi')"); pg.click('text=Ghi thu chi'); pg.click('#tc-chips >> text=Sửa chữa'); pg.fill('#tc-st','300000'); pg.click('#tc-b'); pg.wait_for_timeout(400)
    pg.click('text=Ghi thu chi'); pg.click('#tc-l >> text=Khoản thu'); pg.click('#tc-chips >> text=Phí giữ xe'); pg.fill('#tc-st','500000'); pg.click('#tc-b'); pg.wait_for_timeout(400)
    ok('1.200.000' in pg.inner_text('#main'),'P&L month = 1,000,000+500,000-300,000')
    pg.evaluate("S.f.bcTab='ll';setView('baocao')"); pg.wait_for_selector('.chart'); 
    ok('1.200.000' in pg.inner_text('#bc'),'report shows profit')
    with pg.expect_download() as dl: pg.click('text=Xuất Excel')
    ok(dl.value.suggested_filename.startswith('BaoCao_Tro_Test'),'excel download '+dl.value.suggested_filename)
    # renew & thanh ly
    pg.evaluate("setView('hopdong')"); pg.click('.li >> text=Gia hạn'); pg.click('#g-b'); pg.wait_for_timeout(400)
    ok(len(pg.evaluate("S.d.hopDong[0].lichSu"))==1,'renewed')
    # staff user
    pg.evaluate("setView('caidat')"); pg.wait_for_timeout(500); pg.click('main >> button:has-text("Thêm") >> nth=-1')
    pg.fill('#u-ten','NV'); pg.fill('#u-dn','nv1'); pg.fill('#u-mk','123456'); pg.click('#u-b'); pg.wait_for_timeout(700); print('users', pg.evaluate("S.users&&S.users.map(u=>u.tenDangNhap+':'+u.coSoIds)"), pg.inner_text('#toast-root'))
    pg.evaluate("logout()"); pg.wait_for_selector('#l-u'); pg.fill('#l-u','nv1'); pg.fill('#l-p','123456'); pg.click('#l-b'); pg.wait_for_timeout(1500); pg.screenshot(path=OUT+'/dbg.png'); pg.wait_for_selector('.tile')
    tabs=pg.inner_text('#nav-side'); ok('Thu chi' not in tabs and 'Báo cáo' not in tabs,'staff tabs restricted')
    r=pg.evaluate("new Promise(r=>call('baoCao',S.csId,'2026').then(()=>r('ok'),e=>r(e.message)))")
    ok('quyền' in r,'server rejects staff report: '+r)
    r=pg.evaluate("new Promise(r=>call('xoaPhong',S.d.phong[1].id).then(()=>r('ok'),e=>r(e.message)))")
    ok('quyền' in r,'server rejects staff delete')
    pg.evaluate("localStorage.setItem('nt_token','bogus');location.reload()"); pg.wait_for_selector('#l-u'); ok('hết hạn' in pg.inner_text('.auth-card'),'bad token -> login')
    print('pageerrors',errs)
    b.close()
