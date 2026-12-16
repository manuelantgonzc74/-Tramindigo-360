# SPDX-License-Identifier: GPL-3.0-only
"""The database is private to the Qt edition. Imports always create copies."""

import json
import sqlite3
import zipfile
import wave
import io
import os
import tempfile
from contextlib import contextmanager
from pathlib import Path

VERSION = "4.0.0-alpha.1"
STATES = ["Idea", "Borrador", "En revisión", "Terminado"]
KINDS = ["Nota", "Personaje", "Lugar", "Escena", "Investigación"]


@contextmanager
def atomic(path):
    path = Path(path)
    fd, tmp = tempfile.mkstemp(dir=path.parent, suffix=path.suffix)
    os.close(fd)
    try:
        yield tmp
        with open(tmp, "r+b") as f:
            os.fsync(f.fileno())
        os.replace(tmp, path)
    finally:
        Path(tmp).unlink(missing_ok=True)


def check_audio(raw):
    if len(raw) > 120_000_000:
        raise ValueError("Grabación demasiado grande")
    with wave.open(io.BytesIO(raw), "rb") as w:
        frames = w.getnframes()
        if not (
            1 <= w.getnchannels() <= 2
            and w.getsampwidth() == 2
            and 8000 <= w.getframerate() <= 48000
            and 0 < frames <= w.getframerate() * 601
        ):
            raise ValueError("Formato de voz no válido")
        if frames * w.getnchannels() * 2 != len(w.readframes(frames)):
            raise ValueError("Audio incompleto")


class Library:
    def __init__(self, home):
        self.home = Path(home)
        self.db = sqlite3.connect(self.home / "novelas.sqlite")
        self.db.row_factory = sqlite3.Row
        self.db.executescript("""
        PRAGMA foreign_keys=ON;
        PRAGMA trusted_schema=OFF;
        PRAGMA synchronous=FULL;
        CREATE TABLE IF NOT EXISTS books(id INTEGER PRIMARY KEY,title TEXT NOT NULL,goal INTEGER DEFAULT 50000);
        CREATE TABLE IF NOT EXISTS chapters(id INTEGER PRIMARY KEY,book INTEGER REFERENCES books(id),pos INTEGER,title TEXT,body TEXT DEFAULT '',synopsis TEXT DEFAULT '',pov TEXT DEFAULT '',stage TEXT DEFAULT 'Idea',folder TEXT DEFAULT '',goal INTEGER DEFAULT 0,trash INTEGER DEFAULT 0);
        CREATE TABLE IF NOT EXISTS versions(id INTEGER PRIMARY KEY,chapter INTEGER REFERENCES chapters(id),stamp TEXT DEFAULT CURRENT_TIMESTAMP,body TEXT);
        CREATE TABLE IF NOT EXISTS cards(id INTEGER PRIMARY KEY,book INTEGER REFERENCES books(id),kind TEXT,title TEXT,body TEXT,photo BLOB);
        CREATE TABLE IF NOT EXISTS voices(id INTEGER PRIMARY KEY,chapter INTEGER REFERENCES chapters(id),title TEXT,stamp TEXT DEFAULT CURRENT_TIMESTAMP,audio BLOB);
        CREATE TABLE IF NOT EXISTS settings(name TEXT PRIMARY KEY,value TEXT);
        """)
        if not self.rows("select id from books"):
            self.create("Sin título")

    def rows(self, sql, *args):
        return self.db.execute(sql, args).fetchall()

    def change(self, sql, *args):
        with self.db:
            return self.db.execute(sql, args).lastrowid

    def setting(self, key, default=""):
        row = self.rows("select value from settings where name=?", key)
        return row[0][0] if row else default

    def put(self, key, value):
        self.change("insert or replace into settings values (?,?)", key, str(value))

    def create(self, title, titles=("Capítulo 1",)):
        with self.db:
            bid = self.db.execute(
                "insert into books(title) values (?)", (title,)
            ).lastrowid
            self.db.executemany(
                "insert into chapters(book,pos,title) values (?,?,?)",
                [(bid, i, s) for i, s in enumerate(titles)],
            )
        return bid

    def chapters(self, bid, trash=0):
        return self.rows(
            "select * from chapters where book=? and trash=? order by pos,id",
            bid,
            trash,
        )

    def snapshot(self, cid):
        self.change(
            "insert into versions(chapter,body) select id,body from chapters where id=?",
            cid,
        )

    def move(self, bid, cid, delta):
        ids = [r["id"] for r in self.chapters(bid)]
        i = ids.index(cid)
        if not 0 <= i + delta < len(ids):
            return
        ids.insert(i + delta, ids.pop(i))
        with self.db:
            self.db.executemany("update chapters set pos=? where id=?", enumerate(ids))

    def archive(self, bid, path):
        with atomic(path) as output:
            self._write_archive(bid, output)
            with zipfile.ZipFile(output) as z:
                self.check_size(output, z)

    @staticmethod
    def check_size(path, z):
        entries = z.infolist()
        if (
            os.path.getsize(path) > 512 * 1024**2
            or len(entries) > 5000
            or len(set(z.namelist())) != len(entries)
            or sum(i.file_size for i in entries) > 768 * 1024**2
            or z.getinfo("novela.json").file_size > 64 * 1024**2
        ):
            raise ValueError(
                "La copia supera los límites o contiene entradas repetidas."
            )

    def _write_archive(self, bid, path):
        with (
            atomic(path) as temp,
            zipfile.ZipFile(temp, "w", zipfile.ZIP_DEFLATED) as z,
        ):
            item = dict(self.rows("select title,goal from books where id=?", bid)[0])
            item.update(format="tramindigo-qt-1", chapters=[], cards=[])
            for row in self.rows(
                "select * from chapters where book=? order by pos,id", bid
            ):
                c = dict(row)
                c["voices"] = []
                c["versions"] = [
                    dict(v)
                    for v in self.rows(
                        "select stamp,body from versions where chapter=?", c["id"]
                    )
                ]
                for v in self.db.execute(
                    "select * from voices where chapter=?", (c["id"],)
                ):
                    name = f"voz-{v['id']}.wav"
                    z.writestr(name, v["audio"])
                    c["voices"].append(
                        dict(title=v["title"], stamp=v["stamp"], file=name)
                    )
                item["chapters"].append(c)
            for r in self.db.execute("select * from cards where book=?", (bid,)):
                card = dict(r)
                if card["photo"]:
                    name = f"foto-{card['id']}.jpg"
                    z.writestr(name, card["photo"])
                    card["photo"] = name
                item["cards"].append(card)
            if any(
                len(c["body"]) > 8000000
                or any(len(v["body"]) > 8000000 for v in c["versions"])
                for c in item["chapters"]
            ):
                raise ValueError("Capítulo demasiado extenso")
            z.writestr("novela.json", json.dumps(item, ensure_ascii=False))

    def restore(self, path, normalize):
        if os.path.getsize(path) > 512 * 1024**2:
            raise ValueError("Archivo mayor de 512 MB")
        with self.db:
            if zipfile.is_zipfile(path):
                with zipfile.ZipFile(path) as z:
                    self.check_size(path, z)
                    item = json.loads(z.read("novela.json"))
                    if item.get("format") != "tramindigo-qt-1":
                        raise ValueError()
                    return self.insert(item, z, normalize)
            if os.path.getsize(path) > 64 * 1024**2:
                raise ValueError()
            data = json.loads(Path(path).read_text(encoding="utf-8-sig"))
            books = data.get("books", [data])
            if not books:
                raise ValueError()
            for b in books:
                lists = b["lists"]
                if len(lists) != 5:
                    raise ValueError()
                folders = {f["id"]: f["name"] for f in b.get("folders", [])}
                cs = [
                    dict(
                        title=c["title"],
                        body=c["body"],
                        folder=folders.get(c.get("folder"), ""),
                        synopsis=c.get("synopsis", c.get("note", "")),
                    )
                    for c in lists[0]
                ]
                cards = [
                    dict(kind=kind, title=v["title"], body=v["body"])
                    for kind, group in zip(["Personaje", "Lugar", "Nota"], lists[2:])
                    for v in group
                ]
                bid = self.insert(
                    dict(
                        title=b["title"],
                        chapters=cs,
                        cards=cards,
                        goal=b.get("goal", 50000),
                    ),
                    None,
                    normalize,
                )
            return bid

    def insert(self, b, z, normalize):
        def string(v):
            if not isinstance(v, str):
                raise ValueError()
            return v

        def goal(v):
            return min(10000000, max(0, int(v)))

        if not b["chapters"] or not any(not c.get("trash") for c in b["chapters"]):
            raise ValueError()
        bid = self.db.execute(
            "insert into books(title,goal) values (?,?)",
            (string(b["title"]) + " (copia)", goal(b["goal"])),
        ).lastrowid
        used = set()

        def attachment(name, limit):
            if z is None or name in used or z.getinfo(name).file_size > limit:
                raise ValueError("Adjunto no válido")
            used.add(name)
            return z.read(name)

        for i, c in enumerate(b["chapters"]):
            stage = c.get("stage", "Idea")
            if stage not in STATES:
                raise ValueError()
            cid = self.db.execute(
                "insert into chapters(book,pos,title,body,synopsis,pov,stage,folder,goal,trash) values (?,?,?,?,?,?,?,?,?,?)",
                (
                    bid,
                    i,
                    string(c["title"]),
                    normalize(string(c["body"])),
                    string(c.get("synopsis", "")),
                    string(c.get("pov", "")),
                    stage,
                    string(c.get("folder", "")),
                    goal(c.get("goal", 0)),
                    int(bool(c.get("trash"))),
                ),
            ).lastrowid
            for v in c.get("voices", []):
                raw = attachment(v["file"], 120000000)
                check_audio(raw)
                self.db.execute(
                    "insert into voices(chapter,title,stamp,audio) values (?,?,?,?)",
                    (cid, string(v["title"]), string(v["stamp"]), raw),
                )
            for v in c.get("versions", []):
                self.db.execute(
                    "insert into versions(chapter,stamp,body) values (?,?,?)",
                    (cid, string(v["stamp"]), normalize(string(v["body"]))),
                )
        for card in b.get("cards", []):
            if card["kind"] not in KINDS:
                raise ValueError()
            photo = None
            if card.get("photo"):
                photo = attachment(card["photo"], 6000000)
            self.db.execute(
                "insert into cards(book,kind,title,body,photo) values (?,?,?,?,?)",
                (bid, card["kind"], string(card["title"]), string(card["body"]), photo),
            )
        return bid
