// Short reference forms for dictionary cards outside the historical inflection cache.
const pairs = text => Object.fromEntries(text.trim().split(/\s+/u).map(row=>row.split('=')));
const korean = pairs(`
이다=이에요/예요 있다=있어요 않다=않아요 되다=돼요 없다=없어요 주다=줘요 말다=말아요 알다=알아요 싶다=싶어요 지다=져요 들다=들어요 살다=살아요 나다=나요 받다=받아요 두다=둬요 사다=사요 보이다=보여요 자다=자요 죽다=죽어요 찾다=찾아요 가지다=가져요 쓰다=써요 만들다=만들어요 내다=내요 듣다=들어요 보내다=보내요 타다=타요 만나다=만나요 드리다=드려요 일어나다=일어나요 배우다=배워요 열다=열어요 읽다=읽어요 입다=입어요 들어가다=들어가요 부르다=불러요 기다리다=기다려요 다니다=다녀요 걸리다=걸려요 갖다=가져요 놓다=놓아요 믿다=믿어요 알리다=알려요 돕다=도와요 떠나다=떠나요 느끼다=느껴요 나오다=나와요 돌아가다=돌아가요 앉다=앉아요 마시다=마셔요 서다=서요 웃다=웃어요 놀다=놀아요 묻다=물어요 걷다=걸어요 도와주다=도와줘요 끝나다=끝나요`);
const japanese=pairs(`くださる=ください 分かる=分かり なさる=なさい 会う=会い かかる=かかり 書く=書き 待つ=待ち 飲む=飲み 忘れる=忘れ 呼ぶ=呼び 帰る=帰り 生きる=生き 住む=住み 歩く=歩き 戻る=戻り 送る=送り 探す=探し 降る=降り 働く=働き 見つける=見つけ 立つ=立ち 守る=守り 起きる=起き 起こる=起こり 頼む=頼み 置く=置き 開ける=開け 座る=座り 迎える=迎え 乗る=乗り 引く=引き 眠る=眠り 遊ぶ=遊び 泣く=泣き 笑う=笑い 寝る=寝 走る=走り 学ぶ=学び 着く=着き 落ちる=落ち 教える=教え 閉じる=閉じ 聞こえる=聞こえ 手伝う=手伝い 洗う=洗い`);
const forms={
  en:pairs('catch=caught/caught finish=finished/finished lie=lay/lain smoke=smoked/smoked surprise=surprised/surprised hurry=hurried/hurried lend=lent/lent'),
  es:pairs('deber=debe/deben gustar=gusta/gustan preguntar=pregunta/preguntan acabar=acaba/acaban terminar=termina/terminan dormir=duerme/duermen caer=cae/caen morir=muere/mueren ocupar=ocupa/ocupan olvidar=olvida/olvidan traer=trae/traen oír=oye/oyen costar=cuesta/cuestan soler=suele/suelen viajar=viaja/viajan preferir=prefiere/prefieren levantar=levanta/levantan visitar=visita/visitan conducir=conduce/conducen llover=llueve/llueven reír=ríe/ríen'),
  fr:pairs('déjeuner=déjeune/déjeunent fumer=fume/fument nager=nage/nagent rencontrer=rencontre/rencontrent plaire=plaît/plaisent préférer=préfère/préfèrent adorer=adore/adorent'),
  ru:pairs('смочь=смог/смогла давать=давал/давала нравиться=нравился/нравилась следовать=следовал/следовала прийтись=пришёлся/пришлась спросить=спросил/спросила умереть=умер/умерла учиться=учился/училась ходить=ходил/ходила слышать=слышал/слышала вставать=вставал/вставала')
};
const labels={
  en:[['过去式','Past'],['过去分词','Past participle']],
  es:['él / ella','ellos / ellas'],fr:['il / elle','ils / elles'],
  ru:[['过去·阳性','Past m.'],['过去·阴性','Past f.']],
  ko:[['礼貌体','Polite'],['礼貌体过去','Polite past']],
  ja:[['礼貌体','Polite'],['礼貌体过去','Polite past']],
  hi:[['习惯体·阳性','Habitual m.'],['习惯体·阴性','Habitual f.']],
  id:[['肯定','Positive'],['否定','Negative']]
};
export function commonForms(lang,lemma){
  let values=forms[lang]?.[lemma]?.split('/');
  if(lang==='en'&&lemma==='lie') values=['lay / lied','lain / lied'];
  if(lang==='ja'&&japanese[lemma]) values=['ます','ました'].map(s=>japanese[lemma]+s);
  if(lang==='ko'){
    const polite=korean[lemma]??(lemma==='보여주다'?'보여줘요':lemma.endsWith('하다')?lemma.slice(0,-2)+'해요':null);
    if(lemma==='이다')values=['이에요 / 예요','이었어요 / 였어요'];
    else if(polite)values=[polite,polite.slice(0,-2)+String.fromCharCode(polite.charCodeAt(polite.length-2)+20)+'어요'];
  }
  if(lang==='hi'){
    if(lemma==='चाहिए')return [[['单数','Singular'],['复数','Plural']],['चाहिए','चाहिएँ']];
    if(lemma.endsWith('ना'))values=['ता','ती'].map(s=>lemma.slice(0,-2)+s);
  }
  if(lang==='id')values=[lemma,'tidak '+lemma];
  return values?[labels[lang],values]:null;
}
