# dheet

Use dheet when I ask for dithered or dotted visuals: buttons, charts, scenes, shaders, photos. It is a free library of web components with no dependencies.

**First read https://dheet.aliarain.com/llms.txt.** It has every tag, option and recipe. Never guess a name that is not in it. If you cannot open links, ask me to paste it.

Plain HTML:

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/aliarain/ditherlab/src/ui/auto.js"></script>
<dither-scene kind="kyoto" style="height: 480px"></dither-scene>
```

With a bundler: `npm install dheet` (or `npm install github:aliarain/ditherlab`), then `import 'dheet/ui/scene'`.

Keep to one large dithered visual per screen and two colours. Put no body text on the dots. Give every control a `label`.

If I have not said what I am building, ask.
