"""Exercise the documented commands without changing the caller's index."""
import hashlib
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


class NewTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name).resolve()
        subprocess.run(["git", "init", "-q", str(self.root)], check=True)
        self.tools = self.root / "tools/site"
        self.tools.mkdir(parents=True)
        shutil.copyfile(Path(__file__).with_name("new.py"), self.tools / "new.py")
        self.manifest = self.tools / "public.sha256"
        self.manifest.write_text("")
        self.source = self.root / "site/_source"
        self.source.mkdir(parents=True)

    def invoke(self, *args, ok=True):
        result = subprocess.run([sys.executable, "tools/site/new.py", *args], cwd=self.root,
                                stdin=subprocess.DEVNULL, capture_output=True, text=True)
        self.assertEqual(result.returncode == 0, ok, result.stderr)

    def test_create_variants_then_update(self):
        self.invoke("compose", "web-demo", "--title", "网站")
        readme = self.source / "DockerCompose/web-demo/README.md"
        original = readme.read_text()
        self.assertIn('category: "其他"', original)
        self.assertIn("# 网站 · 操作指南", original)
        self.invoke("compose", "web-demo", "--variant", "dev")
        self.assertEqual(readme.read_text(), original)
        self.invoke("dockerfile", "apps/hello")
        self.invoke("article", "运维/磁盘排查.md")
        article = self.source / "KnowledgeBase/实战手册/运维/磁盘排查.md"
        self.assertEqual(article.read_text().splitlines()[0], "# 磁盘排查")
        readme.write_text("reviewed\n")
        self.invoke("sync", str(readme.relative_to(self.root)))
        names = subprocess.check_output(["git", "ls-files", "-z"], cwd=self.source).decode().split("\0")[:-1]
        self.assertEqual(len(names), 6)
        self.assertEqual(self.manifest.read_text(), "".join(
            f"{hashlib.sha256((self.source / path).read_bytes()).hexdigest()}  {path}\n" for path in sorted(names)))
        self.assertEqual(subprocess.check_output(["git","diff","--cached","--name-only"],cwd=self.root), b"")

    def test_purpose_metadata(self):
        fields = {"name": "Web 示例", "category": "网站与工具", "summary": "站点: 预览",
                  "description": '测试 "Web" #1'}
        self.invoke("dockerfile", "frontend/site", "--title", fields["name"],
                    "--category", fields["category"], "--summary", fields["summary"],
                    "--description", fields["description"], "--no-input")
        guide = (self.source / "Dockerfile/frontend/site/README.md").read_text()
        header, body = guide.removeprefix("---\n").split("\n---\n")
        self.assertEqual({key: json.loads(value) for key, value in
                          (line.split(": ", 1) for line in header.splitlines())}, fields)
        self.assertTrue(body.strip().startswith("# Web 示例"))

    def test_interactive_service(self):
        self.invoke("compose", "db", "--category", "数据存储")
        result = subprocess.run(
            [sys.executable, "-c", "import sys; sys.path.insert(0, 'tools/site'); "
             "import new; sys.stdin.isatty=lambda:True; new.main()", "compose", "postgres"],
            cwd=self.root, input="PostgreSQL\n1\n关系数据库\n存储业务数据。\n",
            capture_output=True, text=True, check=True)
        self.assertIn("1. 数据存储", result.stdout)
        guide = (self.source / "DockerCompose/postgres/README.md").read_text()
        self.assertIn('name: "PostgreSQL"\ncategory: "数据存储"\nsummary: "关系数据库"', guide)
        self.assertIn('description: "存储业务数据。"', guide)

    def test_reject_overwrite_and_escape(self):
        self.invoke("article", "one")
        before = self.manifest.read_bytes()
        self.invoke("article", "one", ok=False)
        self.invoke("article", "../outside", ok=False)
        self.invoke("compose", "folder/../../bad", ok=False)
        self.invoke("sync", str(self.tools / "new.py"), ok=False)
        (self.root / ".gitignore").write_text("build/\n")
        self.invoke("compose", "build", ok=False)
        self.assertFalse((self.source / "DockerCompose/build").exists())
        (self.source / "Dockerfile").symlink_to(self.root)
        self.invoke("dockerfile", "bad", ok=False)
        self.assertFalse((self.root / "bad").exists())
        self.assertEqual(before, self.manifest.read_bytes())


if __name__ == "__main__":
    unittest.main()
