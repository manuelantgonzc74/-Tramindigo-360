# SPDX-License-Identifier: GPL-3.0-only
import sys, re, random, traceback
from pathlib import Path
from PySide6.QtCore import Qt, QTimer, QUrl, QStandardPaths, QLockFile, QElapsedTimer
from PySide6.QtGui import (
    QAction,
    QKeySequence,
    QIcon,
    QFontDatabase,
    QTextCursor,
    QTextDocument,
    QFont,
)
from PySide6.QtWidgets import (
    QMainWindow,
    QApplication,
    QSplitter,
    QWidget,
    QVBoxLayout,
    QHBoxLayout,
    QLabel,
    QLineEdit,
    QToolBar,
    QComboBox,
    QFontComboBox,
    QSpinBox,
    QListWidget,
    QListWidgetItem,
    QMessageBox,
    QInputDialog,
    QFileDialog,
    QProgressBar,
    QPlainTextEdit,
    QScrollArea,
    QSlider,
)
from PySide6.QtMultimedia import QMediaPlayer, QAudioOutput, QSoundEffect
from library4 import Library, STATES, VERSION
from tools4 import (
    Editor,
    button,
    dialog,
    accept,
    normalize,
    count,
    plain,
    cards,
    export_book,
)
from voice import Voice
from appearance import Cover, icon, Ruler, Background, PATTERNS

ROOT = Path(__file__).resolve().parent
RES = ROOT if (ROOT / "icono.png").exists() else ROOT.parent
COLORS = {
    "Índigo": "#6646c4",
    "Océano": "#126395",
    "Bosque": "#117355",
    "Granada": "#9e365b",
}


def label(text, kind=""):
    l = QLabel()
    l.setTextFormat(Qt.PlainText)
    l.setText(text)
    l.setObjectName(kind)
    return l


def panel(parent=None, horizontal=False, margin=8, kind=QWidget):
    w = kind(parent)
    layout = QHBoxLayout(w) if horizontal else QVBoxLayout(w)
    layout.setContentsMargins(margin, margin, margin, margin)
    return w, layout


def choose(parent, title, names):
    if not names:
        QMessageBox.information(parent, title, "Todavía no hay elementos.")
        return -1
    value, ok = QInputDialog.getItem(parent, title, "Selecciona", names, 0, False)
    return names.index(value) if ok else -1


class Main(QMainWindow):
    def __init__(self, home):
        super().__init__()
        self.lib = Library(home)
        self.cid = None
        self.dirty = self.loading = self.focus = False
        self.seen = set()
        self.cache = {}
        self.setWindowTitle("Tramíndigo 4  ·  Qt nativa  ·  Alfa 1")
        self.setWindowIcon(QIcon(str(RES / "icono.png")))
        self.resize(1390, 850)
        self.setMinimumSize(860, 550)
        self.delay = QTimer(self)
        self.delay.setSingleShot(True)
        self.delay.timeout.connect(self.save)
        self.timer = QTimer(self)
        self.timer.timeout.connect(self.tick)
        self.elapsed = QElapsedTimer()
        self.keys = self.lib.setting("keys", "Silencio")
        self.volume = int(self.lib.setting("volume", "30"))
        self.effects = []
        self.player = QMediaPlayer(self)
        self.audio = QAudioOutput(self)
        self.audio.setVolume(0.25)
        self.player.setAudioOutput(self.audio)
        self.player.setLoops(QMediaPlayer.Infinite)
        self.menu_actions = {}
        self.make_ui()
        self.theme()
        self.books(int(self.lib.setting("book", "0")))

    def menus(self):
        menus = {
            "Archivo": [
                ("Nueva novela", "Ctrl+N", self.create),
                ("Renombrar novela", "", self.rename),
                ("Guardar", "Ctrl+S", self.save),
                ("Copia del proyecto con audios", "Ctrl+Shift+S", self.backup),
                ("Importar copia o JSON 3.x", "", self.restore),
                ("Exportar manuscrito", "Ctrl+E", self.export),
                ("Salir", "Ctrl+Q", self.close),
            ],
            "Novela": [
                ("Nuevo capítulo", "Ctrl+Shift+N", self.add),
                ("Mover arriba", "Alt+Up", lambda: self.move_chapter(-1)),
                ("Mover abajo", "Alt+Down", lambda: self.move_chapter(1)),
                ("Enviar a papelera", "", self.trash),
                ("Recuperar capítulo", "", self.recover),
                ("Pizarra de capítulos", "Ctrl+1", self.board),
                ("Fichas e imágenes", "Ctrl+2", lambda: cards(self)),
                ("Notas de voz", "Ctrl+Shift+V", self.voice),
            ],
            "Edición": [
                ("Deshacer", "", self.editor.undo),
                ("Rehacer", "", self.editor.redo),
                ("Seleccionar todo", "", self.editor.selectAll),
                ("Buscar y reemplazar", "Ctrl+H", self.find),
                ("Buscar en la novela", "Ctrl+Shift+F", self.search),
                ("Revisar vocabulario", "F7", self.review),
                ("Guardar borrador", "", self.snapshot),
                ("Comparar borradores", "", self.history),
            ],
            "Vista": [
                ("Mostrar u ocultar regla", "", self.show_ruler),
                ("Panel de notas", "F4", self.notes),
                ("Capítulo de referencia", "F6", self.reference),
                ("Concentración", "F8", self.concentration),
                ("Tema claro u oscuro", "Ctrl+Shift+D", self.toggle),
                ("Patrón de la barra lateral", "", lambda: self.pattern("sidebar")),
                ("Fondo del escritorio", "", lambda: self.pattern("desk")),
                ("Paleta de color", "", self.choose_palette),
                ("Aumentar texto", "Ctrl++", lambda: self.editor.zoomIn()),
                ("Reducir texto", "Ctrl+-", lambda: self.editor.zoomOut()),
            ],
            "Escritura": [
                ("Objetivo de la novela", "", self.goal),
                ("Sesión de escritura", "Ctrl+T", self.session),
                ("Sonidos y ambientes", "", self.sounds),
            ],
            "Ayuda": [
                ("Guía de esta edición", "F1", self.guide),
                ("Acerca de Tramíndigo", "", self.about),
            ],
        }
        for title, items in menus.items():
            menu = self.menuBar().addMenu(title)
            for name, key, fn in items:
                a = QAction(name, self)
                a.triggered.connect(lambda checked=False, f=fn: f())
                if key:
                    a.setShortcut(QKeySequence(key))
                menu.addAction(a)
                self.menu_actions[name] = a
        esc = QAction(self)
        esc.setShortcut("Esc")
        esc.triggered.connect(lambda: self.focus and self.concentration())
        self.addAction(esc)

    def make_ui(self):
        central, root = panel(horizontal=True, margin=0)
        root.setSpacing(0)
        self.setCentralWidget(central)
        self.sidebar, left = panel(margin=15, kind=Background)
        self.sidebar.setObjectName("sidebar")
        self.sidebar.setFixedWidth(258)
        root.addWidget(self.sidebar)
        brand, row = panel(horizontal=True, margin=0)
        logo = label("")
        logo.setPixmap(self.windowIcon().pixmap(43, 43))
        row.addWidget(logo)
        row.addWidget(label("Tramíndigo", "brand"), 1)
        left.addWidget(brand)
        self.cover = Cover(self)
        left.addWidget(self.cover)
        self.bookList = QComboBox()
        self.bookList.currentIndexChanged.connect(self.bookChanged)
        self.bookList.setVisible(False)
        libbtn = button("Mis novelas", self.library)
        libbtn.setIcon(icon("BookOpen"))
        left.addWidget(libbtn)
        for n, f in [
            ("Pizarra de capítulos", self.board),
            ("Fichas e imágenes", lambda: cards(self)),
            ("Notas de voz", self.voice),
        ]:
            btn = button(n, f)
            btn.setIcon(
                icon(
                    {
                        "Pizarra de capítulos": "PanelsTopLeft",
                        "Fichas e imágenes": "NotebookPen",
                        "Notas de voz": "Mic",
                    }[n]
                )
            )
            left.addWidget(btn)
        left.addSpacing(14)
        bar, row = panel(horizontal=True, margin=0)
        row.addWidget(label("CAPÍTULOS", "small"), 1)
        for s, fn in [
            ("↑", lambda: self.move_chapter(-1)),
            ("↓", lambda: self.move_chapter(1)),
            ("＋", self.add),
        ]:
            btn = button(s, fn)
            btn.setFixedWidth(33)
            row.addWidget(btn)
        left.addWidget(bar)
        self.chapters = QListWidget()
        self.chapters.currentRowChanged.connect(self.switch)
        left.addWidget(self.chapters, 1)
        self.target = button("", self.goal)
        self.target.setIcon(icon("Target"))
        left.addWidget(self.target)
        self.progress = QProgressBar()
        self.progress.setTextVisible(False)
        self.progress.setFixedHeight(6)
        left.addWidget(self.progress)
        workspace, main = panel(margin=0)
        main.setSpacing(0)
        root.addWidget(workspace, 1)
        self.head, row = panel(horizontal=True, margin=12)
        self.head.setObjectName("head")
        self.breadcrumb = label("Manuscrito", "strong")
        toggle = button("", lambda: self.sidebar.setVisible(self.sidebar.isHidden()))
        toggle.setIcon(icon("PanelLeft", "#8882a1"))
        toggle.setToolTip("Mostrar u ocultar barra lateral")
        row.addWidget(toggle)
        row.addWidget(self.breadcrumb, 1)
        self.clock = button("Sesión", self.session)
        self.saved = button("Guardado", self.save)
        for w in [
            self.clock,
            button("Notas", self.notes),
            self.saved,
            button("Exportar", self.export),
        ]:
            glyph = {
                "Sesión": "Timer",
                "Notas": "StickyNote",
                "Exportar": "Download",
            }.get(w.text())
            if glyph:
                w.setIcon(icon(glyph, "#ffffff" if glyph == "Download" else "#938eaa"))
            if glyph == "Download":
                w.setObjectName("accent")
            row.addWidget(w)
        self.saved.setObjectName("accent")
        main.addWidget(self.head)
        self.tools = QToolBar()
        self.tools.setMovable(False)
        from PySide6.QtCore import QSize

        self.tools.setIconSize(QSize(18, 18))
        main.addWidget(self.tools)
        family = QFontComboBox()
        family.setMaximumWidth(151)
        family.setCurrentFont(QFont("Lora"))
        family.currentFontChanged.connect(
            lambda f: self.editor.setFontFamily(f.family())
        )
        self.tools.addWidget(family)
        size = QSpinBox()
        size.setRange(8, 72)
        size.setValue(14)
        size.valueChanged.connect(lambda n: self.editor.setFontPointSize(n))
        self.tools.addWidget(size)
        for name, kind in [("N", "B"), ("C", "I"), ("S", "U")]:
            a = self.tools.addAction(
                icon({"B": "Bold", "I": "Italic", "U": "Underline"}[kind], "#89849f"),
                name,
            )
            a.setShortcut("Ctrl+" + kind)
            a.triggered.connect(lambda checked=False, k=kind: self.editor.mark(k))
        self.tools.addSeparator()
        for name, value in [
            ("Izq.", Qt.AlignLeft),
            ("Centrar", Qt.AlignCenter),
            ("Der.", Qt.AlignRight),
            ("Justificar", Qt.AlignJustify),
        ]:
            self.tools.addAction(
                icon(
                    {
                        "Izq.": "AlignLeft",
                        "Centrar": "AlignCenter",
                        "Der.": "AlignRight",
                        "Justificar": "AlignJustify",
                    }[name],
                    "#89849f",
                ),
                name,
            ).triggered.connect(
                lambda checked=False, v=value: self.editor.setAlignment(v)
            )
        self.tools.addSeparator()
        for n, fn in [
            ("Sangría", self.indent),
            ("Voz", self.voice),
            ("En paralelo", self.reference),
            ("Enfoque", self.concentration),
        ]:
            self.tools.addAction(
                icon(
                    {
                        "Sangría": "Ruler",
                        "Voz": "Mic",
                        "En paralelo": "PanelRight",
                        "Enfoque": "Maximize",
                    }[n],
                    "#89849f",
                ),
                n,
            ).triggered.connect(lambda checked=False, f=fn: f())
        self.split = QSplitter()
        main.addWidget(self.split, 1)
        self.desk, desk = panel(horizontal=True, margin=20, kind=Background)
        self.desk.setObjectName("desk")
        self.split.addWidget(self.desk)
        sheet, page = panel(margin=0)
        sheet.setObjectName("sheet")
        sheet.setMaximumWidth(860)
        desk.addWidget(sheet)
        page.setSpacing(0)
        self.number = label("", "number")
        page.addWidget(self.number)
        self.title = QLineEdit()
        self.title.setObjectName("chapterTitle")
        self.title.setMaxLength(220)
        self.title.textEdited.connect(self.modified)
        page.addWidget(self.title)
        self.editor = Editor()
        self.editor.setObjectName("paper")
        sheet.setSizePolicy(self.editor.sizePolicy())
        self.editor.textChanged.connect(self.modified)
        self.editor.installEventFilter(self)
        page.addWidget(self.editor, 1)
        self.ruler = Ruler(self.editor)
        page.insertWidget(0, self.ruler)
        self.ruler.setVisible(self.lib.setting("ruler", "1") == "1")
        self.other = Editor()
        self.other.setReadOnly(True)
        self.split.addWidget(self.other)
        self.other.hide()
        self.info, form = panel(margin=14)
        self.info.setMinimumWidth(215)
        self.info.setMaximumWidth(340)
        self.info.setObjectName("head")
        self.split.addWidget(self.info)
        self.info.hide()
        form.addWidget(label("Ficha del capítulo", "strong"))
        self.stage = QComboBox()
        self.stage.addItems(STATES)
        self.stage.currentIndexChanged.connect(self.modified)
        self.pov = QLineEdit()
        self.folder = QLineEdit()
        self.quota = QSpinBox()
        self.quota.setRange(0, 10000000)
        self.quota.setSpecialValueText("Sin objetivo")
        for item in [self.pov, self.folder]:
            item.textEdited.connect(self.modified)
        self.quota.valueChanged.connect(self.modified)
        self.summary = QPlainTextEdit()
        self.summary.textChanged.connect(self.modified)
        for name, item in [
            ("Estado", self.stage),
            ("Narrador", self.pov),
            ("Carpeta", self.folder),
            ("Meta de palabras", self.quota),
            ("Sinopsis y notas", self.summary),
        ]:
            form.addWidget(label(name))
            form.addWidget(item)
        form.addWidget(button("Notas de voz", self.voice))
        self.split.setStretchFactor(0, 1)
        self.foot, bottom = panel(horizontal=True, margin=6)
        self.stats = label("")
        bottom.addWidget(self.stats, 1)
        bottom.addWidget(button("Revisar", self.review))
        bottom.addWidget(button("F8 · Concentración", self.concentration))
        main.addWidget(self.foot)
        self.menus()

    def pattern(self, area):
        i = choose(self, "Elegir fondo", list(PATTERNS))
        if i >= 0:
            self.lib.put("pattern_" + area, PATTERNS[i])
            self.theme()

    def theme(self):
        dark = self.lib.setting("dark", "1") == "1"
        accent = COLORS.get(self.lib.setting("color"), COLORS["Índigo"])
        paper, ink, base, line, tint = (
            ("#252538", "#efeef7", "#151524", "#44425a", "#cabaff")
            if dark
            else ("#ffffff", "#2c2941", "#edecf4", "#dfddec", accent)
        )
        self.sidebar.configure(
            self.lib.setting("pattern_sidebar", PATTERNS[0]), "#201f38", True
        )
        self.desk.configure(self.lib.setting("pattern_desk", PATTERNS[1]), base, dark)
        self.setStyleSheet(f"""
        QWidget{{background:{base};color:{ink};font-family:'DM Sans','Segoe UI',sans-serif;font-size:14px}}
        QMenuBar,QMenu,QToolBar,QToolButton,QWidget#head,QWidget#head QLabel,QWidget#sheet,QTextEdit,QPlainTextEdit,QLineEdit,QListWidget,QTableWidget,QComboBox,QSpinBox{{background:{paper};color:{ink}}}
        QPushButton,QComboBox,QSpinBox,QLineEdit,QToolButton{{padding:7px 10px;border:1px solid {line};border-radius:6px}}
        QToolBar{{padding:6px;spacing:4px;border:1px solid {line}}}
        QToolButton{{border:none}}
        QMenu::item{{padding:7px 24px}}
        QMenu::item:selected,QMenuBar::item:selected,QPushButton:hover,QToolButton:hover,QPushButton#accent,QListWidget::item:selected{{background:{accent};color:white}}
        QPushButton#record{{background:#b02e53;color:white}}
        QWidget#sidebar,QWidget#sidebar QWidget{{background:transparent;color:#f4f2ff;border:none}}
        QWidget#sidebar QPushButton{{text-align:left;background:transparent;padding:8px}}
        QWidget#sidebar QPushButton:hover,QWidget#sidebar QComboBox,QWidget#sidebar QListWidget::item:selected{{background:{accent};color:white}}
        QListWidget::item{{padding:10px 6px;border-radius:6px}}
        QLabel#brand{{font: bold 24px 'Lora'}}
        QLabel#small,QLabel#number{{font-weight:bold;font-size:12px;letter-spacing:2px}}
        QLabel#strong{{font-weight:bold;font-size:16px}}
        QLabel#number{{background:{paper};color:{tint};padding:15px 36px 8px}}
        QLineEdit#chapterTitle{{font: bold 30px 'Lora';border:none;padding:6px 36px}}
        QTextEdit#paper{{border:none;font: 14pt 'Lora';selection-background-color:{accent};selection-color:white}}
        QProgressBar::chunk{{background:#9270ef}}
        QSplitter::handle{{background:{line}}}
        """)

    def library(self):
        i = choose(
            self,
            "Mis novelas",
            [
                str(self.bookList.itemData(k)) + " · " + self.bookList.itemText(k)
                for k in range(self.bookList.count())
            ],
        )
        if i >= 0:
            self.bookList.setCurrentIndex(i)

    def books(self, bid):
        self.bookList.blockSignals(True)
        self.bookList.clear()
        for b in self.lib.rows("select * from books order by id desc"):
            self.bookList.addItem(b["title"], b["id"])
        self.bookList.setCurrentIndex(max(0, self.bookList.findData(bid)))
        self.bookList.blockSignals(False)
        self.bookChanged()

    def bookChanged(self, *_):
        if not self.save():
            self.bookList.blockSignals(True)
            self.bookList.setCurrentIndex(self.bookList.findData(self.bid))
            self.bookList.blockSignals(False)
            return
        self.bid = self.bookList.currentData()
        self.cover.select()
        self.lib.put("book", self.bid)
        self.reload(int(self.lib.setting(f"chapter{self.bid}", "0")))

    def reload(self, cid=0):
        self.other.hide()
        self.chapters.blockSignals(True)
        self.chapters.clear()
        self.rows = self.lib.chapters(self.bid)
        self.sizes = {}
        index = 0
        for i, c in enumerate(self.rows):
            if c["id"] == cid:
                index = i
            self.sizes[c["id"]] = count(plain(c["body"]))
            self.chapters.addItem(
                QListWidgetItem(
                    icon("FileText"), self.caption(i, c["folder"], c["title"])
                )
            )
        self.chapters.setCurrentRow(index)
        self.chapters.blockSignals(False)
        self.switch(index)

    def caption(self, i, folder, title):
        return (folder + "  /  " if folder else "") + str(i + 1) + ".  " + title

    def switch(self, i):
        if i < 0:
            return
        if not self.save():
            self.chapters.blockSignals(True)
            self.chapters.setCurrentRow(self.index)
            self.chapters.blockSignals(False)
            return
        self.loading = True
        self.index = i
        self.cid = self.rows[i]["id"]
        c = self.lib.rows("select * from chapters where id=?", self.cid)[0]
        self.lib.put(f"chapter{self.bid}", self.cid)
        self.breadcrumb.setText("Manuscrito   ›   " + str(i + 1))
        self.number.setText(f"CAPÍTULO   {i + 1:02}")
        self.title.setText(c["title"])
        self.editor.setHtml(c["body"])
        self.editor.doc.setDocumentMargin(38)
        self.summary.setPlainText(c["synopsis"])
        self.stage.setCurrentText(c["stage"])
        self.pov.setText(c["pov"])
        self.folder.setText(c["folder"])
        self.quota.setValue(c["goal"])
        self.other.hide()
        self.loading = False
        self.totals()
        self.editor.setFocus()

    def modified(self, *_):
        if self.loading or not self.cid:
            return
        self.saved.setText("Guardando…")
        self.dirty = True
        self.delay.start(450)

    def totals(self):
        n = count(self.editor.toPlainText())
        self.sizes[self.cid] = n
        total = sum(self.sizes.values())
        goal = self.lib.rows("select goal from books where id=?", self.bid)[0][0]
        self.progress.setRange(0, max(goal, 1))
        self.progress.setValue(min(total, goal))
        self.target.setText(f"{total:,}  /  {goal:,} palabras")
        quota = self.quota.value()
        self.stats.setText(
            "   "
            + str(n)
            + (f" / {quota}" if quota else "")
            + f" palabras   ·   {max(1, (n + 219) // 220)} min de lectura   ·   "
            + self.stage.currentText()
        )

    def save(self):
        if not self.dirty:
            return True
        self.delay.stop()
        title = self.title.text().strip() or "Sin título"
        try:
            with self.lib.db:
                if self.cid not in self.seen:
                    self.lib.db.execute(
                        "insert into versions(chapter,body) select id,body from chapters where id=? and body<>''",
                        (self.cid,),
                    )
                self.lib.db.execute(
                    "update chapters set title=?,body=?,synopsis=?,stage=?,pov=?,folder=?,goal=? where id=?",
                    (
                        title,
                        self.editor.toHtml(),
                        self.summary.toPlainText(),
                        self.stage.currentText(),
                        self.pov.text(),
                        self.folder.text(),
                        self.quota.value(),
                        self.cid,
                    ),
                )
        except Exception:
            self.saved.setText("Error · Reintentar")
            QMessageBox.critical(
                self,
                "Sin guardar",
                "No se pudo escribir en el disco. Copia el texto antes de salir y comprueba el espacio disponible.",
            )
            return False
        self.seen.add(self.cid)
        self.dirty = False
        self.saved.setText("✓ Guardado")
        self.chapters.item(self.index).setText(
            self.caption(self.index, self.folder.text(), title)
        )
        self.totals()
        return True

    def create(self):
        if not self.save():
            return
        title, ok = QInputDialog.getText(self, "Nueva novela", "Título")
        if not ok or not title.strip():
            return
        templates = {
            "En blanco": ["Capítulo 1"],
            "Tres actos": ["Planteamiento", "Confrontación", "Resolución"],
            "Misterio": [
                "Hallazgo",
                "Primera pista",
                "Falsa hipótesis",
                "Revelación",
                "Desenlace",
            ],
            "Viaje del héroe": [
                "Mundo cotidiano",
                "Llamada",
                "Cruce del umbral",
                "Pruebas",
                "Crisis",
                "Regreso",
            ],
        }
        i = choose(self, "Estructura inicial", list(templates))
        if i >= 0:
            self.books(self.lib.create(title.strip(), list(templates.values())[i]))

    def rename(self):
        if not self.save():
            return
        text, ok = QInputDialog.getText(
            self, "Renombrar novela", "Título", text=self.bookList.currentText()
        )
        if ok and text.strip():
            self.lib.change(
                "update books set title=? where id=?", text.strip(), self.bid
            )
            self.books(self.bid)

    def add(self):
        if not self.save():
            return
        text, ok = QInputDialog.getText(
            self, "Nuevo capítulo", "Título", text="Capítulo " + str(len(self.rows) + 1)
        )
        if ok:
            cid = self.lib.change(
                "insert into chapters(book,pos,title,folder) values (?,?,?,?)",
                self.bid,
                len(self.rows),
                text.strip() or "Sin título",
                self.folder.text(),
            )
            self.reload(cid)

    def move_chapter(self, n):
        if self.save():
            self.lib.move(self.bid, self.cid, n)
            self.reload(self.cid)

    def trash(self):
        if len(self.rows) < 2:
            QMessageBox.information(self, "Papelera", "Conserva al menos un capítulo.")
            return
        if (
            self.save()
            and QMessageBox.question(
                self,
                "Papelera",
                "¿Mover el capítulo y sus notas a la papelera?",
                QMessageBox.Yes | QMessageBox.No,
                QMessageBox.No,
            )
            == QMessageBox.Yes
        ):
            self.lib.change("update chapters set trash=1 where id=?", self.cid)
            self.reload()

    def recover(self):
        if not self.save():
            return
        rows = self.lib.chapters(self.bid, 1)
        i = choose(self, "Papelera", [str(c["id"]) + " · " + c["title"] for c in rows])
        if i >= 0:
            cid = rows[i]["id"]
            self.lib.change("update chapters set trash=0 where id=?", cid)
            self.reload(cid)

    def board(self):
        if not self.save():
            return
        d, box = dialog(self, "Pizarra de capítulos · Doble clic para abrir")
        d.resize(1050, 670)
        cols = QComboBox()
        cols.addItems(["Todos los estados"] + STATES)
        box.addWidget(cols)
        grid = QScrollArea()
        grid.setWidgetResizable(True)
        box.addWidget(grid)
        from PySide6.QtWidgets import QGridLayout

        def draw():
            page = QWidget()
            layout = QGridLayout(page)
            j = 0
            for i, c in enumerate(self.lib.chapters(self.bid)):
                if cols.currentIndex() and c["stage"] != cols.currentText():
                    continue
                w, area = panel()
                area.addWidget(
                    label(
                        f"{i + 1:02}    ·    {c['stage']}    ·    {self.sizes[c['id']]} palabras"
                    )
                )
                h = label(c["title"], "strong")
                h.setWordWrap(True)
                area.addWidget(h)
                info = label(c["synopsis"][:220] or "Sin sinopsis")
                info.setWordWrap(True)
                area.addWidget(info, 1)
                area.addWidget(label(c["pov"] + "   " + c["folder"]))

                def select(k=i):
                    d.accept()
                    self.chapters.setCurrentRow(k)
                    self.info.show()

                area.addWidget(button("Abrir capítulo", select))
                w.mouseDoubleClickEvent = lambda e, f=select: f()
                w.setMinimumSize(275, 225)
                layout.addWidget(w, j // 3, j % 3)
                j += 1
            grid.setWidget(page)

        cols.currentIndexChanged.connect(draw)
        draw()
        d.exec()

    def show_ruler(self):
        self.ruler.setVisible(self.ruler.isHidden())
        self.lib.put("ruler", int(not self.ruler.isHidden()))

    def notes(self):
        self.info.setVisible(self.info.isHidden())

    def voice(self):
        if self.save():
            dlg = Voice(self, self.lib, self.cid, self.title.text())
            dlg.exec()
            dlg.deleteLater()

    def reference(self):
        if not self.other.isHidden():
            self.other.hide()
            return
        if not self.save():
            return
        rows = [r for r in self.lib.chapters(self.bid) if r["id"] != self.cid]
        i = choose(
            self,
            "Comparar con otro capítulo · Solo lectura",
            [str(j + 1) + " · " + r["title"] for j, r in enumerate(rows)],
        )
        if i >= 0:
            self.compare(rows[i]["body"])

    def compare(self, body):
        self.info.hide()
        self.other.setHtml(body)
        self.other.show()
        self.split.setSizes([500, 500, 0])

    def snapshot(self):
        if self.save():
            self.lib.snapshot(self.cid)
            self.saved.setText("Borrador guardado")

    def history(self):
        if not self.save():
            return
        rows = self.lib.rows(
            "select id,datetime(stamp,'localtime') as date,body from versions where chapter=? order by id desc",
            self.cid,
        )
        i = choose(
            self,
            "Comparar borrador · Solo lectura",
            [str(v["id"]) + "   " + v["date"] for v in rows],
        )
        if i >= 0:
            self.compare(rows[i]["body"])
            if (
                QMessageBox.question(
                    self,
                    "Borrador",
                    "¿Restaurar este borrador? Elige No para seguir comparando.",
                    QMessageBox.Yes | QMessageBox.No,
                    QMessageBox.No,
                )
                == QMessageBox.Yes
            ):
                self.snapshot()
                self.editor.setHtml(rows[i]["body"])
                self.other.hide()
                self.save()

    def indent(self):
        n, ok = QInputDialog.getInt(
            self,
            "Primera línea",
            "Sangría del párrafo en puntos",
            int(self.editor.textCursor().blockFormat().textIndent()),
            0,
            120,
        )
        if ok:
            cur = self.editor.textCursor()
            fmt = cur.blockFormat()
            fmt.setTextIndent(n)
            cur.setBlockFormat(fmt)

    def concentration(self):
        parts = [
            self.sidebar,
            self.head,
            self.tools,
            self.foot,
            self.info,
            self.other,
            self.ruler,
            self.menuBar(),
        ]
        if self.focus:
            for w, shown in zip(parts, self.shown):
                w.setVisible(shown)
            if self.wasMax:
                self.showMaximized()
            else:
                self.showNormal()
        else:
            self.wasMax = self.isMaximized()
            self.shown = [not w.isHidden() for w in parts]
            for w in parts:
                w.hide()
            self.showFullScreen()
        self.focus = not self.focus
        self.editor.setFocus()

    def toggle(self):
        self.lib.put("dark", int(self.lib.setting("dark", "1") != "1"))
        self.theme()

    def choose_palette(self):
        i = choose(self, "Color de la interfaz", list(COLORS))
        if i >= 0:
            self.lib.put("color", list(COLORS)[i])
            self.theme()

    def goal(self):
        n, ok = QInputDialog.getInt(
            self, "Meta de la novela", "Palabras", self.progress.maximum(), 1, 10000000
        )
        if ok:
            self.lib.change("update books set goal=? where id=?", n, self.bid)
            self.totals()

    def session(self):
        if self.timer.isActive():
            self.timer.stop()
            self.clock.setText("Sesión")
            return
        n, ok = QInputDialog.getInt(
            self,
            "Sesión de escritura",
            "Minutos · vuelve a pulsar para cancelar",
            25,
            1,
            180,
        )
        if ok:
            self.duration = n * 60
            self.elapsed.start()
            self.timer.start(500)
            self.tick()

    def tick(self):
        sec = max(0, self.duration - self.elapsed.elapsed() // 1000)
        self.clock.setText(f"{sec // 60:02}:{sec % 60:02}")
        if sec == 0:
            self.timer.stop()
            QApplication.beep()
            self.clock.setText("Sesión")
            QMessageBox.information(
                self, "Sesión terminada", "Guarda tu avance y tómate una pausa."
            )

    def find(self):
        d, box = dialog(self, "Buscar y reemplazar en el capítulo")
        a = QLineEdit()
        a.setPlaceholderText("Buscar")
        b = QLineEdit()
        b.setPlaceholderText("Reemplazar por")
        box.addWidget(a)
        box.addWidget(b)
        status = label("")

        def next_match():
            if not a.text():
                return
            if not self.editor.find(a.text()):
                self.editor.moveCursor(QTextCursor.Start)
                status.setText(
                    "" if self.editor.find(a.text()) else "Sin coincidencias"
                )

        def replace():
            cur = self.editor.textCursor()
            if (
                cur.hasSelection()
                and cur.selectedText().casefold() == a.text().casefold()
            ):
                cur.insertText(b.text())
            next_match()

        box.addWidget(button("Buscar siguiente", next_match))
        box.addWidget(button("Reemplazar selección", replace))
        box.addWidget(status)
        d.resize(430, 220)
        d.exec()

    def search(self):
        if not self.save():
            return
        query, ok = QInputDialog.getText(self, "Buscar en la novela", "Palabra o frase")
        if not ok or not query:
            return
        hits = [
            (i, c)
            for i, c in enumerate(self.lib.chapters(self.bid))
            if query.casefold() in plain(c["body"]).casefold()
        ]
        i = choose(
            self, "Resultados", [str(k + 1) + " · " + v["title"] for k, v in hits]
        )
        if i >= 0:
            self.chapters.setCurrentRow(hits[i][0])
            self.editor.moveCursor(QTextCursor.Start)
            self.editor.find(query)

    def review(self):
        from spellchecker import SpellChecker
        from collections import Counter

        words = re.findall(r"[^\W\d_]+", self.editor.toPlainText().lower(), re.UNICODE)
        if not hasattr(self, "spell"):
            self.spell = SpellChecker(language="es", distance=1)
        mistakes = self.spell.unknown(w for w in words if 1 < len(w) < 30)
        freq = Counter(w for w in words if len(w) > 4)
        d, box = dialog(self, "Revisión de vocabulario · Español")
        box.addWidget(
            label("Palabras fuera del diccionario · Doble clic para localizar")
        )
        lst = QListWidget()
        lst.addItems(sorted(mistakes))
        box.addWidget(lst)

        def go(item):
            self.editor.moveCursor(QTextCursor.Start)
            self.editor.find(item.text(), QTextDocument.FindWholeWords)
            d.accept()

        lst.itemDoubleClicked.connect(go)
        box.addWidget(label("Repeticiones de palabras largas"))
        repeated = label(
            "    ·    ".join(f"{w} × {n}" for w, n in freq.most_common(12) if n > 1)
            or "Sin repeticiones"
        )
        repeated.setWordWrap(True)
        box.addWidget(repeated)
        d.exec()

    def sounds(self):
        d, box = dialog(self, "Sonidos de escritura")
        keys = QComboBox()
        keys.addItems(["Silencio", "Máquina antigua", "Teclado mecánico"])
        keys.setCurrentText(self.keys)
        volume = QSlider(Qt.Horizontal)
        volume.setValue(self.volume)
        volume.setMaximum(100)
        tracks = QComboBox()
        tracks.addItem("Sin ambiente", "")
        for file in sorted((RES / "ambient").glob("*.ogg")):
            tracks.addItem(file.stem.replace("-", " ").capitalize(), str(file))
        tracks.setCurrentIndex(
            max(0, tracks.findData(self.player.source().toLocalFile()))
        )
        for w in [
            label("Sonido de las teclas"),
            keys,
            label("Ambiente"),
            tracks,
            label("Volumen"),
            volume,
        ]:
            box.addWidget(w)
        d.resize(460, 300)
        if accept(d, box):
            self.volume = volume.value()
            self.keys = keys.currentText()
            self.lib.put("volume", self.volume)
            self.lib.put("keys", self.keys)
            self.audio.setVolume(self.volume / 100)
            self.player.stop()
            self.player.setSource(
                QUrl.fromLocalFile(tracks.currentData())
                if tracks.currentData()
                else QUrl()
            )
            if tracks.currentData():
                self.player.play()

    def eventFilter(self, obj, event):
        from PySide6.QtCore import QEvent

        if (
            obj is getattr(self, "editor", None)
            and event.type() == QEvent.KeyPress
            and self.keys != "Silencio"
            and self.volume
            and not event.modifiers()
            & (Qt.ControlModifier | Qt.AltModifier | Qt.MetaModifier)
        ):
            kind = {
                Qt.Key_Return: "return",
                Qt.Key_Enter: "return",
                Qt.Key_Space: "space",
                Qt.Key_Backspace: "erase",
                Qt.Key_Delete: "erase",
            }.get(event.key())
            if kind or event.text().isprintable() and event.text():
                name = "pc" if self.keys == "Teclado mecánico" else "classic"
                key = f"{name}-{kind or 'key'}-{random.randrange(3)}"
                if key not in self.cache:
                    effect = QSoundEffect(self)
                    effect.setSource(
                        QUrl.fromLocalFile(str(ROOT / "keys" / f"{key}.wav"))
                    )
                    self.cache[key] = effect
                sound = self.cache[key]
                sound.setVolume(self.volume / 100)
                sound.play()
        return super().eventFilter(obj, event)

    def path(self, title, name, ext):
        path = QFileDialog.getSaveFileName(
            self, title, name + "." + ext, f"{ext.upper()} (*.{ext})"
        )[0]
        if not path:
            return
        if not path.lower().endswith("." + ext):
            path += "." + ext
        if Path(path).resolve().parent == self.lib.home.resolve():
            raise ValueError("Elige otra carpeta para la copia.")
        return path

    def backup(self):
        if not self.save():
            return
        path = self.path(
            "Guardar proyecto con notas de voz", "Copia de novela", "tramindigo"
        )
        if path:
            try:
                self.lib.archive(self.bid, path)
            except ValueError as err:
                QMessageBox.warning(self, "Copia no guardada", str(err))

    def restore(self):
        if not self.save():
            return
        path = QFileDialog.getOpenFileName(
            self, "Importar como una copia", "", "Novelas (*.tramindigo *.json)"
        )[0]
        if not path:
            return
        if (
            path.lower().endswith(".json")
            and QMessageBox.question(
                self,
                "Importar desde 3.x",
                "Se copiarán títulos, textos, sinopsis y fichas básicas. Otros datos como mapas, fotos y borradores quedarán en el original. ¿Continuar?",
            )
            != QMessageBox.Yes
        ):
            return
        try:
            bid = self.lib.restore(path, normalize)
        except Exception:
            QMessageBox.warning(
                self,
                "Importación cancelada",
                "La copia es incompatible, está incompleta o supera los límites admitidos.",
            )
            return
        self.books(bid)

    def export(self):
        if not self.save():
            return
        formats = ["pdf", "docx", "epub", "txt"]
        i = choose(
            self,
            "Exportar manuscrito",
            ["PDF", "Word · DOCX", "EPUB · Texto por capítulos", "Texto · TXT"],
        )
        if i < 0:
            return
        ext = formats[i]
        path = self.path("Guardar manuscrito", "Manuscrito", ext)
        if path:
            export_book(
                path, ext, self.bookList.currentText(), self.lib.chapters(self.bid)
            )

    def guide(self):
        d, box = dialog(self, "Guía de la edición nativa")
        guide = QPlainTextEdit()
        guide.setReadOnly(True)
        guide.setPlainText((ROOT / "GUIA.txt").read_text(encoding="utf8"))
        box.addWidget(guide)
        d.exec()

    def about(self):
        QMessageBox.information(
            self,
            "Tramíndigo",
            "Tramíndigo "
            + VERSION
            + " · Qt 6\n\nUna app traída a usted por Manuel Antonio González Cabrera, escritor y autor, como un aporte a quienes aman escribir.\n\nRepública Dominicana · GPL v3",
        )

    def closeEvent(self, event):
        if not self.save():
            event.ignore()
            return
        self.timer.stop()
        self.player.stop()
        self.lib.db.close()
        event.accept()


def main():
    app = QApplication([sys.argv[0]])
    app.setApplicationName("Tramindigo-Nativa-Alfa")

    def handle(kind, error, tb):
        traceback.print_exception(kind, error, tb)
        QMessageBox.critical(
            None,
            "Operación interrumpida",
            "No se completó la operación. Comprueba el archivo, los permisos y el espacio en disco.",
        )

    sys.excepthook = handle
    for file in ["DM.ttf", "Lora.ttf"]:
        QFontDatabase.addApplicationFont(str(RES / "manual" / file))
    if "--self-test" in sys.argv:
        import tempfile

        with tempfile.TemporaryDirectory() as folder:
            w = Main(Path(folder))
            w.show()
            app.processEvents()
            w.editor.insertPlainText("Prueba")
            return 0 if w.close() else 1
    home = Path(QStandardPaths.writableLocation(QStandardPaths.AppLocalDataLocation))
    home.mkdir(parents=True, exist_ok=True)
    lock = QLockFile(str(home / "novelas.lock"))
    if not lock.tryLock(100):
        QMessageBox.information(
            None,
            "Tramíndigo",
            "La biblioteca nativa ya está abierta o no se puede escribir en su carpeta.",
        )
        return 1
    window = Main(home)
    window.showMaximized()
    return app.exec()


if __name__ == "__main__":
    sys.exit(main())
