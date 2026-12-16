# Markdown cheat sheet

Everything on this page is plain text underneath. Open the file in any editor and you will see the few symbols that produce it.

## Text

| You write | You get |
| --- | --- |
| `**bold**` | **bold** |
| `*italic*` | *italic* |
| `~~struck~~` | ~~struck~~ |
| `` `code` `` | `code` |
| `[a link](https://example.com)` | [a link](https://example.com) |
| `==highlight==` | not standard; use `<mark>` |

## Headings

Start a line with one to six `#` signs. One `#` is the page title; use it once.

```md
# Title
## Section
### Sub-section
```

Sections numbered in the margin here come from `##` and `###`.

## Lists

```md
- Unordered item
- Another
  - Indented two spaces

1. First
2. Second

- [ ] A task
- [x] A finished task
```

## Quotes and callouts

A plain quote starts with `>`:

> Simple things should be simple, complex things should be possible.

GitHub-style callouts add a label on the first line:

```md
> [!TIP]
> Helpful advice.
```

> [!TIP]
> Helpful advice.

> [!IMPORTANT]
> Something the reader must not miss.

> [!WARNING]
> Something that could go wrong.

> [!CAUTION]
> Something that will go wrong.

## Code

Fence code with three backticks and name the language for colour:

```python
def greet(name: str) -> str:
    return f"Hello, {name}"
```

## Tables

```md
| Left | Right |
| :--- | ----: |
| a    |     1 |
```

## Math

Inline math sits between single dollar signs, like $a^2 + b^2 = c^2$. Display math uses double:

$$
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}
$$

## Diagrams

A code block named `mermaid` becomes a diagram:

```mermaid
sequenceDiagram
  You->>mdviewer: Drop a file
  mdviewer-->>You: A page worth reading
```

## Footnotes

Write a marker in the text[^note] and the note anywhere below.

[^note]: Like this one. It collects at the end of the page.
