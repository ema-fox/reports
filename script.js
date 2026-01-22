const I = Immutable.fromJS;

function sum (xs) {
    return xs.reduce((a, b) => a + b, 0);
}

let country_codes = [
    ['AT', "Austria"],
    ['BR', "Brazil"],
    ['CH', "Switzerland"],
    ['DE', "Germany"],
    ['BE', "Belgium"],
    ['FI', "Finland"],
    ['FR', "France"],
    ['GB', "United Kingdom"],
    ['JP', "Japan"],
    ['NL', "The Netherlands"],
    ['NO', "Norway"],
    ['SE', "Sweden"],
    ['US', "United States of America"],
];

let ccode_to_cname = Object.fromEntries(country_codes);
let cname_to_ccode = Object.fromEntries(country_codes.map(([code, name]) => [name, code]));

function guess_country_code(payment) {
    return payment.country_code || cname_to_ccode[payment.country_name] || payment.country_name;
}

function guess_country_name(cc) {
    return ccode_to_cname[cc] || cc;
}

function parse_csv(csv) {
    let cells = csv.trim().split('\n').map(line => line.split(','));
    let keys = cells[0];
    let records = cells.slice(1).map(vals => Object.fromEntries(keys.map((k, i) => [k, vals[i]])));
    return records;
}

function process(csv) {
    let payments = parse_csv(csv);
    payments.forEach(payment => {
        if (payment.currency !== 'GBP') {
            let message = JSON.stringify(payment);
            alert(message);
            throw message;
        }
        payment.pence = 100 * (+payment.amount);
    });
    let by_country = Object.groupBy(payments, guess_country_code);
    let pence_by_country = Object.fromEntries(Object.entries(by_country).map(([c, ps]) =>
        [c, sum(ps.map(p => p.pence))]
    ));
    console.log(by_country);
    console.log(pence_by_country);

    document.querySelector('#app').replaceWith(element(I({
        tag: 'div',
        id: 'app',
        children: Immutable.List(Object.entries(pence_by_country)).sortBy(([cc, _]) => guess_country_name(cc)).toJS().map(([cc, pence]) => {
            let [poundstr, pencestr] = `${pence / 100}`.split('.');
            return {tag: 'div', children: [{tag: 'span', innerText: guess_country_name(cc)},
                                           {tag: 'span', innerText: "\u00A3"},
                                           {tag: 'span', className: 'number', innerText: poundstr},
                                           {tag: 'span', className: 'mantissa', innerText: pencestr ? '.' + pencestr : ''}]};
        })
    })));
}

async function process2(file_input) {
    if (file_input.files[0]) {
        process(await file_input.files[0].text());
    }
}

addEventListener('DOMContentLoaded', () => {
    process2(document.querySelector('input#file'));
    document.querySelector('input#file').addEventListener('change', async evt => {
        await process2(evt.target);
   });
});
