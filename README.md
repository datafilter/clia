#  clia

Command line arguments parser. Similar to [command-line-args](https://www.npmjs.com/package/command-line-args), [getopts](https://www.npmjs.com/package/getopts) and [nopt](https://www.npmjs.com/package/nopt), but quite smaller with less files and jokes.

Like the other parsers, clia follows the same syntax conventions documented in [design docs](https://github.com/datafilter/clia/blob/main/notes.md) with [lots of tests/examples here](
https://github.com/datafilter/clia/tree/main/tests). 


## usage

Example command line input:

```bash
node your-app.mjs hello -a -ab -d world
```

In `your-app.mjs` you get parsed command line arguments as follows:

```js
import parse from 'clia'

const conf = parse(process.argv.slice(2))

// conf is {
  // arguments before any options
  plain: [ 'hello' ], 
  // options saved in opt (eg. --a -bd)
  opt: { a: true, b: true, d: true }, 
  // arguments after options are tagged with the last option (eg -d world, or --d world)
  // argument --key=value also saved in args, eg --d=world
  args: { d: [ 'world' ] }, 
  // the first value of each args property, so that you can use arg.prop instead of args.prop[0]
  arg: { d: 'world' }, 
}
```

## alias

Pass an array of long names as the second argument. The first character of each name is its short form. For example, put this in `your-app.mjs`:

```js
import parse from 'clia'

const { arg, args } = parse(process.argv.slice(2), ['output'])
console.log(arg.output)
console.log(args.output)
```

Running `node your-app.mjs --output json -o yaml` prints `json` and `['json', 'yaml']`. Both names expose the same values in input order. Inline assignments populate `arg` and `args`. Flag occurrences also populate `opt`.

If two distinct names claim the same initial, clia reports an alias error and parses those options independently. Other aliases remain available.

## edge cases

Argument strings are preserved, including empty strings, whitespace, and newlines. Invalid inputs are reported in the optional `errors` array, and valid arguments are still parsed.

The first standalone `--` ends option parsing and argument tagging. All subsequent arguments go to `plain`, including another `--`.

Inline assignments split at the first `=`. For example, `--store=` sets `arg.store` to an empty string. A missing key, as in `--=pet`, reports an error and skips the token.

## example

An example of where clia is used to parse command line arguments, with "autocomplete" _(`Cli option not found. Did you mean ___`)_ can be found [here](https://github.com/datafilter/t3st/blob/main/bin/parse.js)



