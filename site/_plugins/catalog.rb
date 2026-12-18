# frozen_string_literal: true

require "digest"
require "open3"
require "kramdown-parser-gfm"
require "yaml"
require "pathname"

module Dock
  # Only these authored examples may be shown in place of missing local files.
  EXAMPLES = {
    "redis/conf/redis.conf" => "port 6379\nappendonly yes\n",
    "mysql/conf/my.cnf" => "[mysqld]\ncharacter-set-server=utf8mb4\n",
    "nginx/conf/default.conf" => "server {\n    listen 80;\n    location / { return 200 \"OK\"; }\n}\n",
    "nginx/mconf/nginx.conf" => "events {}\nhttp {\n    include /etc/nginx/conf.d/*.conf;\n}\n"
  }.merge((1..3).to_h do |n|
    ["redis/cluster/node#{n}/conf/redis.conf",
     "port #{5999 + n}\ncluster-enabled yes\ncluster-config-file nodes.conf\nappendonly yes\n"]
  end).freeze

  def self.documents(root)
    list, status = Open3.capture2("git", "-C", root.to_s, "ls-files", "-z", "--", ".")
    raise "无法读取 Git 文件清单" unless status.success?

    list.force_encoding("UTF-8").split("\0").sort.to_h do |path|
      file = root / path
      raise "请先审核公开内容：#{path}" unless file.realpath == file && path.match?(%r{\A(?:DockerCompose|Dockerfile|KnowledgeBase)/.+(?:\.md|\.ya?ml|/Dockerfile)\z})
      [path, file.read(encoding: "UTF-8")]
    end
  end

  def self.manifest(files)
    files.map { |path, text| "#{Digest::SHA256.hexdigest(text)}  #{path}\n" }.join
  end

  def self.dependencies(services, group)
    mounts = {}
    hidden = 0
    services.each do |name, service|
      hidden += Array(service["env_file"]).size
      Array(service["volumes"]).each do |volume|
        if volume.is_a?(Hash)
          source, target = volume.values_at("source", "target")
        else
          source, target = volume.split(":", 3)
        end
        next unless target
        unless source.start_with?("./") && !source.match?(%r{\$|\\|(?:^|/)\.\.(?:/|$)|(?:^|/)\.env|\.(?:env|key|pem|p12|sql|pfx)\z}i)
          hidden += 1
          next
        end
        path = source.delete_prefix("./").delete_suffix("/")
        (mounts[path] ||= []) << "#{name} → #{target}"
      end
    end
    files = mounts.map { |path, targets| { path: path, targets: targets } }
    EXAMPLES.each do |key, text|
      next unless key.start_with?("#{group}/")
      path = key.delete_prefix("#{group}/")
      mount = mounts.keys.find { |src| src == path || path.start_with?("#{src}/") }
      next unless mount
      files.reject! { |f| f[:path] == mount }
      files << { path: path, targets: mounts[mount], example: text, mount: mount }
    end
    { files: files.sort_by { |f| f[:path] }, hidden: hidden }
  end

  def self.markdown(text)
    doc = Kramdown::Document.new(text, input: "GFM", hard_wrap: false, syntax_highlighter: "rouge")
    # Never pass Markdown through Liquid. Strip raw HTML, event attributes and
    # embedded resources. Internal links are resolved against the catalog in JS.
    clean = lambda do |node|
      attrs = node.attr.dup
      node.attr.clear
      case node.type
      when :html_element, :xml_comment, :xml_pi, :raw, :img
        node.type = :text
        node.value = attrs["alt"] || node.options[:raw_text] || node.value.to_s
        node.children.clear
      when :a
        url = attrs["href"].to_s
        if url.match?(%r{\Ahttps?://}i)
          node.attr.update("href" => url, "target" => "_blank", "rel" => "noopener noreferrer")
        else
          node.attr.update("href" => "#", "data-doc" => url)
        end
      when :codeblock
        node.attr["class"] = attrs["class"] if attrs["class"]&.match?(/\Alanguage-[\w+-]+\z/)
      end
      node.children.each(&clean)
    end
    clean.call(doc.root)
    doc.to_html
  end

  def self.catalog(files)
    docs = {}
    entries = []
    files.each do |path, text|
      kind, relative = path.split("/", 2)
      group = File.dirname(relative)
      name = File.basename(path)
      if name.end_with?(".md")
        docs[path] = { text: text, html: markdown(text) }
        next unless kind == "KnowledgeBase"
        title = text[/^#+\s+(.+)$/, 1] || name.delete_suffix(".md")
        entry = { title: title.strip }
      else
        dir = File.dirname(path)
        readme = "#{dir}/README.md"
        issues = ["#{dir}/ISSUES.md", "#{dir}/#{File.basename(name, '.*')}.ISSUES.md"]
        if kind == "DockerCompose" && name.match?(/\.ya?ml\z/)
          services = YAML.safe_load(text, aliases: true)["services"]
          next unless services.is_a?(Hash)
          title = name.sub(/\Adocker-compose-/, "").sub(/\.ya?ml\z/, "")
          entry = dependencies(services, group).merge(title: title, services: services.keys)
        elsif kind == "Dockerfile" && name == "Dockerfile"
          entry = { title: group }
          issues << "Dockerfile/ISSUES.md"
        else
          next
        end
        entry[:text] = text
        entry[:guide] = readme if files.key?(readme)
        entry[:issues] = issues.select { |issue| files.key?(issue) }
      end
      entries << entry.merge(path: path, kind: kind)
    end
    { entries: entries, docs: docs }
  end

  class Generator < Jekyll::Generator
    def generate(site)
      root = Pathname(site.source).realpath
      files = Dock.documents(root / "_source")
      approved = (root.parent / "tools/site/public.sha256").read
      unless Dock.manifest(files) == approved
        raise "公开资料清单已变化，请检查脱敏结果后按 site/README.md 更新清单"
      end
      site.data["catalog"] = Dock.catalog(files)
    end
  end
end

