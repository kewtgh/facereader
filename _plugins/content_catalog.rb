# frozen_string_literal: true

require "nokogiri"

module FaceReader
  module ContentPolicy
    module_function

    def language(locale, default = "zh-CN")
      (locale || default).to_s.tr("_", "-").split("-").first.to_s.downcase
    end

    def visible?(post, site)
      !post.data["hidden"] && post.data["published"] != false &&
        (site.config["future"] || !post.respond_to?(:date) || post.date <= site.time)
    end

    def positive_rate(value, fallback)
      rate = Float(value, exception: false)
      rate && rate.finite? && rate.positive? ? rate : fallback
    end

    def plain_text(value, converter)
      fragment = Nokogiri::HTML.fragment(converter.convert(value.to_s.gsub(/\{%.*?%\}|\{\{.*?\}\}/m, "")))
      fragment.css("script, style").remove
      fragment.text.gsub(/\s+/, " ").strip
    end

    def categories(posts)
      groups = posts.each_with_object({}) do |post, index|
        Array(post.data["categories"]).uniq.each { |name| (index[name] ||= []) << post }
      end
      ids = {}
      groups.map do |name, articles|
        id = Jekyll::Utils.slugify(name)
        raise Jekyll::Errors::FatalException, "Empty or duplicate category slug: #{name}" if id.empty? || ids.key?(id)
        ids[id] = true
        { "id" => id, "name" => name, "posts" => articles,
          "counts" => %w[zh en].to_h { |language| [language, articles.count { |post| post.data["article_language"] == language }] } }
      end.sort_by { |category| [-category["posts"].size, category["name"]] }
    end

    def reading_minutes(text, config, data = {})
      chinese = text.scan(/\p{Han}/).size
      words = text.gsub(/\p{Han}/, " ").scan(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/).size
      chinese_rate = positive_rate(data["chinese_words_per_minute"], positive_rate(config["chinese_words_per_minute"], 300))
      word_rate = positive_rate(data["words_per_minute"], positive_rate(config["words_per_minute"], 200))
      [(chinese.to_f / chinese_rate + words.to_f / word_rate).ceil, 1].max
    end

    def article_intro(data, title, body, plain)
      intro = plain.call(data["tagline"])
      intro = plain.call(data["subtitle"]) if intro.empty?
      if intro.empty? && data["excerpt"].is_a?(String) && data.dig("header", "show_overlay_excerpt") != false
        intro = plain.call(data["excerpt"])[0, 240]
      end
      return "" if intro.empty? || intro == title || body[0, 600 + intro.length].include?(intro)

      intro
    end

    def pillars(post, definitions)
      if post.data['pillar']
        return definitions.select { |pillar| pillar['id'] == post.data['pillar'] }.map { |pillar| pillar['id'] }
      end

      Array(post.data['categories']).flat_map do |category|
        definitions.select { |pillar| pillar['categories'].include?(category) }.map { |pillar| pillar['id'] }
      end.uniq
    end

    def related(post, candidates, default_locale)
      language = language(post.data["locale"], default_locale)
      candidates.reject do |candidate|
        candidate == post || language(candidate.data["locale"], default_locale) != language ||
          (post.data["translation_key"] && candidate.data["translation_key"] == post.data["translation_key"])
      end.sort_by do |candidate|
        shared = (Array(post.data["tags"]) & Array(candidate.data["tags"])).size
        same_category = (Array(post.data["categories"]) & Array(candidate.data["categories"])).any?
        relevance = shared >= 2 ? 3 : shared == 1 ? 2 : same_category ? 1 : 0
        [-relevance, -candidate.date.to_f, candidate.url]
      end.first(4)
    end
  end

  class ContentCatalog < Jekyll::Generator
    safe true
    priority :high

    def generate(site)
      converter = site.find_converter_instance(Jekyll::Converters::Markdown)
      plain = ->(value) { ContentPolicy.plain_text(value, converter) }
      site.posts.docs.reject { |post| ContentPolicy.visible?(post, site) }.each do |post|
        post.data.merge!("sitemap" => false, "robots" => "noindex")
      end
      posts = site.posts.docs.reverse.select { |post| ContentPolicy.visible?(post, site) }
      by_language = { "zh" => [], "en" => [] }
      posts.each_with_index do |post, position|
        language = ContentPolicy.language(post.data["locale"], site.config["locale"])
        by_language[language]&.push(post)
        body = plain.call(post.content)
        title = plain.call(post.data["title"])
        post.data["reading_minutes"] = ContentPolicy.reading_minutes(body, site.config, post.data)
        post.data["article_language"] = language
        post.data["catalog_excerpt"] = plain.call(post.data["excerpt"])[0, 240]
        post.data["catalog_position"] = position
        post.data["catalog_title"] = title
        post.data["article_intro"] = ContentPolicy.article_intro(post.data, title, body, plain)
        post.data["editorial_pillars"] = ContentPolicy.pillars(post, Array(site.data["editorial_pillars"]))
        post.data["editorial_pillar"] = post.data["editorial_pillars"].first
      end
      site.data["posts_by_language"] = by_language
      site.data["visible_posts"] = posts
      site.data["category_catalog"] = ContentPolicy.categories(posts)
      site.data["editorial_pillar_posts"] = Array(site.data["editorial_pillars"]).to_h do |pillar|
        id = pillar["id"]
        [id, by_language.transform_values { |entries| entries.select { |post| post.data["editorial_pillars"].include?(id) } }]
      end
      site.data["public_tags"] = posts.each_with_object({}) do |post, tags|
        Array(post.data["tags"]).uniq.each { |tag| (tags[tag] ||= []) << post }
      end
      posts.each { |post| post.data["related_articles"] = ContentPolicy.related(post, posts, site.config["locale"]) }
    end
  end
end
