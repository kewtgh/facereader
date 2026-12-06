# frozen_string_literal: true

require "json"
require "open3"
require "pathname"

module FaceReader
  class ResponsiveThumbnails < Jekyll::Generator
    safe true
    priority :normal

    def generate(site)
      sources = Hash.new { |hash, key| hash[key] = [] }
      search_covers = Array(site.data["visible_posts"]).each_with_object({}) do |post, covers|
        next if post.data["search"] == false

        cover = local_cover(site, post, %w[teaser overlay_image image])
        next unless cover

        sources[cover] |= ["search"]
        covers[post] = cover
      end
      site.data.fetch("series_index", {}).each do |id, members|
        post = members["zh"].first || members["en"].first
        cover = local_cover(site, post, %w[overlay_image image teaser])
        sources[cover] |= [id == "lcer" ? "feature" : "series"] if cover
      end
      return if sources.empty?

      cache = File.join(site.source, "tmp", "thumbnails")
      script = File.join(site.source, "assets", "scripts", "build-thumbnails.mjs")
      json, stderr, status = Open3.capture3("node", script, site.source, cache, stdin_data: JSON.generate(sources))
      unless status.success?
        raise Jekyll::Errors::FatalException, "Thumbnail generation failed: #{stderr.strip}"
      end

      catalog = JSON.parse(json)
      site.data["responsive_thumbnails"] = catalog
      search_covers.each { |post, cover| post.data["search_teaser"] = catalog.dig(cover, "search") }
      paths = catalog.values.flat_map { |uses| uses.values.flatten }.map { |variant| variant.fetch("url") }
      paths.uniq.each do |url|
        site.static_files << Jekyll::StaticFile.new(site, cache, File.dirname(url).delete_prefix("/"), File.basename(url))
      end
    rescue Errno::ENOENT => error
      raise Jekyll::Errors::FatalException, "Thumbnail generation requires the project's Node dependencies: #{error.message}"
    end

    private

    def local_cover(site, post, fields)
      header = post&.data&.fetch("header", {}) || {}
      fields.filter_map { |field| header[field] }.find do |url|
        url.is_a?(String) && url.match?(%r{\A/assets/img/[^?#]+\.(?:jpe?g|png|webp|gif)\z}i) &&
          !url.split("/").include?("..") && !url.include?("\\") && File.file?(File.join(site.source, url.delete_prefix("/")))
      end
    end
  end
end
