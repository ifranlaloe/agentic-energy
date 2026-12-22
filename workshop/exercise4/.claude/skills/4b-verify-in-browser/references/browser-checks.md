# Browser checks

Run each snippet with `browser_evaluate` on every page in scope, logged in as the demo customer, at the default 1280 by 800 viewport. Each one returns what it measured, so quote the numbers as evidence. An empty result list with a non-zero `checked` is a Pass.

## Touch targets

WCAG 2.5.8: at least 24 by 24 CSS pixels. A link inside a sentence is exempt, so an `inline: true` entry is not a failure. A smaller target also passes when a 24 px circle centred on it touches no other target, so look at its neighbours before you fail it. A control hidden visually is measured through its label. Run it a second time after `browser_resize` to 390 by 844, which shows the mobile menu button, then resize back to 1280 by 800.

```js
() => {
  const label = (el) => `${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') || el.textContent || el.name || '').trim().slice(0, 30)}"`
  const controls = [...document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=link], [tabindex]:not([tabindex="-1"])')].filter((el) => el.getClientRects().length)
  const tooSmall = controls.flatMap((el) => {
    const boxes = [el, ...(el.labels ?? [])].map((node) => node.getBoundingClientRect())
    const { width, height } = boxes.reduce((best, box) => (box.width * box.height > best.width * best.height ? box : best))
    return width < 24 || height < 24 ? [{ el: label(el), w: Math.round(width), h: Math.round(height), inline: getComputedStyle(el).display === 'inline' }] : []
  })
  return { checked: controls.length, tooSmall }
}
```

## Text contrast

WCAG 1.4.3: 4.5 to 1 for text, 3 to 1 for large text (24 px, or 18.66 px bold). The snippet composites every background layer up the tree and converts any CSS colour to sRGB. `unmeasurable` lists elements over a background image or gradient. Judge those from the design instead, and say so. Disabled controls are exempt.

```js
() => {
  const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  const rgba = (css) => {
    canvas.clearRect(0, 0, 1, 1)
    canvas.fillStyle = '#000'
    canvas.fillStyle = css
    canvas.fillRect(0, 0, 1, 1)
    const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data
    return [r, g, b, a / 255]
  }
  const over = ([r, g, b, a], [br, bg, bb]) => [r * a + br * (1 - a), g * a + bg * (1 - a), b * a + bb * (1 - a), 1]
  const backdrop = (el) => {
    const layers = []
    for (let node = el; node; node = node.parentElement) {
      const style = getComputedStyle(node)
      if (style.backgroundImage !== 'none') return null
      const layer = rgba(style.backgroundColor)
      layers.push(layer)
      if (layer[3] === 1) break
    }
    return layers.reduceRight((below, layer) => over(layer, below), [255, 255, 255, 1])
  }
  const luminance = ([r, g, b]) => {
    const linear = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
  }
  const label = (el) => `${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 30)}"`
  const textElements = [...document.body.querySelectorAll('*')].filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && el.getClientRects().length && getComputedStyle(el).visibility === 'visible' && !el.closest(':disabled'))
  const unmeasurable = []
  const failing = []
  textElements.forEach((el) => {
    const style = getComputedStyle(el)
    const back = backdrop(el)
    if (!back) return unmeasurable.push(label(el))
    const [hi, lo] = [luminance(over(rgba(style.color), back)), luminance(back)].sort((x, y) => y - x)
    const ratio = (hi + 0.05) / (lo + 0.05)
    const size = parseFloat(style.fontSize)
    const need = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700) ? 3 : 4.5
    if (ratio < need) failing.push({ el: label(el), ratio: Number(ratio.toFixed(2)), need })
  })
  return { checked: textElements.length, failing, unmeasurable }
}
```

## Focus indicator

WCAG 2.4.7 and 2.4.11. Press Tab once with `browser_press_key` so the browser is in keyboard mode and `:focus-visible` applies, then run the snippet. It focuses every tabbable control and lists those with neither an outline nor a box shadow. Confirm one flagged control by reading its classes before you report a Fail, because a border or background change also counts.

```js
() => {
  const label = (el) => `${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') || el.textContent || el.name || '').trim().slice(0, 30)}"`
  const tabbable = [...document.querySelectorAll('a[href], button:not(:disabled), input:not([type=hidden]):not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])')].filter((el) => el.getClientRects().length)
  const noIndicator = tabbable.filter((el) => {
    el.focus()
    const style = getComputedStyle(el)
    return !(style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0) && style.boxShadow === 'none'
  })
  return { checked: tabbable.length, noIndicator: noIndicator.map(label) }
}
```

## Screenshots

Evidence for people. The numbers above stay the proof. On every route in scope, at 1280 by 800 and again at 390 by 844, once the page shows its data, call `browser_take_screenshot` with `fullPage: true` and this `filename`:

```
docs/playwright/<slug>-<route>-<width>.png
```

`<route>` is the path without slashes and `home` for `/`, so `/insights` at 390 wide is `docs/playwright/energy-insights-insights-390.png`. Take `/login` while logged out. On a re-check add `-round<n>`, such as `energy-insights-insights-390-round2.png`, so the earlier screenshots stay.

## Regression pass

After a fix, run the touch target, contrast and focus snippets and the console check once on every route in scope, at 1280 by 800 and at 390 by 844. No keyboard walk and no screenshots. It catches a fix that broke something that passed before, in a few calls per route.

## Keyboard only

Drive the main flow of each acceptance criterion that a customer can see, with `browser_press_key` and `browser_type` only, never `browser_click`. Tab to each control, type, press Enter or Space to activate. Pass when every step works and focus never gets trapped. Fail with the step that needed the mouse.

## Console and network

After each page, read `browser_console_messages` at level `error` and `browser_network_requests`. A console error or a failed request on a page in scope is a finding, unless the page is meant to answer 401 for an anonymous visitor.
