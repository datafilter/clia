const parse = (token) => {

    if (token.startsWith('--')) {
        if (token === '--')
            return { arg: '--' }

        const option = token.slice(2)

        const equals = option.indexOf('=')

        if (equals === 0)
            return { error: `Missing assignment key: ${token}` }
        if (equals > 0)
            return { kv: { k: option.slice(0, equals), v: option.slice(equals + 1) } }

        return { opt: [option] }
    }

    if (token.startsWith('-') && token.length > 1) {
        const options = token.slice(1).split('')
        return { opt: options }
    }

    return { arg: token }
}

const combine_input = (inputs, errors) =>
    inputs.reduce((acc, next) => {

        const { opt, arg, kv, error } = acc.skip ? { arg: next } : parse(next)

        if (opt) {
            const options = opt.map(o => ({ [o]: true })).reduce((acc, next) => ({ ...acc, ...next }), {})
            return {
                tag: opt.length === 1 ? opt.at(0) : acc.tag,
                opt: { ...acc.opt, ...options },
                args: acc.args,
                plain: acc.plain
            }
        }
        if (arg !== undefined) {
            if (arg === '--' && !acc.skip) {
                acc.skip = true
                acc.tag = undefined
            } else if (acc.tag) {
                acc.args[acc.tag] = [...acc.args[acc.tag] ?? [], arg]
            }
            else acc.plain.push(arg)
        }
        if (kv) {
            const { k, v } = kv
            acc.args[k] = [...acc.args[k] ?? [], v]
        }

        if (error) errors.push(error)

        return acc
    }, {
        tag: undefined,
        skip: false,
        opt: {},
        args: {},
        plain: []
    })

const collect_alias_values = (parsed, aliases) => aliases
    .filter((alias) => parsed.hasOwnProperty(alias.at(0)))
    .reduce((acc, alias) => ({ ...{ [alias]: parsed[alias.at(0)] }, ...acc}), {})

const first_arg = (args) => Object.keys(args).reduce((acc, key) => {
    const [val] = args[key]
    const o = { [key]: val }
    return { ...o, ...acc }
}, {})

const validate_input = (args, alias) => {

    if (!Array.isArray(args) || !Array.isArray(alias))
        return { errors: [`Expected input to be array(s). Eg clia(process.argv.slice(2),['alias','names'])`] }

    const valid_strings = (input) => input
        .filter(a => typeof a === 'string')
        .filter(s => !s.includes('__proto__'))
        .filter(s => !s.includes('prototype'))

    const valid_args = valid_strings(args)
    const valid_alias = valid_strings(alias).map(s => s.trim()).filter(Boolean)

    const error_message = (inputs) => `One or more ${inputs} were excluded from parsing. Inputs should be ${inputs === 'aliases' ? 'non-empty ' : ''}strings which don't contain __proto__ or prototype.`

    const errors = [
        valid_args.length < args.length ? error_message('args') : '',
        valid_alias.length < alias.length ? error_message('aliases') : '']
        .filter(e => e.length)

    return { valid_args, valid_alias, errors }
}

export default (args = [], alias = []) => {

    const { valid_args = [], valid_alias = [], errors = [] } = validate_input(args, alias)

    const parsed = combine_input(valid_args, errors)

    const args_with_alias = {...parsed.args, ...collect_alias_values(parsed.args, valid_alias)}
    const opt_with_alias = {...parsed.opt, ...collect_alias_values(parsed.opt, valid_alias)}

    return {
        arg: first_arg(args_with_alias),
        args: args_with_alias,
        opt: opt_with_alias,
        plain: parsed.plain,
        ...(errors.length ? { errors } : {})
    }
}
