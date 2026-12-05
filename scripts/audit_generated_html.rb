# frozen_string_literal: true

require "nokogiri"
require "json"
require "pathname"
require "uri"
require "time"
require_relative "footnote_audit"

PROJECT_ROOT = Pathname.new(File.expand_path("..", __dir__))
SITE_ROOT = Pathname.new(ENV.fetch("FR_SITE_ROOT", PROJECT_ROOT.join("_site").to_s)).expand_path
RASTER_EXTENSIONS = %w[.gif .jpeg .jpg .png .webp].freeze
CRITICAL_IMAGE_PATHS = %w[
  /assets/img/logo-facereader.png
  /assets/img/hor-photo.png
].freeze
MAX_REPORTED_ERRORS = 100

abort "_site does not exist. Run the Jekyll build first." unless SITE_ROOT.directory?

html_files = SITE_ROOT.glob("**/*.html")
errors = []
stats = {
  html_files: html_files.length,
  images: 0,
  images_without_dimensions: 0,
  images_without_loading: 0,
  inline_script_bytes: 0
}

def add_error(errors, file, message)
  errors << "#{file.relative_path_from(SITE_ROOT)}: #{message}"
end

def relative_local_asset(file, url)
  value = url.to_s.split(/[?#]/, 2).first
  return nil if value.empty? || value.start_with?("data:", "//", "#")
  return nil if value.match?(%r{\A[a-z][a-z0-9+.-]*:}i)

  decoded = URI::DEFAULT_PARSER.unescape(value)
  decoded.start_with?("/") ? SITE_ROOT.join(decoded.delete_prefix("/")) : file.dirname.join(decoded)
rescue ArgumentError
  nil
end

html_files.each do |file|
  html = file.read(encoding: "UTF-8")
  document = Nokogiri::HTML(html)
  add_error(errors, file, "duplicate robots meta directives") if document.css('meta[name="robots"]').size > 1

  ids = Hash.new(0)
  document.css("[id]").each { |node| ids[node["id"]] += 1 unless node["id"].to_s.empty? }
  ids.select { |_id, count| count > 1 }.each_key do |id|
    add_error(errors, file, %(duplicate id="#{id}"))
  end

  document.css("img").each do |image|
    stats[:images] += 1
    add_error(errors, file, "image is missing alt") unless image.key?("alt")

    local_asset = relative_local_asset(file, image["src"])
    raster = local_asset && RASTER_EXTENSIONS.include?(local_asset.extname.downcase)
    if raster && local_asset.file? && (!image.key?("width") || !image.key?("height"))
      stats[:images_without_dimensions] += 1
      add_error(errors, file, "local raster image is missing width/height: #{image['src']}")
    end

    image_path = image["src"].to_s.split(/[?#]/, 2).first
    critical = CRITICAL_IMAGE_PATHS.include?(image_path) ||
      image["loading"] == "eager" || image["fetchpriority"] == "high" ||
      image["class"].to_s.split.any? { |name| %w[page__hero-image site-logo author__avatar].include?(name) }
    unless critical || image.key?("loading")
      stats[:images_without_loading] += 1
      add_error(errors, file, "non-critical image is missing loading: #{image['src']}")
    end
  end

  label_targets = document.css("label[for]").map { |label| label["for"] }.to_h { |id| [id, true] }
  document.css("button, input, select, textarea").each do |control|
    next if control.name == "input" && control["type"].to_s.downcase == "hidden"

    labelled = !control["aria-label"].to_s.strip.empty? ||
      !control["aria-labelledby"].to_s.strip.empty? ||
      !control["title"].to_s.strip.empty? ||
      !control.text.strip.empty? ||
      control.ancestors("label").any? ||
      label_targets[control["id"]]
    add_error(errors, file, "form control has no accessible name: #{control.name}") unless labelled
  end

  document.css(%(a[target="_blank"])).each do |link|
    rel_tokens = link["rel"].to_s.downcase.split
    next if rel_tokens.include?("noopener") || rel_tokens.include?("noreferrer")

    add_error(errors, file, %(target="_blank" link is missing rel="noopener"))
  end

  document.css("script:not([src])").each do |script|
    content = script.content
    stats[:inline_script_bytes] += content.bytesize
    if content.include?("window.FaceReaderUiText")
      add_error(errors, file, "the complete UI dictionary was inlined")
    end
    if content.include?("initAlgoliaInstantSearchOnce")
      add_error(errors, file, "the Algolia initializer was inlined")
    end
  end

  if document.at_css('script[src*="googletagmanager.com"], script[src*=".disqus.com/embed.js"]')
    add_error(errors, file, "third-party services bypass the deferred site loader")
  end
  article = document.at_css("body.fr-article .page__content")
  if article
    markers = FaceReader::FootnoteAudit.unrendered_markers(article)
    unless markers.empty?
      add_error(errors, file, "unrendered footnote markers: #{markers.join(', ')}; use ASCII footnote names and matching definitions")
    end
    language = article["lang"].to_s[0, 2]
    recommendations = document.css(".page__related .archive__item")
    add_error(errors, file, "too many related articles") if recommendations.size > 4
    recommendations.each do |recommendation|
      add_error(errors, file, "related article has a different language") unless recommendation["lang"].to_s[0, 2] == language
    end
  end
  document.css('meta[property="article:published_time"], meta[property="article:modified_time"]').each do |meta|
    begin
      Time.iso8601(meta["content"].to_s)
    rescue ArgumentError
      add_error(errors, file, "invalid article timestamp")
    end
  end

  if html.include?("{{") || html.include?("{%")
    add_error(errors, file, "unrendered Liquid syntax remains in generated HTML")
  end
end

# Targeted UI regressions that previously left the company database unusable
# or made the masthead controls difficult to operate.
company_table_file = SITE_ROOT.join("most_popular", "企业评析总表", "index.html")
if company_table_file.file?
  company_table_document = Nokogiri::HTML(company_table_file.read(encoding: "UTF-8"))
  add_error(errors, company_table_file, "company table section is not unique") unless
    company_table_document.css("#leaders-companies-table").length == 1
  add_error(errors, company_table_file, "company table body is not unique") unless
    company_table_document.css("#leaders-table-body").length == 1
  add_error(errors, company_table_file, "company table module script is missing") unless
    company_table_document.at_css(%(script[type="module"][src="/assets/js/leaders-scorecard.js"]))
  add_error(errors, company_table_file, "company name filter is missing") unless
    company_table_document.at_css("#leaders-table-query")
  add_error(errors, company_table_file, "company table uses the duplicated legacy heading") if
    company_table_document.css("h2").any? { |heading| heading.text.strip == "企业评分总表" }
else
  add_error(errors, company_table_file, "company table page was not generated")
end

# Series navigation belongs to the article context, never above the TOC.
series_cases = [
  ["人格成长/不靠谱领导力/manage-leadership5/index.html", "/series/leadership/"],
  ["人格成长/不靠谱领导力/manage-leadership12/index.html", "/series/leadership/"],
  ["经典解读/孙子兵法/TheArtofWar-5bingshi/index.html", "/series/sunzi/"],
  ["阅相识人/企业剖析/新能源汽车/NEV-nio/index.html", "/series/manufacture/"],
  ["社会杂论/Society-tobeslaveforever/index.html", "/series/lcer/"]
]
series_cases.each do |relative_path, series_url|
  file = SITE_ROOT.join(relative_path)
  next add_error(errors, file, "series article was not generated") unless file.file?

  document = Nokogiri::HTML(file.read(encoding: "UTF-8"))
  links = document.css(".fr-article-series-rail ol a")
  progress = document.at_css(".fr-article-series-rail__head h2 small")&.text.to_s.match(/\A(\d+)\s*\/\s*(\d+)\z/)
  position, series_size = progress ? progress.captures.map(&:to_i) : [0, 0]
  ordered_links = document.css("#fr-series-list ol a")
  expected_links = [series_size, 4].min
  add_error(errors, file, "adjacent series links are incomplete") unless
    position.between?(1, series_size) && links.length == expected_links && ordered_links.length == series_size
  current = links.find { |link| link["aria-current"] == "page" }
  add_error(errors, file, "current series article is not marked at the stated position") unless
    position.positive? && current && current["href"] == ordered_links[position - 1]&.[]("href")
  if position.between?(1, series_size)
    { "prev" => position > 1 ? ordered_links[position - 2] : nil,
      "next" => ordered_links[position] }.each do |relation, expected|
      actual = links.find { |link| link["rel"] == relation }
      add_error(errors, file, "wrong #{relation} link in the series panel") unless actual&.[]("href") == expected&.[]("href")
    end
  end
  add_error(errors, file, "series panel missing before the article body") unless
    document.at_css(".page__inner-wrap > .fr-article-series-rail ~ .page__content")
  add_error(errors, file, "series points to the wrong collection") unless
    document.at_css(".fr-article-series-rail__all")&.[]("href") == series_url
  add_error(errors, file, "series list is obstructing the TOC") if
    document.at_css(".fr-article-toc .fr-article-series-rail")
end

unrelated_article = SITE_ROOT.join("人格成长", "ending-recommendationthought", "index.html")
if unrelated_article.file?
  document = Nokogiri::HTML(unrelated_article.read(encoding: "UTF-8"))
  add_error(errors, unrelated_article, "unrelated article gained a series") if
    document.at_css(".fr-article-series-rail")
end

leaders_file = SITE_ROOT.join("leaders-scorecard", "index.html")
if leaders_file.file?
  leaders_document = Nokogiri::HTML(leaders_file.read(encoding: "UTF-8"))
  add_error(errors, leaders_file, "paid professional offer remains on the blog") if
    leaders_document.at_css("#leaders-pro") || leaders_document.text.include?("付费专业版")
  add_error(errors, leaders_file, "methodology entry is missing") unless
    leaders_document.at_css('.leaders-entry-grid a[href="#leaders-method"]')
  add_error(errors, leaders_file, "professional consultation CTA remains") if
    leaders_document.at_css('.leaders-entry-grid a[href^="mailto:"], .page__hero a[href^="mailto:"]')
else
  add_error(errors, leaders_file, "LEADERS page was not generated")
end

compiled_css_file = SITE_ROOT.join("assets", "css", "main.css")
if compiled_css_file.file?
  compiled_css = compiled_css_file.read(encoding: "UTF-8")
  ui_css_checks = {
    "header icon hit-area rule is missing" =>
      ".fr-icon-button{display:inline-flex;min-width:44px;min-height:44px",
    "narrow article sidebar rule is missing at the large breakpoint" =>
      ".layout--single .sidebar{width:200px",
    "narrow article sidebar rule is missing at the x-large breakpoint" =>
      ".layout--single .sidebar{width:240px"
  }
  ui_css_checks.each do |message, expected_css|
    add_error(errors, compiled_css_file, message) unless compiled_css.include?(expected_css)
  end
else
  add_error(errors, compiled_css_file, "compiled site CSS is missing")
end

[
  ["assets/scripts", "private build scripts were published"],
  ["scripts", "root build and test scripts were published"],
  ["banner.js", "legacy build script was published"],
  ["staticman.yml", "comment backend configuration was published"],
  ["vercel.json", "deployment configuration was published"],
  ["docs/audits", "private audit reports were published"],
  ["docs/design", "design prototypes were published"],
  ["debug.log", "browser diagnostic log was published"],
  ["assets/js/main.min.js.map", "JavaScript source map was published"]
].each do |relative_path, message|
  add_error(errors, SITE_ROOT.join(relative_path), message) if SITE_ROOT.join(relative_path).exist?
end

research_files = SITE_ROOT.join("research").glob("**/*").select(&:file?)
add_error(errors, SITE_ROOT.join("research"), "only the public research centre may be published") unless
  research_files == [SITE_ROOT.join("research", "index.html")]

reading_list_file = SITE_ROOT.join("reading-list", "index.html")
if reading_list_file.file?
  list = Nokogiri::HTML(reading_list_file.read(encoding: "UTF-8"))
  templates = list.css("template[data-fr-reading-template]")
  urls = templates.map { |template| template["data-fr-reading-template"] }
  add_error(errors, reading_list_file, "reading list has missing or duplicate articles") if urls.empty? || urls.uniq.size != urls.size
  add_error(errors, reading_list_file, "reading list does not use the archive layout") unless
    list.at_css("body.fr-posts .fr-posts-layout > .fr-posts-list [data-fr-reading-list]")
  templates.each do |template|
    url = template["data-fr-reading-template"]
    target = SITE_ROOT.join(URI::DEFAULT_PARSER.unescape(url).delete_prefix("/"), "index.html")
    add_error(errors, reading_list_file, "saved article is missing: #{url}") unless target.file?
    add_error(errors, reading_list_file, "saved article does not use an archive card: #{url}") unless
      template.at_css('.fr-posts-card h3 a')&.[]("href") == url
  end
  footer = list.at_css("#footer")
  add_error(errors, reading_list_file, "footer still contains removed controls") if
    footer.at_css('#privacy-settings, a[href="/search/"], a[href="/reading-list/"]')
  %w[zh en].each do |language|
    add_error(errors, reading_list_file, "footer language feed is missing") unless
      footer.at_css(%(.page__footer-follow a[href="/feed/#{language}.xml"]))
  end
else
  add_error(errors, reading_list_file, "reading list was not generated")
end

%w[zh en].each do |language|
  file = SITE_ROOT.join("feed", "#{language}.xml")
  unless file.file?
    add_error(errors, file, "language feed was not generated")
    next
  end
  begin
    feed = Nokogiri::XML(file.read(encoding: "UTF-8")) { |config| config.strict.nonet }
    entries = feed.xpath("//*[local-name()='entry']")
    ids = entries.map { |entry| entry.at_xpath("./*[local-name()='id']")&.text }
    add_error(errors, file, "feed entries are duplicated or exceed 20") unless ids.uniq.size == ids.size && ids.size <= 20
    entries.each do |entry|
      add_error(errors, file, "feed contains another language") unless entry["xml:lang"].to_s.start_with?(language)
      %w[published updated].each { |field| Time.iso8601(entry.at_xpath("./*[local-name()='#{field}']").text) }
    end
  rescue Nokogiri::XML::SyntaxError, ArgumentError => error
    add_error(errors, file, "invalid Atom XML: #{error.message}")
  end
end

legacy_sitemap = SITE_ROOT.join("site.xml")
if legacy_sitemap.file?
  document = Nokogiri::XML(legacy_sitemap.read(encoding: "UTF-8")) { |config| config.strict.nonet }
  locations = document.xpath("//*[local-name()='loc']").map(&:text)
  add_error(errors, legacy_sitemap, "legacy sitemap index is not synchronized") unless locations == ["https://facereader.witbacon.com/sitemap.xml"]
end

sitemap_file = SITE_ROOT.join("sitemap.xml")
if sitemap_file.file?
  sitemap = sitemap_file.read(encoding: "UTF-8")
  sitemap_locations = Nokogiri::XML(sitemap).xpath("//*[local-name()='loc']").map(&:text)
  add_error(errors, sitemap_file, "internal editorial research is listed") if
    sitemap_locations.any? { |location| (path = URI.parse(location).path).start_with?("/research/") && path != "/research/" }
  add_error(errors, sitemap_file, "reading map is missing") unless
    sitemap_locations.any? { |location| URI.parse(location).path == "/categories/" }
else
  add_error(errors, sitemap_file, "sitemap was not generated")
end

categories_file = SITE_ROOT.join("categories", "index.html")
if categories_file.file?
  categories_document = Nokogiri::HTML(categories_file.read(encoding: "UTF-8"))
  add_error(errors, categories_file, "reading map is marked noindex") if
    categories_document.css('meta[name="robots"]').any? { |meta| meta["content"].to_s.include?("noindex") }
else
  add_error(errors, categories_file, "reading map was not generated")
end

version = JSON.parse(PROJECT_ROOT.join("package.json").read(encoding: "UTF-8")).fetch("version")
notices_file = SITE_ROOT.join("THIRD_PARTY_NOTICES", "index.html")
if notices_file.file?
  notices_document = Nokogiri::HTML(notices_file.read(encoding: "UTF-8"))
  add_error(errors, notices_file, "third-party notices site version is stale") unless
    notices_document.at_css("[data-fr-site-version]")&.text == version
else
  add_error(errors, notices_file, "third-party notices page was not generated")
end
version_banner = "FaceReader #{version}, deeply customized for Witbacon"
{
  "index.html" => "HTML version banner",
  "assets/js/main.min.js" => "JavaScript version banner"
}.each do |relative_path, label|
  file = SITE_ROOT.join(relative_path)
  add_error(errors, file, "#{label} is missing or stale") unless
    file.file? && file.read(encoding: "UTF-8").include?(version_banner)
end

lcer_file = SITE_ROOT.join("series", "lcer", "index.html")
if lcer_file.file?
  lcer_document = Nokogiri::HTML(lcer_file.read(encoding: "UTF-8"))
  zh_count = lcer_document.css('.fr-series-detail ul[data-fr-i18n-block="zh"] li').length
  en_count = lcer_document.css('.fr-series-detail ul[data-fr-i18n-block="en"] li').length
  add_error(errors, lcer_file, "bilingual series lists are incomplete") unless
    zh_count.positive? && en_count.positive?
  add_error(errors, lcer_file, "series counts are not localized") unless
    lcer_document.at_css(".fr-series-detail h2")&.[]("data-fr-i18n-zh") == "#{zh_count} 篇文章" &&
    lcer_document.at_css(".fr-series-detail h2")&.[]("data-fr-i18n-en") == "#{en_count} essays"
else
  add_error(errors, lcer_file, "LCER series page was not generated")
end

posts_file = SITE_ROOT.join("posts", "index.html")
if posts_file.file?
  posts_document = Nokogiri::HTML(posts_file.read(encoding: "UTF-8"))
  series_rows = posts_document.css('.fr-archive-rail > section:first-child > ul > li')
  add_error(errors, posts_file, "sidebar series list is missing") if series_rows.empty?
  series_rows.each do |row|
    href = row.at_css("a")&.[]("href")
    next unless href

    series_file = SITE_ROOT.join(URI::DEFAULT_PARSER.unescape(URI.parse(href).path).delete_prefix("/"), "index.html")
    unless series_file.file?
      add_error(errors, posts_file, "sidebar series page is missing: #{href}")
      next
    end
    series_document = Nokogiri::HTML(series_file.read(encoding: "UTF-8"))
    primary_count = series_document.css('.fr-series-detail > ul:not([data-fr-i18n-block="en"]) > li').length
    english_count = series_document.css('.fr-series-detail > ul[data-fr-i18n-block="en"] > li').length
    english_count = primary_count if english_count.zero?
    count = row.at_css(".fr-archive-rail__count")
    unless count&.text == primary_count.to_s && count["data-fr-i18n-zh"] == primary_count.to_s && count["data-fr-i18n-en"] == english_count.to_s
      add_error(errors, posts_file, "sidebar count differs from series article list: #{href}")
    end
  end
else
  add_error(errors, posts_file, "posts page was not generated")
end

if errors.any?
  warn "Generated HTML audit failed with #{errors.length} error(s):"
  errors.first(MAX_REPORTED_ERRORS).each { |error| warn "- #{error}" }
  warn "...and #{errors.length - MAX_REPORTED_ERRORS} more." if errors.length > MAX_REPORTED_ERRORS
  exit 1
end

puts [
  "Generated HTML OK:",
  "#{stats[:html_files]} files,",
  "#{stats[:images]} images,",
  "#{stats[:images_without_dimensions]} dimension issues,",
  "#{stats[:images_without_loading]} loading issues,",
  "#{stats[:inline_script_bytes]} inline script bytes."
].join(" ")
