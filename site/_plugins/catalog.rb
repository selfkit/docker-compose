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
        unless source&.start_with?("./") && !source.match?(%r{\$|\\|(?:^|/)\.\.(?:/|$)|(?:^|/)\.env|\.(?:env|key|pem|p12|sql|pfx)\z}i)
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

  def self.compose_info(services)
    ports = services.values.flat_map do |service|
      Array(service["ports"]).map do |port|
        next port.to_s unless port.is_a?(Hash)
        address = port.values_at("host_ip", "published", "target").compact.join(":")
        port["protocol"] ? "#{address}/#{port['protocol']}" : address
      end
    end
    { services: services.keys, ports: ports.uniq,
      images: services.values.filter_map { |s| s["image"] }.uniq,
      mounts: services.values.sum { |s| Array(s["volumes"]).size } }
  end

  def self.build_info(text)
    stages = []
    images = []
    text.scan(/^\s*FROM\s+(?:--platform=\S+\s+)?(\S+)(?:\s+AS\s+(\S+))?/i) do |image, stage|
      images << image unless stages.include?(image.downcase)
      stages << stage.downcase if stage
    end
    { images: images.uniq, ports: text.scan(/^[ \t]*EXPOSE[ \t]+(.+)$/i).flatten.flat_map(&:split).uniq }
  end

  # Only service guides use front matter. Keep the original bytes for the public manifest.
  def self.read_guide(path, text)
    return [{}, text] unless text.match?(/\A---\r?\n/)

    header = text.match(/\A---\r?\n(.*?)^---[ \t]*(?:\r?\n|\z)/m)
    raise "#{path} 缺少结束标记 ---" unless header
    info = YAML.safe_load(header[1], filename: path) || {}
    raise "#{path} 的资料信息应为键值对" unless info.is_a?(Hash)
    variants = info.fetch("variants", {})
    unless variants.is_a?(Hash) && variants.values.all? { |variant| variant.is_a?(Hash) }
      raise "#{path} 的 variants 应按文件名分组"
    end
    [info, header.post_match]
  end

  def self.describe(entries, guides)
    entries.group_by { |e| File.dirname(e[:path]) }.each do |dir, group|
      info = guides.fetch(dir, {})
      variants = info.fetch("variants", {})
      name = info["name"].to_s.strip
      name = File.basename(dir) if name.empty?
      category = info["category"].to_s.strip
      category = "其他" if category.empty?
      # Keep the generated base file before -dev unless the author orders them.
      order = variants.keys + ["docker-compose-#{File.basename(dir).downcase}.yml"]
      group.each do |entry|
        filename = File.basename(entry[:path])
        variant = variants.fetch(filename, {})
        title = name
        if group.size > 1
          label = variant["name"].to_s.strip
          label = filename.sub(/\Adocker-compose-/, "").sub(/\.ya?ml\z/, "") if label.empty?
          entry[:variant] = label
          entry[:order] = order.index(filename) || order.size
          title = "#{name} · #{label}" unless label == name
        end
        entry.merge!(groupName: name, category: category, title: title,
                     summary: info["summary"].to_s.strip,
                     description: variant.fetch("description", info["description"]).to_s.strip)
      end
    end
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
    guides = {}
    entries = []
    files.each do |path, text|
      kind, relative = path.split("/", 2)
      group = File.dirname(relative)
      name = File.basename(path)
      if name.end_with?(".md")
        content = text
        if path.match?(%r{\A(?:DockerCompose|Dockerfile)/.+/README\.md\z})
          guides[File.dirname(path)], content = read_guide(path, text)
        end
        docs[path] = { text: text, html: markdown(content) }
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
          entry = dependencies(services, group).merge(compose_info(services))
        elsif kind == "Dockerfile" && name == "Dockerfile"
          entry = build_info(text)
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
    describe(entries.reject { |entry| entry[:kind] == "KnowledgeBase" }, guides)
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

