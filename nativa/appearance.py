# SPDX-License-Identifier: GPL-3.0-only
from functools import lru_cache
from pathlib import Path
from PySide6.QtCore import Qt, QPoint, QRectF
from PySide6.QtGui import (
    QPainter,
    QIcon,
    QPixmap,
    QPolygon,
    QColor,
    QPainterPath,
    QLinearGradient,
    QFont,
)
from PySide6.QtSvg import QSvgRenderer
from PySide6.QtWidgets import QWidget

ART = Path(__file__).resolve().parent / "art"


@lru_cache(maxsize=130)
def icon(name, ink="#dfddef"):
    svg = QSvgRenderer(
        (ART / (name + ".svg")).read_bytes().replace(b"#aaa", ink.encode())
    )
    pic = QPixmap(48, 48)
    pic.fill(Qt.transparent)
    p = QPainter(pic)
    svg.render(p)
    p.end()
    return QIcon(pic)


class Cover(QWidget):
    def __init__(self, win):
        super().__init__()
        self.win = win
        self.setFixedHeight(110)
        self.setCursor(Qt.PointingHandCursor)
        self.setToolTip("Cambiar ilustración")
        self.picture = QPixmap(str(ART / "0.jpg"))

    def select(self):
        i = int(self.win.lib.setting("cover" + str(self.win.bid), "0"))
        self.picture = QPixmap(str(ART / (str(i) + ".jpg")))
        self.update()

    def mousePressEvent(self, event):
        key = "cover" + str(self.win.bid)
        self.win.lib.put(key, (int(self.win.lib.setting(key, "0")) + 1) % 7)
        self.select()

    def paintEvent(self, event):
        p = QPainter(self)
        p.setRenderHint(QPainter.Antialiasing)
        p.setRenderHint(QPainter.SmoothPixmapTransform)
        path = QPainterPath()
        path.addRoundedRect(QRectF(self.rect()), 12, 12)
        p.setClipPath(path)
        if self.picture.isNull():
            p.fillRect(self.rect(), QColor("#353253"))
        else:
            p.drawPixmap(self.rect(), self.picture)
        grad = QLinearGradient(0, 28, 0, 110)
        grad.setColorAt(0, QColor(10, 10, 38, 0))
        grad.setColorAt(1, QColor(10, 10, 38, 245))
        p.fillRect(self.rect(), grad)
        p.setFont(QFont("Lora", 12, QFont.Bold))
        p.setPen(Qt.white)
        p.drawText(
            12,
            91,
            p.fontMetrics().elidedText(
                self.win.bookList.currentText(), Qt.ElideRight, self.width() - 28
            ),
        )
        icon("Pencil", "#ffffff").paint(p, self.width() - 30, 10, 18, 18)
        p.end()


class Ruler(QWidget):
    def __init__(self, editor):
        super().__init__()
        self.editor = editor
        self.setFixedHeight(36)
        self.drag = None
        self.setToolTip(
            "Arrastra los marcadores para ajustar el párrafo. Doble clic para restablecer."
        )
        self.setCursor(Qt.SizeHorCursor)
        editor.cursorPositionChanged.connect(self.update)
        editor.textChanged.connect(self.update)

    def coords(self):
        f = self.editor.textCursor().blockFormat()
        return [
            38 + f.leftMargin(),
            38 + f.leftMargin() + f.textIndent(),
            self.width() - 38 - f.rightMargin(),
        ]

    def paintEvent(self, event):
        p = QPainter(self)
        p.setPen(QColor("#9390aa"))
        p.setFont(QFont("DM Sans", 8))
        for i in range(81):
            x = int(38 + (self.width() - 76) * i / 80)
            p.drawLine(x, 10, x, 14 if i % 4 else 18)
            if i % 4 == 0:
                p.drawText(x - 5, 30, str(i // 4))
        p.setBrush(QColor("#9166ef"))
        p.setPen(Qt.NoPen)
        for i, x in enumerate(self.coords()):
            y, dy = (1, 10) if i == 1 else (35, -10)
            p.drawPolygon(
                QPolygon(
                    [QPoint(int(x) + k, y) for k in [-6, 6]] + [QPoint(int(x), y + dy)]
                )
            )
        p.end()

    def mousePressEvent(self, e):
        self.drag = (
            1
            if e.position().y() < 16
            else (0 if e.position().x() < self.width() / 2 else 2)
        )

    def mouseMoveEvent(self, e):
        if self.drag is None:
            return
        x = max(0, min(self.width() - 140, e.position().x() - 38))
        cur = self.editor.textCursor()
        f = cur.blockFormat()
        if self.drag == 0:
            f.setLeftMargin(
                max(0, min(x, self.width() - 145 - f.rightMargin() - f.textIndent()))
            )
        if self.drag == 1:
            f.setTextIndent(
                max(
                    0,
                    min(
                        x - f.leftMargin(),
                        self.width() - 145 - f.leftMargin() - f.rightMargin(),
                    ),
                )
            )
        if self.drag == 2:
            f.setRightMargin(
                max(
                    0,
                    min(
                        self.width() - 76 - x,
                        self.width() - 145 - f.leftMargin() - f.textIndent(),
                    ),
                )
            )
        cur.setBlockFormat(f)

    def mouseReleaseEvent(self, e):
        self.drag = None

    def mouseDoubleClickEvent(self, e):
        cur = self.editor.textCursor()
        f = cur.blockFormat()
        f.setLeftMargin(0)
        f.setRightMargin(0)
        f.setTextIndent(0)
        cur.setBlockFormat(f)


PATTERNS = ("Caligrafía", "Letras", "Constelación de puntos", "Sin patrón")


class Background(QWidget):
    def configure(self, pattern, base, dark):
        self.pattern = pattern
        self.tile = QPixmap(300, 204)
        self.tile.fill(QColor(base))
        p = QPainter(self.tile)
        p.setRenderHint(QPainter.Antialiasing)
        p.setPen(QColor("#dbd5ff" if dark else "#453779"))
        p.setOpacity(0.12 if self.objectName() == "sidebar" else 0.18)
        if pattern == PATTERNS[0]:
            font = QFont("Lora", 12)
            font.setItalic(True)
            p.setFont(font)
            for x, y, s in [
                (9, 53, "Érase una vez…"),
                (156, 95, "tinta y papel"),
                (22, 158, "Capítulo"),
                (175, 191, "entre líneas"),
            ]:
                p.save()
                p.translate(x, y)
                p.rotate(-13)
                p.drawText(0, 0, s)
                p.drawLine(0, 6, p.fontMetrics().horizontalAdvance(s), 9)
                p.restore()
        elif pattern == PATTERNS[1]:
            for x, y, s, size in [
                (7, 58, "Aa", 32),
                (123, 35, "Ñ", 18),
                (212, 80, "&", 44),
                (16, 155, "¿?", 24),
                (97, 131, "é", 35),
                (165, 184, "« »", 23),
                (265, 158, "Z", 21),
            ]:
                p.setFont(QFont("Lora", size))
                p.drawText(x, y, s)
        elif pattern == PATTERNS[2]:
            for x in range(6, 300, 12):
                for y in range(6, 204, 12):
                    p.drawPoint(x, y)
        p.end()
        self.update()

    def paintEvent(self, event):
        if hasattr(self, "tile"):
            p = QPainter(self)
            p.drawTiledPixmap(self.rect(), self.tile)
            p.end()
