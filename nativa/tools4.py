# SPDX-License-Identifier: GPL-3.0-only
import html, re, zipfile, uuid
from PySide6.QtGui import (
    QTextDocument,
    QTextCursor,
    QFont,
    QTextCharFormat,
    QImageReader,
    QTextDocumentFragment,
)
from PySide6.QtCore import Qt, QBuffer, QIODevice
from PySide6.QtWidgets import (
    QTextEdit,
    QDialog,
    QDialogButtonBox,
    QLineEdit,
    QVBoxLayout,
    QComboBox,
    QPushButton,
    QLabel,
    QFileDialog,
    QListWidget,
    QPlainTextEdit,
)
from library4 import KINDS, atomic


class Document(QTextDocument):
    def loadResource(self, *args):
        return None


def normalize(value):
    if len(value) > 8_000_000:
        raise ValueError("Capítulo demasiado extenso")
    doc = Document()
    doc.setHtml(value)
    return doc.toHtml()


def plain(value):
    doc = Document()
    doc.setHtml(value)
    return doc.toPlainText()


def count(text):
    return len(re.findall(r"\w+(?:[’'-]\w+)*", text))


class Editor(QTextEdit):
    def __init__(self, parent=None):
        super().__init__(parent)
        self.doc = Document(self)
        self.setDocument(self.doc)
        self.setAcceptRichText(False)
        self.setPlaceholderText("Escribe aquí la primera línea…")
        self.setFont(QFont("Lora", 14))
        self.doc.setDocumentMargin(38)
        self.setTabChangesFocus(False)

    def mark(self, kind):
        fmt = QTextCharFormat()
        if kind == "B":
            fmt.setFontWeight(400 if self.fontWeight() >= 600 else 700)
        elif kind == "I":
            fmt.setFontItalic(not self.fontItalic())
        else:
            fmt.setFontUnderline(not self.fontUnderline())
        self.mergeCurrentCharFormat(fmt)
        self.setFocus()


def button(text, slot):
    b = QPushButton(text)
    b.setAutoDefault(False)
    b.clicked.connect(lambda: slot())
    return b


def dialog(parent, title):
    d = QDialog(parent)
    d.setWindowTitle(title)
    d.resize(620, 460)
    return d, QVBoxLayout(d)


def accept(d, box):
    buttons = QDialogButtonBox(QDialogButtonBox.Save | QDialogButtonBox.Cancel)
    buttons.button(QDialogButtonBox.Save).setText("Guardar")
    buttons.button(QDialogButtonBox.Cancel).setText("Cancelar")
    buttons.accepted.connect(d.accept)
    buttons.rejected.connect(d.reject)
    box.addWidget(buttons)
    return d.exec()


def photo_bytes(path):
    reader = QImageReader(path)
    reader.setDecideFormatFromContent(True)
    if (
        bytes(reader.format()).lower() not in [b"jpeg", b"png", b"webp"]
        or not reader.size().isValid()
        or reader.size().width() * reader.size().height() > 24_000_000
    ):
        raise ValueError("Elige una imagen JPG, PNG o WebP de hasta 24 megapíxeles.")
    reader.setAutoTransform(True)
    img = reader.read()
    if img.isNull():
        raise ValueError("Imagen ilegible")
    if max(img.width(), img.height()) > 1200:
        img = img.scaled(1200, 1200, Qt.KeepAspectRatio, Qt.SmoothTransformation)
    buf = QBuffer()
    buf.open(QIODevice.WriteOnly)
    if not img.save(buf, "JPEG", 83):
        raise ValueError()
    return bytes(buf.data())


def cards(win):
    from PySide6.QtGui import QPixmap

    d, box = dialog(win, "Fichas y notas de la novela")
    d.resize(850, 570)
    view = QListWidget()
    rows = []

    def refresh():
        rows[:] = win.lib.rows(
            "select * from cards where book=? order by kind,title", win.bid
        )
        view.clear()
        for row in rows:
            view.addItem(row["kind"] + "   ·   " + row["title"])

    def edit(i=-1):
        row = rows[i] if i >= 0 else None
        form, layout = dialog(d, "Ficha")
        kind = QComboBox()
        kind.addItems(KINDS)
        kind.setCurrentText(row["kind"] if row else "Nota")
        name = QLineEdit(row["title"] if row else "")
        name.setPlaceholderText("Nombre o título")
        text = QPlainTextEdit()
        if row:
            text.setPlainText(row["body"])
        picture = QLabel()
        photo = row["photo"] if row else None

        def show():
            picture.clear()
            if photo:
                pix = QPixmap()
                if pix.loadFromData(photo, "JPEG"):
                    picture.setPixmap(
                        pix.scaled(
                            460, 200, Qt.KeepAspectRatio, Qt.SmoothTransformation
                        )
                    )

        def image(remove=False):
            nonlocal photo
            if remove:
                photo = None
            else:
                path = QFileDialog.getOpenFileName(
                    form, "Referencia", "", "Imágenes (*.jpg *.jpeg *.png *.webp)"
                )[0]
                if not path:
                    return
                photo = photo_bytes(path)
            show()

        show()
        for w in [
            kind,
            name,
            text,
            picture,
            button("Añadir imagen", image),
            button("Quitar imagen", lambda: image(True)),
        ]:
            layout.addWidget(w)
        if accept(form, layout):
            values = (
                kind.currentText(),
                name.text().strip() or "Sin título",
                text.toPlainText(),
                photo,
            )
            if row:
                win.lib.change(
                    "update cards set kind=?,title=?,body=?,photo=? where id=?",
                    *values,
                    row["id"],
                )
            else:
                win.lib.change(
                    "insert into cards(kind,title,body,photo,book) values (?,?,?,?,?)",
                    *values,
                    win.bid,
                )
            refresh()

    refresh()
    view.itemDoubleClicked.connect(lambda _: edit(view.currentRow()))
    box.addWidget(view)
    box.addWidget(button("Nueva ficha", edit))
    box.addWidget(button("Abrir selección", lambda: edit(view.currentRow())))
    d.exec()


def export_book(path, fmt, title, chapters):
    with atomic(path) as tmp:
        if fmt == "txt":
            with open(tmp, "w", encoding="utf8") as f:
                f.write(
                    title
                    + "\n\n"
                    + "\n\n".join(
                        c["title"] + "\n\n" + plain(c["body"]) for c in chapters
                    )
                )
        elif fmt == "docx":
            from docx import Document as Word

            word = Word()
            word.add_heading(title, 0)
            for c in chapters:
                word.add_heading(c["title"], 1)
                doc = Document()
                doc.setHtml(c["body"])
                block = doc.begin()
                while block.isValid():
                    p = word.add_paragraph()
                    it = block.begin()
                    while not it.atEnd():
                        frag = it.fragment()
                        style = frag.charFormat()
                        run = p.add_run(frag.text())
                        run.bold = style.fontWeight() >= 600
                        run.italic = style.fontItalic()
                        run.underline = style.fontUnderline()
                        it += 1
                    block = block.next()
            word.save(tmp)
        elif fmt == "pdf":
            from PySide6.QtPrintSupport import QPrinter

            printer = QPrinter(QPrinter.HighResolution)
            printer.setOutputFormat(QPrinter.PdfFormat)
            printer.setOutputFileName(tmp)
            doc = Document()
            cursor = QTextCursor(doc)
            cursor.insertHtml("<h1>" + html.escape(title) + "</h1>")
            for c in chapters:
                cursor.insertBlock()
                cursor.insertHtml("<h2>" + html.escape(c["title"]) + "</h2>")
                cursor.insertBlock()
                fragment = Document()
                fragment.setHtml(c["body"])
                cursor.insertFragment(QTextDocumentFragment(fragment))
            doc.print_(printer)
            with open(tmp, "rb") as f:
                if f.read(4) != b"%PDF":
                    raise OSError("No se pudo escribir el PDF")
        elif fmt == "epub":
            from datetime import datetime, timezone

            esc = html.escape
            with zipfile.ZipFile(tmp, "w") as z:
                z.writestr("mimetype", "application/epub+zip")
                z.writestr(
                    "META-INF/container.xml",
                    '<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="book.opf" media-type="application/oebps-package+xml"/></rootfiles></container>',
                )
                items = spine = links = ""

                def page(t, body):
                    return f'<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="es"><head><title>{esc(t)}</title></head><body>{body}</body></html>'

                for i, c in enumerate(chapters):
                    name = f"c{i}.xhtml"
                    heading = esc(c["title"])
                    items += f'<item id="c{i}" href="{name}" media-type="application/xhtml+xml"/>'
                    spine += f'<itemref idref="c{i}"/>'
                    links += f'<li><a href="{name}">{heading}</a></li>'
                    z.writestr(
                        name,
                        page(
                            c["title"],
                            f"<h1>{heading}</h1>"
                            + "".join(
                                "<p>" + esc(s) + "</p>"
                                for s in plain(c["body"]).splitlines()
                            ),
                        ),
                    )
                z.writestr(
                    "nav.xhtml",
                    page(
                        title,
                        '<nav epub:type="toc"><h1>Índice</h1><ol>'
                        + links
                        + "</ol></nav>",
                    ),
                )
                now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
                z.writestr(
                    "book.opf",
                    f'<package version="3.0" unique-identifier="uid" xmlns="http://www.idpf.org/2007/opf"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="uid">urn:uuid:{uuid.uuid4()}</dc:identifier><dc:title>{esc(title)}</dc:title><dc:language>es</dc:language><meta property="dcterms:modified">{now}</meta></metadata><manifest><item id="nav" href="nav.xhtml" properties="nav" media-type="application/xhtml+xml"/>{items}</manifest><spine>{spine}</spine></package>',
                )
        else:
            raise ValueError()
