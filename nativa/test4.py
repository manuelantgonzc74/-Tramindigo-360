import tempfile, sys, json, zipfile, math, struct, sqlite3
from pathlib import Path
from unittest.mock import patch
import app
from library4 import atomic
from tools4 import normalize, plain, export_book, photo_bytes
from voice import Voice, make_wave, check_audio
from PySide6.QtTest import QTest

a = app.QApplication([])
a.setQuitOnLastWindowClosed(False)
for f in ("Lora.ttf", "DM.ttf"):
    app.QFontDatabase.addApplicationFont(str(app.RES / "manual" / f))


def fail(*args):
    raise AssertionError("Unexpected dialog")


app.QMessageBox.critical = fail
with tempfile.TemporaryDirectory() as temp:
    home = Path(temp)
    win = app.Main(home)
    win.resize(1600, 900)
    win.show()
    QTest.qWait(80)
    lib = win.lib
    assert not win.editor.toPlainText()
    sheet_center = win.editor.parentWidget().geometry().center().x()
    assert abs(sheet_center - win.desk.rect().center().x()) <= 1
    bid = lib.create(
        "Donde acaba la marea",
        ["La orilla", "El faro", "El cuaderno", "La casa azul", "La promesa"],
    )
    win.books(bid)
    cid = win.cid
    win.editor.insertPlainText(
        "La carta llegó con la marea baja.\n\nAna la encontró entre dos piedras, dentro de una botella de vidrio azul. Reconoció la letra de su padre antes de sacar el papel.\n\nEn el reverso, una sola fecha. "
    )
    win.editor.mark("B")
    win.editor.insertPlainText("Mañana.")
    win.stage.setCurrentIndex(2)
    win.pov.setText("Ana")
    win.summary.setPlainText("Ana encuentra una carta fechada en el futuro.")
    win.quota.setValue(850)
    win.notes()
    QTest.qWait(1050)
    assert not win.dirty
    win.snapshot()
    win.move_chapter(1)
    assert win.index == 1
    win.move_chapter(-1)
    assert win.index == 0
    win.concentration()
    win.concentration()
    QTest.qWait(150)
    if "--shots" in sys.argv:
        win.grab().save("Tramindigo-Nativa.png")
    assert win.sidebar.pattern == "Caligrafía" and win.desk.pattern == "Letras"
    assert win.lib.setting("dark", "1") == "1"
    with patch.object(app, "choose", return_value=3):
        win.pattern("desk")
    assert win.sidebar.pattern == "Caligrafía" and win.desk.pattern == "Sin patrón"
    win.compare("<p>El faro volvió a encenderse.</p>")
    assert win.other.isReadOnly()
    win.reference()
    win.toggle()
    win.toggle()
    dlg = Voice(win, lib, cid, "La orilla")
    dlg.show()
    QTest.qWait(150)
    if "--shots" in sys.argv:
        dlg.grab().save("Grabadora-Qt.png")
    assert not dlg.source
    with patch("voice.QMediaDevices.defaultAudioInput") as mic:
        mic.return_value.isNull.return_value = True
        dlg.start()
        assert "No se encontró" in dlg.status.text()
    raw = struct.pack(
        "<16000h", *(int(9000 * math.sin(i * 0.08)) for i in range(16000))
    )
    audio = make_wave(raw, 16000, 1)
    dlg.pending = audio
    with patch.object(lib, "change", side_effect=sqlite3.OperationalError("disk full")):
        dlg.finish()
        assert dlg.pending == audio
    dlg.finish()
    assert dlg.selected()["audio"] == audio
    with patch.object(
        app.QFileDialog, "getSaveFileName", return_value=(str(home / "voz.wav"), "")
    ):
        dlg.export()
    check_audio((home / "voz.wav").read_bytes())
    assert (home / "voz.wav").read_bytes() == audio
    dlg.close()
    photo = photo_bytes(str(app.RES / "icono.png"))
    lib.change(
        "insert into cards(book,kind,title,body,photo) values (?,?,?,?,?)",
        bid,
        "Nota",
        "Símbolo",
        "Libro",
        photo,
    )
    win.save()
    for fmt in ["pdf", "docx", "epub", "txt"]:
        path = home / ("book." + fmt)
        export_book(path, fmt, "Café & té", lib.chapters(bid))
        assert path.stat().st_size > 100
        if fmt in ["docx", "epub"]:
            with zipfile.ZipFile(path) as z:
                assert z.testzip() is None
        if fmt == "pdf":
            assert path.read_bytes().startswith(b"%PDF")
    target = home / "novela.tramindigo"
    lib.archive(bid, target)
    copy = lib.restore(target, normalize)
    chapter = lib.chapters(copy)[0]
    assert "Mañana" in plain(chapter["body"])
    assert lib.rows("select photo from cards where book=?", copy)[0][0] == photo
    assert (
        lib.rows("select audio from voices where chapter=?", chapter["id"])[0][0]
        == audio
    )
    assert lib.rows("select body from versions where chapter=?", chapter["id"])
    old = home / "old.json"
    old.write_text(
        json.dumps(
            dict(
                title="3.x",
                lists=[[dict(title="A", body="<p>Prueba</p>")], [], [], [], []],
            )
        )
    )
    imported = lib.restore(old, normalize)
    assert plain(lib.chapters(imported)[0]["body"]) == "Prueba"
    before = len(lib.rows("select id from books"))
    old.write_text(
        '{"title":"Error","lists":[[{"title":1,"body":"texto"}],[],[],[],[]]}'
    )
    try:
        lib.restore(old, normalize)
    except ValueError:
        pass
    else:
        raise AssertionError("Bad import")
    assert len(lib.rows("select id from books")) == before
    try:
        with atomic(old) as tmp:
            Path(tmp).write_text("partial")
            raise OSError()
    except OSError:
        pass
    assert "Error" in old.read_text()
    win.chapters.setCurrentRow(1)
    win.editor.insertPlainText("Una pista")
    win.close()
    reopened = app.Main(home)
    assert reopened.desk.pattern == "Sin patrón"
    assert reopened.editor.toPlainText() == "Una pista"
    reopened.chapters.setCurrentRow(0)
    assert "Mañana" in reopened.editor.toPlainText()
    reopened.close()
    assert not any("WebEngine" in m for m in sys.modules)
    print(
        "OK native editor, chapters, snapshots, recovery, voice, images, legacy, export and reopen"
    )
