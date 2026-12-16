# SPDX-License-Identifier: GPL-3.0-only
import json, os, sys
from pathlib import Path
from PySide6.QtCore import (QObject, QUrl, QFile, QIODevice, QProcess, QTimer,
    QStandardPaths, QLockFile, Qt, Signal, Slot)
from PySide6.QtGui import QDesktopServices, QFont, QIcon, QTextCharFormat
from PySide6.QtWidgets import (QApplication, QDialog, QFileDialog, QLabel, QMainWindow,
    QMessageBox, QPushButton, QHBoxLayout, QVBoxLayout, QTextEdit, QWidget)
from PySide6.QtWebChannel import QWebChannel
from PySide6.QtWebEngineCore import (QWebEnginePage, QWebEngineProfile,
    QWebEngineSettings, QWebEngineUrlRequestInterceptor)
from PySide6.QtWebEngineWidgets import QWebEngineView

BASE = Path(__file__).resolve().parent
RES = BASE if (BASE/'icono.png').exists() else BASE.parent
CORE = BASE/('biblioteca.exe' if os.name=='nt' else 'biblioteca')
MANUAL = RES/'Manual-Tramindigo-3.7.0.pdf'
ACTIONS = set('load save history version legacy repair proof32 aiStatus aiCancel aiModels aiChat updates getAudio addAudio dropAudio sound'.split())

class Offline(QWebEngineUrlRequestInterceptor):
    def interceptRequest(self, info):
        if info.requestUrl().scheme() not in ('data','blob','about'):
            info.block(True)

class Page(QWebEnginePage):
    def acceptNavigationRequest(self,url,kind,main):
        if not main:
            return url.scheme()=='about'
        if not self.property('opened') and url.scheme()=='data':
            self.setProperty('opened',True)
            return True
        return False

class Writer(QDialog):
    def __init__(self,win,p):
        super().__init__(win)
        self.win=win
        self.sending=False
        self.setWindowTitle('Tramíndigo  ·  Editor nativo Qt 6')
        self.resize(1080,740)
        layout=QVBoxLayout(self)
        layout.setContentsMargins(32,20,32,20)
        bar=QHBoxLayout()
        label=QLabel(p['book']+'   /   '+p['title'])
        label.setTextFormat(Qt.PlainText)
        label.setMaximumWidth(440)
        bar.addWidget(label,1)
        layout.addLayout(bar)
        self.edit=QTextEdit()
        self.edit.setAcceptRichText(False)
        self.edit.setFont(QFont(p['font'],15))
        self.edit.setPlaceholderText('Escribe aquí…')
        self.edit.setHtml(p['body'])
        self.edit.document().setDocumentMargin(52)
        self.edit.document().setModified(False)
        layout.addWidget(self.edit)
        self.status=QLabel()
        layout.addWidget(self.status)
        for name,shortcut in [('Negrita','Ctrl+B'),('Cursiva','Ctrl+I'),('Subrayado','Ctrl+U'),('Aplicar y volver','Ctrl+S')]:
            btn=QPushButton(name)
            btn.setShortcut(shortcut)
            btn.setAutoDefault(False)
            btn.clicked.connect(lambda checked=False,n=name:self.command(n))
            bar.addWidget(btn)
        self.setStyleSheet('QDialog{background:#eeedf6} QLabel{color:#433669;font-size:14px} QTextEdit{background:#fff;color:#292340;border:1px solid #d8d2ed;border-radius:9px} QPushButton{background:#6346b8;color:white;padding:9px;border-radius:6px}')
        self.edit.textChanged.connect(self.update_count)
        self.update_count()
        if p.get('dark'):
            self.setStyleSheet(self.styleSheet().replace('#eeedf6','#191929').replace('#433669','#dad6ff').replace('#fff;','#252539;').replace('#292340','#f2efff').replace('#d8d2ed','#413d5c'))
        self.edit.setFocus()

    def update_count(self):
        self.status.setText(f'{len(self.edit.toPlainText().split())} palabras    ·    Ctrl+S aplica los cambios y crea un borrador previo. El formato puede variar.')

    def command(self,name):
        if self.sending:return
        if name=='Aplicar y volver':
            if not self.edit.document().isModified():
                self.accept()
                return
            self.sending=True
            self.edit.setReadOnly(True)
            js='window.qtApply('+json.dumps(self.edit.toHtml())+')'
            self.win.page.runJavaScript(js,self.applied)
            return
        f=QTextCharFormat()
        if name=='Negrita':f.setFontWeight(400 if self.edit.fontWeight()>=600 else 700)
        if name=='Cursiva':f.setFontItalic(not self.edit.fontItalic())
        if name=='Subrayado':f.setFontUnderline(not self.edit.fontUnderline())
        self.edit.mergeCurrentCharFormat(f)
        self.edit.setFocus()

    def applied(self,ok):
        self.sending=False
        self.edit.setReadOnly(False)
        if ok:self.accept()
        else:QMessageBox.warning(self,'Cambios pendientes','El capítulo ha cambiado. Copia tu texto antes de cerrar.')

    def reject(self):
        if self.sending:return
        if self.edit.document().isModified() and QMessageBox.question(self,'Cambios pendientes',
            '¿Descartar los cambios de esta ventana?',QMessageBox.Yes|QMessageBox.No,QMessageBox.No)!=QMessageBox.Yes:return
        super().reject()

class Bridge(QObject):
    answer=Signal(str)
    def __init__(self,win):
        super().__init__(win)
        self.win=win

    @Slot(str)
    def send(self,raw):
        w=self.win
        ident=None
        try:
            msg=json.loads(raw)
            ident,action,p=msg['id'],msg['action'],msg['data']
            if type(ident)!=int or ident<=0 or not isinstance(p,dict) or not isinstance(action,str):raise ValueError()
            if action in ACTIONS:
                if w.core.state()!=QProcess.Running:raise RuntimeError()
                if w.core.write((json.dumps(msg,ensure_ascii=False)+'\n').encode())<0:raise RuntimeError()
                return
            if action in ('manual','folder'):
                file=MANUAL if action=='manual' else w.library
                if not file.exists() or not QDesktopServices.openUrl(QUrl.fromLocalFile(str(file))):raise RuntimeError()
            elif action=='fullscreen':
                if p.get('on'):w.showFullScreen()
                else:w.showMaximized()
            elif action=='ready':w.ready=True
            elif action=='nativeEdit':
                if w.writer and w.writer.isVisible():raise ValueError()
                if w.writer:w.writer.deleteLater()
                w.writer=Writer(w,p)
                w.writer.open()
            elif action=='exit':
                w.done=True
                QTimer.singleShot(0,w.close)
            else:raise ValueError()
            self.answer.emit(json.dumps(dict(id=ident,value=True)))
        except Exception:
            self.answer.emit(json.dumps(dict(id=ident,error='Operación no disponible')))

class Window(QMainWindow):
    def __init__(self,home):
        super().__init__()
        self.library=home/'Biblioteca'
        self.library.mkdir(exist_ok=True,parents=True)
        self.ready=self.done=self.disconnected=False
        self.writer=None
        self.setWindowTitle('Tramíndigo · Qt 6 · Pruebas   |   F6 · Editor nativo')
        self.setWindowIcon(QIcon(str(RES/'icono.png')))
        self.view=QWebEngineView()
        self.setCentralWidget(self.view)
        self.profile=QWebEngineProfile(self)
        self.filter=Offline(self)
        self.profile.setUrlRequestInterceptor(self.filter)
        self.profile.downloadRequested.connect(self.download)
        self.page=Page(self.profile,self.view)
        self.view.setPage(self.page)
        self.view.setAcceptDrops(False)
        self.view.setContextMenuPolicy(Qt.NoContextMenu)
        self.page.printRequestedByFrame.connect(self.print_frame)
        self.page.printRequested.connect(lambda:self.print_frame(self.page.mainFrame()))
        self.page.pdfPrintingFinished.connect(self.print_done)
        for attr in ['JavascriptCanOpenWindows','LocalContentCanAccessFileUrls','LocalContentCanAccessRemoteUrls','AllowRunningInsecureContent','AllowWindowActivationFromJavaScript','DnsPrefetchEnabled','JavascriptCanAccessClipboard']:
            self.page.settings().setAttribute(getattr(QWebEngineSettings.WebAttribute,attr),False)
        self.page.settings().setAttribute(QWebEngineSettings.WebAttribute.PlaybackRequiresUserGesture,False)
        self.channel=QWebChannel(self.page)
        self.bridge=Bridge(self)
        self.channel.registerObject('library',self.bridge)
        self.page.setWebChannel(self.channel)
        self.core=QProcess(self)
        self.core.readyReadStandardOutput.connect(self.read)
        self.core.finished.connect(self.failed)
        self.core.setWorkingDirectory(str(self.library.parent))
        self.core.start(str(CORE),[str(self.library)])
        if not self.core.waitForStarted(6000):raise OSError('No se pudo iniciar el núcleo de la biblioteca.')
        self.core.write(b'{"id":0,"action":"page","data":{}}\n')

    def read(self):
        while self.core.canReadLine():
            raw=bytes(self.core.readLine()).decode()
            msg=json.loads(raw)
            if msg['id']:
                self.bridge.answer.emit(raw)
                continue
            lib=QFile(':/qtwebchannel/qwebchannel.js')
            if not lib.open(QIODevice.ReadOnly):raise RuntimeError('Qt WebChannel')
            js=bytes(lib.readAll()).decode()+'\n;'+(BASE/'bridge.js').read_text(encoding='utf8')
            policy="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src blob: data:; frame-src 'self' about:; base-uri 'none'; form-action 'none'"
            header=f'<meta http-equiv="Content-Security-Policy" content="{policy}"><script>{js}</script>'
            self.page.setHtml(msg['value'].replace('<title>',header+'<title>',1))

    def failed(self):
        if not self.done:
            self.disconnected=True
            self.bridge.answer.emit('{"id":0,"error":"Núcleo detenido"}')
            QMessageBox.critical(self,'Biblioteca desconectada','El núcleo se detuvo. Exporta una copia JSON antes de cerrar.')

    def download(self,item):
        name=Path(item.suggestedFileName()).name
        suffix=Path(name).suffix.lower()
        if item.url().scheme()!='blob' or suffix not in ('.doc','.docx','.json','.epub','.txt','.html','.csv','.md'):
            item.cancel()
            return
        path,_=QFileDialog.getSaveFileName(self,'Guardar copia',name,'Documento (*'+suffix+')')
        if not path or Path(path).suffix.lower()!=suffix:
            item.cancel()
            return
        item.setDownloadDirectory(str(Path(path).parent))
        item.setDownloadFileName(Path(path).name)
        item.accept()

    def print_frame(self,frame):
        path,_=QFileDialog.getSaveFileName(self,'Exportar PDF','Manuscrito.pdf','PDF (*.pdf)')
        if path and frame.isValid():
            frame.printToPdf(path if path.lower().endswith('.pdf') else path+'.pdf')

    def print_done(self,path,ok):
        if not ok:QMessageBox.warning(self,'PDF','No se pudo guardar el PDF.')

    def closeEvent(self,e):
        if self.writer and self.writer.isVisible():
            e.ignore()
            self.writer.raise_()
        elif self.disconnected:
            if QMessageBox.question(self,'Cerrar','¿Salir aunque haya cambios sin guardar?',QMessageBox.Yes|QMessageBox.No,QMessageBox.No)==QMessageBox.Yes:e.accept()
            else:e.ignore()
        elif self.ready and not self.done:
            e.ignore()
            self.page.runJavaScript('window.closePluma()')
        else:
            self.done=True
            self.core.closeWriteChannel()
            if not self.core.waitForFinished(1800):self.core.kill()
            e.accept()

def main():
    app=QApplication([sys.argv[0]])
    app.setApplicationName('Tramindigo-Qt-Pruebas')
    home=Path(QStandardPaths.writableLocation(QStandardPaths.AppLocalDataLocation))
    home.mkdir(parents=True,exist_ok=True)
    lock=QLockFile(str(home/'editor.lock'))
    if not lock.tryLock(100):
        QMessageBox.information(None,'Tramíndigo Qt','La biblioteca de pruebas ya está abierta.')
        return 1
    win=Window(home)
    win.showMaximized()
    return app.exec()

if __name__=='__main__':
    sys.exit(main())
