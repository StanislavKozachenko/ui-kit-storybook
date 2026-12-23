---
"ui-kit-storybook": patch
---

`import "ui-kit-storybook/styles.css"` больше не пропадает из production-сборки webpack: CSS-файлы отмечены в `sideEffects`.
