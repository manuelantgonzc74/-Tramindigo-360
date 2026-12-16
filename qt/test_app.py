import json, sys, time, tempfile
from pathlib import Path
from PySide6.QtTest import QTest
from PySide6.QtWidgets import QApplication
from PySide6.QtCore import Qt
import tramindigo as qt

app=QApplication([sys.argv[0]])
app.setQuitOnLastWindowClosed(False)
def wait(test,seconds=12):
    start=time.monotonic()
    while time.monotonic()-start<seconds:
        QTest.qWait(40)
        if test():return
    raise AssertionError(test)
def js(code):
    out=[]
    win.page.runJavaScript(code,out.append)
    wait(lambda:out)
    return out[0]
def click(selector):
    assert js('!!document.querySelector('+json.dumps(selector)+')'),selector
    js('document.querySelector('+json.dumps(selector)+').click()')
def launch():
    global win
    win=qt.Window(home)
    win.resize(1370,835)
    win.show()
    wait(lambda:win.ready)
    wait(lambda:js("!!document.querySelector('#resume35')"))
    click('#resume35')
    QTest.qWait(350)
def close():
    win.close()
    wait(lambda:not win.isVisible())
    win.deleteLater()
    QTest.qWait(200)
with tempfile.TemporaryDirectory() as folder:
    home=Path(folder)
    launch()
    assert js("document.querySelector('#text').innerText.trim()")==''
    click('[data-a=nativeQt]')
    wait(lambda:win.writer and win.writer.isVisible())
    win.writer.edit.insertPlainText('La carta llegó con la marea baja.')
    win.writer.command('Negrita')
    win.writer.edit.insertPlainText(' Ana la abrió.')
    QTest.qWait(150)
    if '--shots' in sys.argv:win.writer.grab().save('Editor-nativo-Qt.png')
    win.writer.command('Aplicar y volver')
    wait(lambda:not win.writer.isVisible())
    assert js("document.querySelector('#text').innerText.includes('Ana la abrió.')")
    assert js("!!document.querySelector('#text strong')")
    click('[data-a=ribbon37]')
    click('header [data-a=notes341]')
    click('#addNote341')
    js("let note=document.querySelector('#noteBody341');note.value='Una pista';note.dispatchEvent(new Event('input'))")
    QTest.qWait(550)
    assert js("document.querySelector('.refs').getBoundingClientRect().top>=document.querySelector('header').getBoundingClientRect().bottom")
    assert js("typeof window.qtApply==='function'")
    js("window.bridgeTest='pending';window.plumaAPI('', 'invalid', {}).catch(()=>window.bridgeTest='denied')")
    wait(lambda: js('window.bridgeTest')=='denied')
    js("window.musicTest=false;window.plumaAPI('', 'getAudio',{key:'rain'}).then(v=>window.musicTest=v.length>500)")
    wait(lambda:js('window.musicTest'))
    if '--shots' in sys.argv:win.grab().save('Tramindigo-Qt.png')
    for fmt in ('docx','epub','json','pdf'):
        print('Export',fmt)
        path=home/('prueba.'+fmt)
        qt.QFileDialog.getSaveFileName=lambda *args:(str(path),'')
        click('header [data-a=export]')
        click('dialog [data-a='+fmt+']')
        wait(lambda:path.exists() and path.stat().st_size>50,6)
        if fmt=='pdf':assert path.read_bytes().startswith(b'%PDF')
        if fmt in ('docx','epub'):
            import zipfile
            assert zipfile.is_zipfile(path)
        if js("document.querySelector('dialog').open"):click('dialog [data-a=close]')
    assert not js("!!window.open('https://example.invalid/')")
    close()
    db=json.loads((home/'Biblioteca'/'Biblioteca.json').read_text(encoding='utf8'))
    ch=db['books'][0]['lists'][0][0]
    assert ch['drafts'] and db['books'][0]['lists'][4][0]['body']=='Una pista'
    launch()
    assert js("document.querySelector('#text').innerText.includes('marea baja')")
    click('[data-a=mind]')
    click('#addIdea')
    assert js("!!document.querySelector('.idea37')")
    click('dialog [data-a=close]')
    close()
    print('Qt editor, draft, notes, map, save and reopen OK')
