#!/usr/bin/env python3
"""Create a public example and register only its files in the catalog."""
import argparse
from hashlib import sha256
from pathlib import Path
import re
import subprocess
from tempfile import NamedTemporaryFile

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "site/_source"
LIST = ROOT / "tools/site/public.sha256"


def register(files):
    entries = {}
    for line in LIST.read_text(encoding="utf-8").splitlines():
        digest, path = line.split("  ", 1)
        entries[path] = digest
    for file in files:
        entries[file.relative_to(SOURCE).as_posix()] = sha256(file.read_bytes()).hexdigest()
    with NamedTemporaryFile("w", dir=LIST.parent, encoding="utf-8", delete=False) as out:
        for path in sorted(entries):
            out.write(f"{entries[path]}  {path}\n")
    updated = Path(out.name)
    updated.chmod(LIST.stat().st_mode)
    updated.replace(LIST)


def templates(kind, name, title, variant):
    if not all(re.fullmatch(r"[\w-][\w. +-]*", part) for part in name.split("/")):
        raise ValueError("请用 / 分隔目录名，不能使用绝对路径、隐藏目录或 ..")
    if variant and (kind != "compose" or not re.fullmatch(r"[a-z0-9][a-z0-9-]*", variant)):
        raise ValueError("--variant 仅用于 Compose，请使用小写字母、数字和连字符")
    if title and ("\n" in title or "\r" in title):
        raise ValueError("标题应为一行")
    label = title or name.split("/")[-1]
    if kind == "article":
        path = SOURCE / "KnowledgeBase/实战手册" / (name.removesuffix(".md") + ".md")
        return {path: f"""# {title or path.stem}

## 适用场景

写明环境、版本和目标。

## 操作步骤

说明命令的执行目录、前提和影响范围。

## 验证结果

列出可观察的结果。记录故障时保留脱敏后的原始报错、排查经过及实际结论，区分临时绕过和已验证修复。
"""}
    if kind == "dockerfile":
        folder = SOURCE / "Dockerfile" / name
        return {
            folder / "Dockerfile": 'FROM alpine:3.21\nCMD ["echo", "Hello Compose Hub"]\n',
            folder / "README.md": f"""# {label}

在当前目录准备构建上下文，按实际项目替换基础镜像和启动命令。

```sh
docker build -t local-example .
docker run --rm local-example
```

示例应输出 Hello Compose Hub。
""",
        }
    folder = SOURCE / "DockerCompose" / name
    slug = folder.name.lower()
    if not re.fullmatch("[a-z0-9][a-z0-9_-]*", slug):
        raise ValueError("Compose 最后一层目录请用英文字母、数字、下划线或连字符")
    filename = "docker-compose-" + slug + (f"-{variant}" if variant else "") + ".yml"
    files = {folder / filename: """services:
  web:
    image: nginx:alpine
    ports:
      - "127.0.0.1:8088:80"
"""}
    readme = folder / "README.md"
    if not readme.exists():
        files[readme] = f"""# {label} · 操作指南

示例使用本机端口 8088。请按实际服务替换镜像、端口及验证方法。

## [{filename}]({filename})

```sh
docker compose -f {filename} config --quiet
docker compose -f {filename} up -d
docker compose -f {filename} ps
```

访问 http://127.0.0.1:8088/ 验证服务。
"""
    else:
        print(f"已有 README.md 保持原样。请补充章节  ## [{filename}]({filename})")
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="kind", required=True)
    for kind in ("compose", "dockerfile", "article"):
        sub = commands.add_parser(kind)
        sub.add_argument("name", help="相对分组路径，例如 demo/web")
        sub.add_argument("--title", help="文档标题")
        if kind == "compose":
            sub.add_argument("--variant", help="同服务的另一套配置，如 dev")
    sync = commands.add_parser("sync", help="仅更新指定已审核文件的摘要")
    sync.add_argument("files", type=Path, nargs="+")
    args = parser.parse_args()
    if args.kind == "sync":
        files = [f.absolute() for f in args.files]
        for f in files:
            if not f.is_relative_to(SOURCE) or f.resolve() != f or not f.is_file():
                parser.error(f"只能更新 site/_source 中的普通文件  {f}")
        subprocess.run(["git", "--literal-pathspecs", "ls-files", "--error-unmatch", "--", *files],
                       cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
    else:
        try:
            files = templates(args.kind, args.name, args.title, getattr(args, "variant", None))
        except ValueError as error:
            parser.error(str(error))
        for f in files:
            if f.resolve() != f or f.exists() or f.is_symlink():
                parser.error(f"拒绝覆盖已有文件或写入符号链接  {f}")
        ignored = subprocess.run(["git", "check-ignore", "--", *files], cwd=ROOT,
                                 text=True, stdout=subprocess.PIPE)
        if ignored.returncode == 0:
            parser.error(f"Git 已忽略以下路径，请换个目录名\n{ignored.stdout}")
        if ignored.returncode != 1:
            ignored.check_returncode()
        for f, text in files.items():
            f.parent.mkdir(parents=True, exist_ok=True)
            with f.open("x", encoding="utf-8") as out:
                out.write(text)
        # Jekyll uses git ls-files. Leave the contents unstaged for review.
        subprocess.run(["git", "add", "--intent-to-add", "--", *files], cwd=ROOT, check=True)
    register(files)
    for f in files:
        print(f.relative_to(ROOT))
    print("已更新 tools/site/public.sha256。编辑后请审核并用 sync 更新摘要，最后一并暂存。")


if __name__ == "__main__":
    main()
