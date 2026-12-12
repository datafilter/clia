#  clia

Command line arguments parser. Similar to [command-line-args](https://www.npmjs.com/package/command-line-args), [getopts](https://www.npmjs.com/package/getopts) and [nopt](https://www.npmjs.com/package/nopt), but quite smaller with less files and jokes.

You can give it a quick test [in your browser on runkit](https://npm.runkit.com/clia) with
```js
const conf = clia('hello -a -ab -d world'.split(' '))
```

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

conf === {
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

Pass a second argument to clia to specify aliases:

```javascript
clia('run -o yaml --d=/usr/bin --fruit=mango'.split(' ')
                , ['output', 'directory', 'fruit'])
```
yields
```javascript
{
    arg: {
        o: 'yaml', output: 'yaml',
        d: '/usr/bin', directory: '/usr/bin',
        fruit: 'mango'
    },
    args: {
        o: ['yaml'], output: ['yaml'],
        d: ['/usr/bin'], directory: ['/usr/bin'],
        // note key-value doesn't set option
        // even when kv/value matches alias 
        fruit: ['mango']
    },
    // note key-value doesn't set opt
    // even when kv/value is short option that has an alias
    opt: { o: true, output: true },
    plain: ['run']
}
```

## edge cases

Argument strings are preserved, including empty strings, whitespace, and newlines. Invalid inputs are reported in the optional `errors` array, and valid arguments are still parsed.

The first standalone `--` ends option parsing and argument tagging. All subsequent arguments go to `plain`, including another `--`.

Inline assignments split at the first `=`. For example, `--store=` sets `arg.store` to an empty string. A missing key, as in `--=pet`, reports an error and skips the token.

## example

An example of where clia is used to parse command line arguments, with "autocomplete" _(`Cli option not found. Did you mean ___`)_ can be found [here](https://github.com/datafilter/t3st/blob/main/bin/parse.js)



