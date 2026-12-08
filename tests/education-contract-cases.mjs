export const videoId = 'aB3dE5fG7hI';
export const videoUrl = `https://youtu.be/${videoId}`;
export const formUrl = 'https://forms.gle/TestCase619';

export function sampleUnit(version = 1, count = 4, unitId = 'S01') {
  return {
    schemaVersion: version, unitId, title: '\ufeff  合成測試 🧪 　', googleFormUrl: ` ${formUrl} `,
    questions: Array.from({ length: count }, (_, i) => ({
      id: `Q0${i + 1}`, title: '　合成題目　', prompt: ' synthetic\n 文本  ',
      questionVideoUrl: `\t${videoUrl}\n`, explanationVideoUrl: videoUrl,
      options: [' first ', ' 第二 ', ' third ', ' fourth '].slice(0, version === 2 && i % 2 === 0 ? 3 : 4),
      ...(version === 1 ? { correctOption: 'B' } : { correctOptions: ['C', 'A'] }),
      explanationText: '\ufeff ',
    })),
  };
}

const videoProbe = (suffix) => [`video ${suffix}`, 'unit', (() => {
  const raw = sampleUnit();
  raw.questions[0].questionVideoUrl = suffix;
  return raw;
})(), 'S01'];
const formProbe = (suffix) => [`form ${suffix}`, 'unit', { ...sampleUnit(), googleFormUrl: suffix }, 'S01'];

export const videoCases = [
  [true, videoUrl], [true, `https://youtube.com/watch?v=${videoId}`],
  [true, `https://www.youtube.com/watch?t=3&v=${videoId}&si=a%20b#view-1`],
  [true, `https://youtu.be/${videoId}?t=&a=/b~+&V=a#t=12`],
  [true, `https://youtube.com/watch?V=other&v=${videoId}&v1=2`],
  [true, `\ufeff ${videoUrl}　`],
  [false, `https://youtu.be/${videoId}?v=a`], [false, `https://youtu.be/${videoId}?`],
  [false, `https://youtu.be/${videoId}#`], [false, `https://youtu.be/${videoId}#a/b`],
  [false, `https://youtu.be/${videoId}/`], [false, `https://youtu.be/${videoId}?t=%ab%`],
  [false, `https://youtu.be/${videoId}?a=b=c`], [false, `https://youtu.be/${videoId}?t=1&&si=a`],
  [false, `https://youtu.be/${videoId}?%76=${videoId}`], [false, `https://youtu.be/${videoId}?q=a b`],
  [false, `https://youtube.com/watch?v=${videoId}&v=${videoId}`],
  [false, `https://youtube.com/watch?V=${videoId}`], [false, `https://youtube.com/watch?t=3`],
  [false, `https://m.youtube.com/watch?v=${videoId}`], [false, `https://youtube.com/shorts/${videoId}`],
  [false, `https://youtube.com/embed/${videoId}`], [false, `https://youtube.com:443/watch?v=${videoId}`],
  [false, `https://example.org@youtu.be/${videoId}`], [false, `https://youtu.be.invalid/${videoId}`],
  [false, `https://YOUTU.BE/${videoId}`], [false, `http://youtu.be/${videoId}`],
  [false, 'https://youtu.be/aB3dE5fG7h'], [false, 'https://youtu.be/aB3dE5fG7hII'],
  [false, 'https://youtu.be/xXxXxXxXxXx'], [false, 'https://youtu.be/YYYYYYYYYYY?t=3'],
  [false, 'https://youtu.be/ZZZZZZZZZZZ#t=3'], [false, 'https://youtu.be/00000000000'],
  [false, 'https://youtu.be/___________'], [false, 'https://youtu.be/-----------'],
];

export const formCases = [
  [true, formUrl], [true, 'https://forms.gle/XXy_19?open=&q=%2f#v=1'],
  [true, 'https://docs.google.com/forms/d/FormA123/edit'],
  [true, 'https://docs.google.com/forms/d/e/FormA123/viewform'],
  [true, 'https://docs.google.com/forms/u/12/d/e/FormA123/viewform?pli=1#screen'],
  [true, 'https://docs.google.com/forms/u/0/d/FormA123/edit'],
  [true, 'https://forms.gle/form_id'], [true, 'https://forms.gle/placeholder19'],
  [false, 'https://forms.gle/pLaCeHoLdEr'], [false, 'https://forms.gle/EXAMPLE'], [false, 'https://forms.gle/FORM_ID'],
  [false, 'https://forms.gle/YOUR_FORM_ID'], [false, 'https://forms.gle/x'], [false, 'https://forms.gle/Zz'],
  [false, 'https://forms.gle/0000'], [false, 'https://forms.gle/____'], [false, 'https://forms.gle/----'],
  [false, 'https://forms.gle/real-123#'], [false, 'https://forms.gle/real-123?x=%Q1'],
  [false, 'https://forms.gle/real-123?x'], [false, 'https://forms.gle/real-123/'],
  [false, 'https://docs.google.com/forms/u/me/d/real-123/viewform'],
  [false, 'https://docs.google.com/forms/d/real-123'],
  [false, 'https://docs.google.com/forms/d/real-123/formResponse'],
  [false, 'https://forms.gle.fake/real-123'], [false, 'https://docs.google.com:443/forms/d/real-123/viewform'],
];

function altered(name, update, version = 1) {
  const unit = sampleUnit(version);
  update(unit);
  return [name, 'unit', unit, 'S01'];
}

const manifest = { schemaVersion: 1, units: [{ unitId: 'S12', title: '　後段　', file: 'S12.json' }, { unitId: 'S01', title: ' first ', file: 'S01.json' }] };
export const contractCases = [
  ['four-question v1', 'unit', sampleUnit(), 'S01'],
  ['five-question v1', 'unit', sampleUnit(1, 5), 'S01'],
  ['four-question v2', 'unit', sampleUnit(2), 'S01'],
  ['five-question v2', 'unit', sampleUnit(2, 5, 'S12'), 'S12'],
  ['filename mismatch', 'unit', sampleUnit(), 'S02'],
  ['empty allowlist', 'manifest', { schemaVersion: 1, units: [] }],
  ['mixed allowlist order', 'manifest', manifest],
  ['duplicate allowlist ID', 'manifest', { ...manifest, units: [manifest.units[0], manifest.units[0]] }],
  ['nested filename', 'manifest', { ...manifest, units: [{ ...manifest.units[0], file: 'other/S12.json' }] }],
  ['unapproved allowPlay field', 'manifest', { ...manifest, units: [{ ...manifest.units[0], allowPlay: true }] }],
  ['manifest boolean version', 'manifest', { schemaVersion: true, units: [] }],
  ['manifest missing units', 'manifest', { schemaVersion: 1 }],
  altered('string version', (unit) => { unit.schemaVersion = '1'; }),
  altered('unrecognized version', (unit) => { unit.schemaVersion = 3; }),
  altered('mixed fields', (unit) => { unit.questions[0].correctOptions = ['B']; }),
  altered('unknown unit property', (unit) => { unit.localizedTitle = 'no'; }),
  altered('required URL absent', (unit) => { delete unit.questions[0].explanationVideoUrl; }),
  altered('three questions', (unit) => { unit.questions.pop(); }),
  altered('question order mismatch', (unit) => { unit.questions.reverse(); }),
  altered('literal question ID', (unit) => { unit.questions[0].id += ' '; }),
  altered('optional null', (unit) => { unit.questions[0].title = null; }),
  altered('optional fields omitted', (unit) => { delete unit.questions[0].title; delete unit.questions[0].prompt; delete unit.questions[0].explanationText; }),
  altered('blank option', (unit) => { unit.questions[0].options[1] = '　'; }),
  altered('v1 wrong option count', (unit) => { unit.questions[0].options.pop(); }),
  altered('v1 lowercase label', (unit) => { unit.questions[0].correctOption = 'b'; }),
  altered('v2 absent D', (unit) => { unit.questions[0].correctOptions.push('D'); }, 2),
  altered('v2 array repeated', (unit) => { unit.questions[1].correctOptions.push('C'); }, 2),
  altered('v2 four-option D', (unit) => { unit.questions[1].correctOptions = ['D']; }, 2),
  altered('v2 empty accepted set', (unit) => { unit.questions[0].correctOptions = []; }, 2),
  altered('unsupported unit identifier', (unit) => { unit.unitId = 'S13'; }),
  altered('literal unit ID', (unit) => { unit.unitId = 'S01\n'; }),
  ...videoCases.map(([, url]) => videoProbe(url)),
  ...formCases.map(([, url]) => formProbe(url)),
];
