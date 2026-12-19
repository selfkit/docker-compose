#!/usr/bin/env python3
"""Create a public example and register only its files in the catalog."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
import sys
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


def choose_category(kind):
    # Offer the category lines already used by this collection. Jekyll owns YAML parsing.
    root = SOURCE / ("DockerCompose" if kind == "compose" else "Dockerfile")
    choices = set()
    for path in root.glob("*/**/README.md"):
        text = path.read_text(encoding="utf-8")
        if text.startswith("---\n"):
            match = re.search(r"^category:[ \t]*(.+)$", text.split("\n---", 1)[0], re.M)
            if match:
                choices.add(match[1].strip().strip("'\""))
    menu = {str(i): label for i, label in enumerate(sorted(choices), 1)}
    if menu:
        print("  ".join(f"{i}. {label}" for i, label in menu.items()))
    while True:
        answer = input("用途分类（输入编号或新分类名，回车选其他）> ").strip()
        if not answer.isdecimal() or answer in menu:
            return menu.get(answer, answer) or "其他"
        print("没有这个编号，请重新选择。")


def guide_info(args, folder):
    prompt = not args.no_input and sys.stdin.isatty()
    title = args.title
    if prompt and not title:
        title = input(f"显示名称 [{folder.name}] > ").strip()
    info = {
        "name": title or folder.name,
        "category": args.category or (choose_category(args.kind) if prompt else "其他"),
        "summary": args.summary or (input("简短用途（如 流程自动化）> ").strip() if prompt else ""),
        "description": args.description or (input("功能简介（用一句话说明适用场景）> ").strip() if prompt else ""),
    }
    header = "".join(f"{key}: {json.dumps(value, ensure_ascii=False)}\n" for key, value in info.items())
    return info["name"], f"---\n{header}---\n\n"


def templates(args):
    kind, name, title = args.kind, args.name, args.title
    variant = getattr(args, "variant", None)
    if not all(re.fullmatch(r"[\w-][\w. +-]*", part) for part in name.split("/")):
        raise ValueError("请用 / 分隔目录名，不能使用绝对路径、隐藏目录或 ..")
    if variant and (kind != "compose" or not re.fullmatch(r"[a-z0-9][a-z0-9-]*", variant)):
        raise ValueError("--variant 仅用于 Compose，请使用小写字母、数字和连字符")
    if title and ("\n" in title or "\r" in title):
        raise ValueError("标题应为一行")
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
        label, header = guide_info(args, folder)
        return {
            folder / "Dockerfile": 'FROM alpine:3.21\nCMD ["echo", "Hello Compose Hub"]\n',
            folder / "README.md": f"""{header}# {label}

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
        label, header = guide_info(args, folder)
        files[readme] = f"""{header}# {label} · 操作指南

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
        print(f"已有 README.md 保持原样。可在 variants 下填写配置名称，请补充章节  ## [{filename}]({filename})")
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="kind", required=True)
    for kind in ("compose", "dockerfile", "article"):
        sub = commands.add_parser(kind)
        sub.add_argument("name", help="相对分组路径，例如 demo/web")
        sub.add_argument("--title", help="文档标题")
        if kind != "article":
            sub.add_argument("--category", help="用途分类，默认为其他")
            sub.add_argument("--summary", help="简短用途")
            sub.add_argument("--description", help="一句话介绍功能和适用场景")
            sub.add_argument("--no-input", action="store_true", help="跳过交互，未指定的字段使用默认值")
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
            files = templates(args)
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
