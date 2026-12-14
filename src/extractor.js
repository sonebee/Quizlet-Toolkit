import Papa from 'papaparse';

export function importCards(text, delimiter = '\t', header = false) {
  if (text.trimStart().startsWith('%PDF-')) {
    throw Error('This file is a PDF. Convert it to TSV first.');
  }
  if (!['\t', ',', ';'].includes(delimiter)) throw Error('Invalid delimiter.');
  const { data, errors } = Papa.parse(text.replace(/^\uFEFF/, ''), {
    delimiter, skipEmptyLines: true, dynamicTyping: false,
  });
  if (errors.length) throw Error('Check the quotation marks in your file.');
  const rows = data.map((row, i) => {
    const fields = row.map(field => field.trim());
    if (fields.length !== 2 || fields.some(value => !value || value.includes('\uFFFD'))) {
      throw Error('Row ' + (i + 1) + ' needs exactly two nonempty UTF-8 fields.');
    }
    return fields;
  });
  if (header) rows.shift();
  if (!rows.length) throw Error('No cards found.');
  return rows;
}
