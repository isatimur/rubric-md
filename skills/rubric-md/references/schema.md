# Rubric Markdown

One rubric is one Markdown file: YAML front matter, a short task text, a `## Levels` section and a `## Criteria` section. The JSON Schema for the front matter is in [../schema.json](../schema.json).

## Front matter

| Field | Required | Limit or values | What it holds |
| --- | --- | --- | --- |
| `title` | yes | 120 characters | The assignment name. A `# Title` line works too. |
| `subtitle` | no | 160 characters | A short line under the title. |
| `course` | no | 80 characters | Course and school, above the title. |
| `teacher` | no | 80 characters | |
| `date` | no | 40 characters | Free text, such as `Autumn term`. |
| `lang` | no | language tag | Default `en`. Labels exist for `en`, `fr`, `es`, `de`, `pt`. `ar`, `he`, `fa`, `ur` set the page right to left. |
| `theme` | no | `academic`, `bright`, `critique`, `lab`, `forensics` | Default `academic`. See [themes.md](themes.md). |
| `paper` | no | `a4`, `letter` | Default `a4`. |
| `orientation` | no | `landscape`, `portrait` | Default `landscape`. Portrait stacks the levels under each criterion. |
| `mode` | no | `analytic`, `single-point` | Default `analytic`. |
| `scores` | no | file path | A `.csv`, `.yaml`, `.yml` or `.json` file, relative to the rubric. |
| `labels` | no | map | Override a printed word, such as `name: Nom`. |

Any other field is an error. Quote a value that holds a colon: `title: "Essay: draft two"`.

## Body

Text before the first `##` is the task. It may use paragraphs, `- ` lists, `**bold**`, `*italic*` and `` `code` ``.

### `## Levels`

One line per level: `- Name | points | optional note`. Points are one number (`4`) or a range (`0-1`). Ranges must not overlap. List the levels in the order you want them on the page. Two to six levels. The section may also be called `Niveaux`, `Niveles`, `Stufen` or `Níveis`.

### `## Criteria`

One `###` heading per criterion, up to twelve. The heading may end with a weight and a short id:

```markdown
### Thesis and argument (30%) {thesis}
```

- Weights are percent. Give every criterion one, or none. They must add up to 100. Without weights, every criterion counts the same.
- The id (`{thesis}`) is how a scores file names the criterion. Without one, the id is the title in lower case with dashes.

In analytic mode, write one bullet per level, in the form `- Level name: descriptor`. Every level needs one. Other lines under the heading become a small description of the criterion.

In single-point mode, write the standard in one or two lines or bullets. The page leaves space on each side for "areas for growth" and "evidence of exceeding".

### `## Notes`

Optional. A short note printed at the foot of the rubric.

## Scores

CSV, YAML or JSON. A score must fit one level's point range. A blank score means "not graded yet", and that student's total stays blank.

CSV has one row per student. Columns: `student` (or `name`), one column per criterion (by id or by title), and optionally `class`, `id` and `comment`. A semicolon works as the delimiter, with decimal commas.

```csv
student,class,thesis,evidence,comment
Amara Okafor,10B,4,3,"Strong counter-argument."
```

YAML or JSON is a list of students:

```yaml
- student: Noor Haddad
  class: 7C
  scores: {question: 3, method: 2}
  comment: A sharp question.
```

Each student gets the level reached on each criterion, the total, and the weighted percentage: the sum over criteria of weight times score divided by the top score. Print `node "ENGINE" template rubric.md` for a starting header.

## Printed words

`labels` can change any of: `criterion`, `weight`, `points`, `pts`, `name`, `date`, `class`, `score`, `total`, `weighted`, `comment`, `teacher`, `task`, `notes`, `student`, `average`, `highest`, `lowest`, `level`, `rubric`, `sheet`, `summary`, `distribution`, `growth`, `standard`, `exceeds`, `tick`, `mine`, `of`, `notGraded`, `students`, `checklist`.

All text is escaped. HTML in the file shows as text; it never runs.
