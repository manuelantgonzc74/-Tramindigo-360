import time

# SPDX-License-Identifier: GPL-3.0-only
import io
import wave
from array import array
from PySide6.QtCore import QBuffer, QIODevice, QTimer, QCoreApplication, Qt
from PySide6.QtWidgets import (
    QDialog,
    QVBoxLayout,
    QHBoxLayout,
    QPushButton,
    QLabel,
    QListWidget,
    QMessageBox,
    QLineEdit,
    QFileDialog,
    QProgressBar,
)
from PySide6.QtMultimedia import (
    QAudioSource,
    QAudioSink,
    QMediaDevices,
    QAudioFormat,
    QAudio,
)
from PySide6.QtCore import QMicrophonePermission
from library4 import atomic, check_audio


def make_wave(pcm, rate, channels):
    data = io.BytesIO()
    with wave.open(data, "wb") as f:
        f.setnchannels(channels)
        f.setsampwidth(2)
        f.setframerate(rate)
        f.writeframes(pcm)
    raw = data.getvalue()
    check_audio(raw)
    return raw


def audio_format(rate, channels):
    fmt = QAudioFormat()
    fmt.setSampleRate(rate)
    fmt.setChannelCount(channels)
    fmt.setSampleFormat(QAudioFormat.SampleFormat.Int16)
    return fmt


class Voice(QDialog):
    def __init__(self, parent, lib, cid, title):
        super().__init__(parent)
        self.lib, self.cid = lib, cid
        self.source = self.player = self.pending = None
        self.setWindowTitle("Notas de voz")
        self.resize(620, 455)
        box = QVBoxLayout(self)
        h = QLabel()
        h.setTextFormat(Qt.PlainText)
        h.setText(title)
        box.addWidget(h)
        self.name = QLineEdit()
        self.name.setPlaceholderText("Título de la idea o escena")
        box.addWidget(self.name)
        self.status = QLabel(
            "Micrófono apagado · Máximo 10 min por nota · Solo en este equipo"
        )
        box.addWidget(self.status)
        self.meter = QProgressBar()
        self.meter.setRange(0, 32768)
        self.meter.setTextVisible(False)
        self.meter.setFixedHeight(7)
        box.addWidget(self.meter)
        row = QHBoxLayout()
        box.addLayout(row)
        self.record = QPushButton("●  Grabar")
        self.record.setObjectName("record")
        self.record.clicked.connect(self.start)
        row.addWidget(self.record)
        self.stop = QPushButton("Detener y guardar")
        self.stop.setEnabled(False)
        self.stop.clicked.connect(self.finish)
        row.addWidget(self.stop)
        self.items = QListWidget()
        box.addWidget(self.items)
        row = QHBoxLayout()
        box.addLayout(row)
        self.controls = []
        for text, fn in [
            ("Reproducir", self.play),
            ("Parar", self.silence),
            ("Exportar WAV", self.export),
            ("Eliminar", self.remove),
        ]:
            button = QPushButton(text)
            button.clicked.connect(fn)
            row.addWidget(button)
            self.controls.append(button)
        self.timer = QTimer(self)
        self.timer.setInterval(100)
        self.timer.timeout.connect(self.tick)
        self.refresh()

    def refresh(self):
        self.items.clear()
        self.rows = self.lib.rows(
            "select id,title,datetime(stamp,'localtime') as date from voices where chapter=? order by id desc",
            self.cid,
        )
        for row in self.rows:
            self.items.addItem(row["title"] + "   ·   " + row["date"])
        if self.rows:
            self.items.setCurrentRow(0)

    def start(self):
        if self.source or self.pending:
            return
        import sys

        if sys.platform == "darwin":
            app = QCoreApplication.instance()
            permission = QMicrophonePermission()
            state = app.checkPermission(permission)
            if state == Qt.PermissionStatus.Undetermined:
                app.requestPermission(
                    permission,
                    self,
                    lambda _: self.start() if self.isVisible() else None,
                )
                return
            if state != Qt.PermissionStatus.Granted:
                self.status.setText(
                    "Permite usar el micrófono en los ajustes de privacidad de macOS."
                )
                return
        self.silence()
        dev = QMediaDevices.defaultAudioInput()
        if dev.isNull():
            self.status.setText(
                "No se encontró micrófono. Comprueba el dispositivo y los permisos."
            )
            return
        fmt = next(
            (
                f
                for r in [44100, 48000, 32000, 16000]
                for n in [1, 2]
                if dev.isFormatSupported(f := audio_format(r, n))
            ),
            None,
        )
        if fmt is None:
            self.status.setText("El micrófono no admite los formatos PCM disponibles.")
            return
        self.pcm = bytearray()
        self.fmt = fmt
        self.source = QAudioSource(dev, fmt, self)
        self.stream = self.source.start()
        if not self.stream or self.source.error() != QAudio.Error.NoError:
            self.release()
            self.status.setText("No se pudo iniciar el micrófono. Revisa los permisos.")
            return
        self.stream.readyRead.connect(self.drain)
        self.record.setEnabled(False)
        for button in self.controls:
            button.setEnabled(False)
        self.stop.setEnabled(True)
        self.status.setText("● Grabando   00:00")
        self.started = time.monotonic()
        self.timer.start()

    def drain(self):
        if not self.source:
            return
        data = bytes(self.stream.readAll())
        size = self.fmt.bytesForDuration(600_000_000) - len(self.pcm)
        self.pcm.extend(data[: max(0, size)])
        if len(data) > 1:
            self.meter.setValue(max(map(abs, array("h", data[: len(data) // 2 * 2]))))

    def tick(self):
        if not self.source:
            return
        seconds = self.fmt.durationForBytes(len(self.pcm)) // 1000000
        self.status.setText(f"● Grabando   {seconds // 60:02}:{seconds % 60:02}")
        if (
            time.monotonic() - self.started >= 600
            or (not self.pcm and time.monotonic() - self.started > 6)
            or seconds >= 600
            or self.source.state() == QAudio.State.StoppedState
        ):
            self.finish()

    def release(self):
        self.timer.stop()
        source, self.source = self.source, None
        if source:
            source.stop()
            source.deleteLater()
        self.meter.setValue(0)

    def finish(self):
        if self.source:
            self.drain()
            self.release()
            n = len(self.pcm) // self.fmt.bytesPerFrame() * self.fmt.bytesPerFrame()
            if n:
                self.pending = make_wave(
                    self.pcm[:n], self.fmt.sampleRate(), self.fmt.channelCount()
                )
            self.pcm.clear()
        if self.pending:
            try:
                self.lib.change(
                    "insert into voices(chapter,title,audio) values (?,?,?)",
                    self.cid,
                    self.name.text().strip() or "Nota de voz",
                    self.pending,
                )
            except Exception:
                self.status.setText(
                    "No se pudo guardar. Libera espacio y pulsa Detener y guardar para reintentar."
                )
                return
            self.pending = None
            self.name.clear()
            self.refresh()
            self.status.setText("Micrófono apagado · Nota guardada en el capítulo")
        else:
            self.status.setText(
                "No se recibió audio. Revisa el micrófono y los permisos."
            )
        self.record.setEnabled(True)
        self.stop.setEnabled(False)
        for button in self.controls:
            button.setEnabled(True)

    def selected(self):
        i = self.items.currentRow()
        if i < 0:
            return
        return self.lib.rows(
            "select * from voices where id=? and chapter=?",
            self.rows[i]["id"],
            self.cid,
        )[0]

    def silence(self):
        if self.player:
            self.player.stop()
            self.player.deleteLater()
            self.player = None
            self.buffer.deleteLater()

    def play(self):
        r = self.selected()
        if not r:
            return
        self.silence()
        with wave.open(io.BytesIO(r["audio"]), "rb") as w:
            fmt = audio_format(w.getframerate(), w.getnchannels())
            self.buffer = QBuffer(self)
            self.buffer.setData(w.readframes(w.getnframes()))
            self.buffer.open(QIODevice.ReadOnly)
        self.player = QAudioSink(fmt, self)
        self.player.start(self.buffer)
        if self.player.error() != QAudio.Error.NoError:
            self.status.setText("Salida de audio no disponible. Prueba Exportar WAV.")

    def export(self):
        r = self.selected()
        if not r:
            return
        path = QFileDialog.getSaveFileName(
            self, "Guardar voz", "Nota.wav", "Audio WAV (*.wav)"
        )[0]
        if path:
            with atomic(path) as tmp:
                with open(tmp, "wb") as f:
                    f.write(r["audio"])

    def remove(self):
        r = self.selected()
        if (
            r
            and QMessageBox.question(
                self,
                "Eliminar nota",
                "¿Eliminar definitivamente esta grabación?",
                QMessageBox.Yes | QMessageBox.No,
                QMessageBox.No,
            )
            == QMessageBox.Yes
        ):
            self.silence()
            self.lib.change("delete from voices where id=?", r["id"])
            self.refresh()

    def done(self, result):
        if self.source or self.pending:
            self.finish()
        if self.pending:
            return
        self.silence()
        super().done(result)
