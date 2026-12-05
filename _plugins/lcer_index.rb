# frozen_string_literal: true

require "time"
require "nokogiri"

module FaceReader
  class LcerIndex < Jekyll::Generator
    safe true
    priority :low

    def generate(site)
      comparison = site.data.dig("lcer", "comparison")
      return unless comparison

      cities = comparison.fetch("cities")
      unless comparison["scope"] == "within-study" && cities.size >= 2 &&
          cities.all? { |city| city["percent"].is_a?(Numeric) && city["percent"].between?(0, 100) }
        raise Jekyll::Errors::FatalException, "LCER comparison requires comparable city estimates from one paper"
      end

      editions = site.data.fetch("series_index").fetch("lcer")
      source_revision = Time.iso8601(comparison.fetch("revision"))
      converter = site.find_converter_instance(Jekyll::Converters::Markdown)
      sources = editions.to_h do |language, posts|
        study = posts.find { |post| post.data["translation_key"] == comparison["translation_key"] }
        unless study && Time.parse(study.data["last_modified_at"].to_s) == source_revision
          raise Jekyll::Errors::FatalException, "LCER comparison source revision does not match the #{language} edition"
        end
        validate_publication(study, comparison, language, converter)
        study.data["lcer_comparison"] = comparison
        [language, study]
      end
      site.data["lcer_sources"] = sources
      site.data["lcer_axis_max"] = [10, (cities.map { |city| city.fetch("percent") }.max / 10.0).ceil * 10].max
    end

    private

    def validate_publication(study, comparison, language, converter)
      body = Nokogiri::HTML.fragment(converter.convert(study.content))
      headings = body.css("h2[id], h3[id]").to_h { |heading| [heading["id"], heading] }
      results = headings[comparison.dig("results_id", language)]
      method = headings[comparison.dig("method_id", language)]
      sources = headings[comparison.dig("sources_id", language)]
      # Scope the readback to the first table in the cited results section.
      table = results&.next_element
      table = table.next_element while table && !%w[table h2 h3].include?(table.name)
      row = table&.css("tbody tr")&.find do |entry|
        entry.at_css("td")&.text&.strip == comparison.dig("metric", language)
      end
      expected = comparison.fetch("cities").map { |city| city.fetch("percent") }
      reported = row&.css("td")&.drop(1)&.map { |cell| Float(cell.text.strip.delete_suffix("%"), exception: false) }
      column_labels = table&.css("thead th")&.drop(1)&.map { |cell| cell.text.strip }
      unless method && sources && reported == expected && column_labels == comparison.fetch("cities").map { |city| city[language] }
        raise Jekyll::Errors::FatalException, "LCER comparison does not match the published table or sources in #{study.relative_path}"
      end
    end
  end
end
