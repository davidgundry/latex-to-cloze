# Latex to Cloze (Moodle)

This converts a Latex file into the HTML content for a Moodle Cloze question. [Cloze questions](https://docs.moodle.org/403/en/Embedded_Answers_(Cloze)_question_type) are written in html with custom markup for adding questions.

Install with `npm install`.

This includes `ts-node` as a dev dependency to make it easier to run the Typescript using `npx`.

Usage: `npx ts-node src/app.ts [--split] [infile] [outfolder]`

The `--split` option generates a separate output file for each section of the latex (delimited by Latex `\section` headings).

## Input Format

The input file should be a `.tex` file. 

See `template.tex` for an example file.

* `\md` - Moodle Description: Content will only be displayed in the quiz and not in the Latex-generated PDF
* `\mq` - Moodle Question: Enter the content of a Cloze question markup, without additional braces, e.g. `\mq{1:MULTICHOICE:~=true~false}`
* `\mqq` - Moodle Question (alternative): Shown only on Moodle. Include Cloze questions with braces, e.g. `\mqq{{1:SHORTANSWER:=a} \( \rightarrow \) {1:SHORTANSWER:=b}}`

## Output

Output HTML files are written to the out folder supplied. The output includes MathJax for rendering math.