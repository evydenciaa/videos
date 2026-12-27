import unittest
import tempfile
from pathlib import Path
from fontes import collect, video_id, timestamp


class TestFontes(unittest.TestCase):
    def test_id(self):
        self.assertEqual(video_id("https://youtu.be/abcdefghijk?t=1"), "abcdefghijk")
        self.assertEqual(video_id("https://www.youtube.com/watch?v=abcdefghijk"), "abcdefghijk")
        with self.assertRaises(ValueError):
            video_id("https://example.com/watch?v=abcdefghijk")
        self.assertEqual(timestamp(3671.5), "01:01:11")

    def test_local(self):
        with tempfile.TemporaryDirectory() as t:
            base = Path(t)
            (base / "a.srt").write_text("1\n00:00:02,000 --> 00:00:04,000\nA oficina.\n", encoding="utf8")
            (base / "b.txt").write_text("Tijucas\nSegunda linha.", encoding="utf8")
            (base / "links.txt").write_text("https://youtu.be/abcdefghijk", encoding="utf8")
            data = collect(base)
            self.assertEqual(len(data["trechos"]), 3)
            self.assertEqual(data["trechos"][0]["trecho"], "00:00:02,000")
            self.assertEqual(data["trechos"][-1]["trecho"], "L2")
            self.assertEqual(len(data["avisos"]), 1)
