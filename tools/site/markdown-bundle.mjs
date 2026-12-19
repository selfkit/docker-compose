// Rebuild in a temporary directory with the pinned packages in tools/site/README.md.
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js/lib/core'
import yaml from 'highlight.js/lib/languages/yaml'
import bash from 'highlight.js/lib/languages/bash'
import dockerfile from 'highlight.js/lib/languages/dockerfile'
import json from 'highlight.js/lib/languages/json'
import sql from 'highlight.js/lib/languages/sql'
import nginx from 'highlight.js/lib/languages/nginx'
import ini from 'highlight.js/lib/languages/ini'

for (const [name, language] of Object.entries({yaml, bash, dockerfile, json, sql, nginx, ini})) {
  hljs.registerLanguage(name, language)
}

export const md = new MarkdownIt({html:false, breaks:true}).disable('image')
md.validateLink = url => /^https?:\/\//i.test(url)
md.renderer.rules.link_open = (tokens, index, options, env, renderer) => {
  tokens[index].attrSet('rel','noopener noreferrer')
  tokens[index].attrSet('target','_blank')
  return renderer.renderToken(tokens, index, options)
}

export function highlight(text, language) {
  return hljs.getLanguage(language)
    ? hljs.highlight(text,{language,ignoreIllegals:true}).value
    : md.utils.escapeHtml(text)
}
