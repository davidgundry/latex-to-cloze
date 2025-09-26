import nodePandoc from "node-pandoc"
import * as fs from 'fs';
 
const usage = `Usage: ${process.argv[1]} [--split] [infile] [outfolder] -- convert latex to quiz

Options:
  -h, --help    Show this help text
  -s, --split   Split`;

let split = false;
const args = process.argv.slice(2);

let done = false;
while (!done) {
  const arg = args.shift();
  switch (arg) {
    case '-h':
    case '--help':
      console.log(usage);
      process.exit(0);
      break;
    case '-s':
    case '--split':
      split = true;
      break;
    default:
      args.unshift(arg);
      if (args.length !== 2) {
        console.error(usage);
        process.exit(1);
      }
      done = true;
      break;
  }
  if (args.length === 0)
    done = false;
}

if (args.length !== 2) {
  console.error(usage);
  process.exit(1);
}

const [inFile, outFolder] = args;
const outFile = `${outFolder}/quiz.html`;

console.log(`Converting ${inFile} to quiz. Saving in ${outFolder}`);
if (split) {
    console.log("Splitting by section");
}

nodePandoc(inFile, `--number-sections --mathjax -f latex -t html -o ${outFile}`, callback);
    
function callback(err, result)
{
    if (err)
    {
        console.error('Error: ',err)
        return;
    }
    try
    {   
        let fileContents = fs.readFileSync(outFile, 'utf-8');
        fileContents = transform(fileContents);        

        if (split)
        {
            const footnotes = getFootnotes(fileContents);
            fileContents = stripFootnotes(fileContents);
            fileContents = stripTotalMarks(fileContents);
            const parts = fileContents.split("<h1 ");
            
            parts.forEach((part, i) => 
            {
                if (!part)
                    return;
                part = "<h1 "+part;
                part = addFootnotes(part, footnotes);
                const match = part.match(/<h1 data-number="([0-9]+)" id="([\w\-]+)">/);
                if (match)
                  fs.writeFile(`${outFolder}/${match[1]}-${match[2]}.html`, prefix(part), 'utf-8', () => {});
            });
        }
        else
            fs.writeFile(outFile, prefix(fileContents), 'utf-8', () => {});

    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }

    console.log("Conversion complete.");
}

function transform(fileContents: string) 
{
    return fileContents
        .replace(/<pre>/g, '')
        .replace(/<\/pre>/g, '')
        .replace(/<\/code>/g, '</div>')
        .replace(/<code>/g, '<div style="border-top: 2px solid orange; background-color: light-grey ">')
        .replace(/<div class="multicols">\n<p><span>[0-9]<\/span>/g, '<div class="multicols">\n<p>')
        .replace(/<span>[0-9]<\/span>/g, '');
}

function prefix(fileContents: string): string
{
    const mathJax = `<script src="https://polyfill.io/v3/polyfill.min.js?features=es6"></script><script id="MathJax-script" async src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"></script>`;
    return mathJax + fileContents;
}

function getFootnotes(file: string): {id: string, text: string, index: number}[]
{
  const matches = file.matchAll(/<li id="(fn[0-9]+)">[\s\S]*?<\/li>/g);
  const m = [...matches].map((m,i) => { return {id: m[1], text: m[0], index: i+1}});
  return m;
}

function stripTotalMarks(file: string): string
{
  const match = file.match(/<p>Total marks:<\/p>/);
  if (match)
      return file.substring(0, match.index) + file.substring(match.index + match[0].length);
  return file;
}

function stripFootnotes(file: string): string
{
  const match = file.match(/<aside id="footnotes"[\s\S]+<\/aside>/);
  if (match)
      return file.substring(0, match.index) + file.substring(match.index + match[0].length);
  return file;
}

function addFootnotes(part: string, footnotes: {id: string, text: string, index: number}[]): string
{
    let footnotesStr = `<aside id="footnotes" class="footnotes footnotes-end-of-document"role="doc-endnotes"><hr />`;

    let footnoteCount = 0;
    for (const match of part.matchAll(/href="#(fn[0-9]+)"/g))
    {
        const id = match[1];
        const footnote = footnotes.find(f => f.id === id);
        if (footnote)
        {
            footnotesStr += "<ol start="+footnote.index +">" + footnote.text + "</ol>"
            footnoteCount++;
        }
    }
    footnotesStr += "</aside>";
    if (footnoteCount > 0)
        return part + footnotesStr;
    return part;
}