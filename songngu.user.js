// ==UserScript==
// @name         Đọc Song Ngữ
// @description  Hiện bản dịch Việt ngay trên trang tiếng Anh, Trung
// @version      1.1.0
// @updateURL    https://wavegiang-pj.github.io/Web-song-ngu/songngu.user.js
// @downloadURL  https://wavegiang-pj.github.io/Web-song-ngu/songngu.user.js
// @match        *://*/*
// @noframes
// @inject-into  content
// @grant        GM.xmlHttpRequest
// @grant        GM.getValue
// @grant        GM.setValue
// @connect      translate.googleapis.com
// @connect      clients5.google.com
// @connect      api.mymemory.translated.net
// ==/UserScript==
(() => {
const DATA={
 "en": {
  "g": [
   {
    "n": "too … to",
    "re": "\\btoo \\w+ (for \\w+ )?to \\w+",
    "m": "quá … đến nỗi không thể",
    "ex": "He is too young to drive.",
    "vi": "Cậu ấy còn quá nhỏ để lái xe."
   },
   {
    "n": "so … that",
    "re": "\\bso \\w+ that\\b",
    "m": "quá … đến mức",
    "ex": "It was so hot that we stayed in.",
    "vi": "Trời nóng đến mức chúng tôi ở trong nhà."
   },
   {
    "n": "enough to",
    "re": "\\benough (for \\w+ )?to \\w+",
    "m": "đủ … để",
    "ex": "She is old enough to vote.",
    "vi": "Cô ấy đủ tuổi bầu cử."
   },
   {
    "n": "not only … but also",
    "re": "\\bnot only\\b.+\\bbut\\b",
    "m": "không những … mà còn",
    "ex": "He is not only smart but also kind.",
    "vi": "Anh ấy không những thông minh mà còn tốt bụng."
   },
   {
    "n": "the more … the more",
    "re": "\\bthe (more|less|\\w+er)\\b.+, the (more|less|\\w+er)\\b",
    "m": "càng … càng",
    "ex": "The more you read, the more you know.",
    "vi": "Càng đọc nhiều càng biết nhiều."
   },
   {
    "n": "as … as",
    "re": "\\bas \\w+ as\\b",
    "m": "bằng, như",
    "ex": "She is as tall as me.",
    "vi": "Cô ấy cao bằng tôi."
   },
   {
    "n": "used to",
    "re": "\\bused to \\w+",
    "m": "đã từng (nay không còn)",
    "ex": "I used to smoke.",
    "vi": "Tôi từng hút thuốc."
   },
   {
    "n": "be going to",
    "re": "\\b(am|is|are|was|were|'m|'re) going to \\w+",
    "m": "sắp, định",
    "ex": "We are going to move.",
    "vi": "Chúng tôi sắp chuyển nhà."
   },
   {
    "n": "have/has been V-ing",
    "re": "\\b(have|has|had) been \\w+ing\\b",
    "m": "hiện tại/quá khứ hoàn thành tiếp diễn",
    "ex": "I have been waiting for an hour.",
    "vi": "Tôi đã đợi một tiếng rồi."
   },
   {
    "n": "Bị động (be + V3)",
    "re": "\\b(is|are|was|were|be|been|being) (\\w+ly )?(\\w+ed|made|done|given|taken|seen|known|found|built|written|held)\\b",
    "m": "câu bị động: được/bị",
    "ex": "The bridge was built in 1990.",
    "vi": "Cây cầu được xây năm 1990."
   },
   {
    "n": "Câu điều kiện (if)",
    "re": "\\bif\\b",
    "m": "nếu … thì",
    "ex": "If it rains, we will stay home.",
    "vi": "Nếu trời mưa, chúng tôi sẽ ở nhà."
   },
   {
    "n": "unless",
    "re": "\\bunless\\b",
    "m": "trừ khi",
    "ex": "Don't call unless it's urgent.",
    "vi": "Đừng gọi trừ khi gấp."
   },
   {
    "n": "although / even though",
    "re": "\\b(although|even though|though)\\b",
    "m": "mặc dù",
    "ex": "Although he was tired, he worked.",
    "vi": "Dù mệt anh ấy vẫn làm."
   },
   {
    "n": "despite / in spite of",
    "re": "\\b(despite|in spite of)\\b",
    "m": "bất chấp",
    "ex": "Despite the rain, we went out.",
    "vi": "Bất chấp mưa, chúng tôi vẫn đi."
   },
   {
    "n": "because of / due to",
    "re": "\\b(because of|due to|owing to)\\b",
    "m": "bởi vì (+ danh từ)",
    "ex": "The flight was late due to fog.",
    "vi": "Chuyến bay trễ do sương mù."
   },
   {
    "n": "in order to",
    "re": "\\b(in order to|so as to)\\b",
    "m": "để",
    "ex": "He left early in order to catch the bus.",
    "vi": "Anh ấy đi sớm để kịp xe buýt."
   },
   {
    "n": "would rather",
    "re": "\\b(would|'d) rather\\b",
    "m": "thà, thích … hơn",
    "ex": "I'd rather stay home.",
    "vi": "Tôi thích ở nhà hơn."
   },
   {
    "n": "had better",
    "re": "\\b(had|'d) better\\b",
    "m": "nên (cảnh báo)",
    "ex": "You had better hurry.",
    "vi": "Bạn nên nhanh lên."
   },
   {
    "n": "It takes … to",
    "re": "\\bit (takes|took|will take)\\b",
    "m": "mất (thời gian) để",
    "ex": "It takes an hour to get there.",
    "vi": "Mất một tiếng để đến đó."
   },
   {
    "n": "Mệnh đề quan hệ",
    "re": "\\b(who|which|whose|whom)\\b",
    "m": "người mà / cái mà",
    "ex": "The man who called is my uncle.",
    "vi": "Người đàn ông đã gọi là chú tôi."
   },
   {
    "n": "no sooner … than",
    "re": "\\bno sooner\\b",
    "m": "vừa mới … thì",
    "ex": "No sooner had I sat than the phone rang.",
    "vi": "Tôi vừa ngồi thì điện thoại reo."
   },
   {
    "n": "as soon as",
    "re": "\\bas soon as\\b",
    "m": "ngay khi",
    "ex": "Call me as soon as you arrive.",
    "vi": "Gọi tôi ngay khi bạn đến."
   }
  ],
  "i": [
   {
    "n": "break the ice",
    "m": "phá vỡ sự ngại ngùng",
    "ex": "A joke helped break the ice.",
    "vi": "Một câu đùa giúp bớt ngại."
   },
   {
    "n": "piece of cake",
    "m": "dễ như ăn bánh",
    "ex": "The test was a piece of cake.",
    "vi": "Bài kiểm tra dễ ợt."
   },
   {
    "n": "once in a blue moon",
    "m": "năm thì mười họa",
    "ex": "We eat out once in a blue moon.",
    "vi": "Chúng tôi hiếm khi ăn ngoài."
   },
   {
    "n": "under the weather",
    "m": "thấy không khỏe",
    "ex": "I'm feeling under the weather.",
    "vi": "Tôi thấy hơi mệt."
   },
   {
    "n": "hit the nail on the head",
    "m": "nói trúng phóc",
    "ex": "You hit the nail on the head.",
    "vi": "Bạn nói trúng phóc."
   },
   {
    "n": "cost an arm and a leg",
    "m": "đắt cắt cổ",
    "ex": "That car cost an arm and a leg.",
    "vi": "Xe đó đắt cắt cổ."
   },
   {
    "n": "let the cat out of the bag",
    "m": "để lộ bí mật",
    "ex": "He let the cat out of the bag.",
    "vi": "Anh ấy lỡ lộ bí mật."
   },
   {
    "n": "spill the beans",
    "m": "tiết lộ bí mật",
    "ex": "Don't spill the beans.",
    "vi": "Đừng tiết lộ nhé."
   },
   {
    "n": "the tip of the iceberg",
    "m": "phần nổi của tảng băng",
    "ex": "This is just the tip of the iceberg.",
    "vi": "Đây mới là phần nổi."
   },
   {
    "n": "call it a day",
    "m": "nghỉ tay, kết thúc công việc",
    "ex": "Let's call it a day.",
    "vi": "Hôm nay làm đến đây thôi."
   },
   {
    "n": "on the same page",
    "m": "hiểu giống nhau",
    "ex": "Let's get on the same page.",
    "vi": "Hãy thống nhất cách hiểu."
   },
   {
    "n": "bite the bullet",
    "m": "cắn răng chịu đựng",
    "ex": "I bit the bullet and paid.",
    "vi": "Tôi cắn răng trả tiền."
   },
   {
    "n": "better late than never",
    "m": "muộn còn hơn không",
    "ex": "He came, better late than never.",
    "vi": "Anh ấy đến, muộn còn hơn không."
   },
   {
    "n": "a blessing in disguise",
    "m": "trong cái rủi có cái may",
    "ex": "Losing that job was a blessing in disguise.",
    "vi": "Mất việc đó hóa ra lại may."
   },
   {
    "n": "in the long run",
    "m": "về lâu dài",
    "ex": "It saves money in the long run.",
    "vi": "Về lâu dài sẽ tiết kiệm."
   },
   {
    "n": "give up",
    "m": "từ bỏ",
    "ex": "Never give up.",
    "vi": "Đừng bao giờ bỏ cuộc."
   },
   {
    "n": "look forward to",
    "m": "mong chờ",
    "ex": "I look forward to seeing you.",
    "vi": "Tôi mong gặp bạn."
   },
   {
    "n": "carry out",
    "m": "tiến hành",
    "ex": "They carried out a survey.",
    "vi": "Họ tiến hành khảo sát."
   },
   {
    "n": "figure out",
    "m": "tìm ra, hiểu ra",
    "ex": "I can't figure out why.",
    "vi": "Tôi không hiểu tại sao."
   },
   {
    "n": "run out of",
    "m": "hết, cạn",
    "ex": "We ran out of milk.",
    "vi": "Chúng ta hết sữa rồi."
   },
   {
    "n": "put off",
    "m": "hoãn lại",
    "ex": "Don't put off your work.",
    "vi": "Đừng trì hoãn công việc."
   },
   {
    "n": "come up with",
    "m": "nảy ra (ý tưởng)",
    "ex": "She came up with a plan.",
    "vi": "Cô ấy nghĩ ra một kế hoạch."
   }
  ]
 },
 "zh-CN": {
  "g": [
   {
    "n": "虽然…但是",
    "re": "虽然.+(但是|但|可是|却)",
    "m": "tuy … nhưng",
    "ex": "虽然很累，但是我很高兴。",
    "vi": "Tuy mệt nhưng tôi rất vui."
   },
   {
    "n": "因为…所以",
    "re": "因为.+所以",
    "m": "vì … nên",
    "ex": "因为下雨，所以我没去。",
    "vi": "Vì mưa nên tôi không đi."
   },
   {
    "n": "不但…而且",
    "re": "(不但|不仅).+(而且|还|也)",
    "m": "không những … mà còn",
    "ex": "他不但会唱歌，而且会跳舞。",
    "vi": "Anh ấy không những biết hát mà còn biết nhảy."
   },
   {
    "n": "越…越",
    "re": "越.+越",
    "m": "càng … càng",
    "ex": "汉语越学越有意思。",
    "vi": "Tiếng Trung càng học càng thú vị."
   },
   {
    "n": "如果…就",
    "re": "(如果|要是|假如).+就",
    "m": "nếu … thì",
    "ex": "如果有时间，我就去。",
    "vi": "Nếu rảnh thì tôi đi."
   },
   {
    "n": "只要…就",
    "re": "只要.+就",
    "m": "chỉ cần … là",
    "ex": "只要努力，就能成功。",
    "vi": "Chỉ cần cố gắng là thành công."
   },
   {
    "n": "只有…才",
    "re": "只有.+才",
    "m": "chỉ có … mới",
    "ex": "只有多练习，才能说好。",
    "vi": "Chỉ có luyện nhiều mới nói tốt."
   },
   {
    "n": "一…就",
    "re": "一.{1,12}就",
    "m": "vừa … đã",
    "ex": "他一回家就睡觉。",
    "vi": "Anh ấy vừa về nhà đã ngủ."
   },
   {
    "n": "即使…也",
    "re": "(即使|就算|哪怕).+也",
    "m": "cho dù … cũng",
    "ex": "即使下雨，我也去。",
    "vi": "Dù mưa tôi cũng đi."
   },
   {
    "n": "无论…都",
    "re": "(无论|不管).+(都|也)",
    "m": "bất kể … đều",
    "ex": "无论多忙，他都锻炼。",
    "vi": "Dù bận mấy anh ấy cũng tập thể dục."
   },
   {
    "n": "既…又",
    "re": "既.+(又|也)",
    "m": "vừa … vừa",
    "ex": "这儿既便宜又干净。",
    "vi": "Chỗ này vừa rẻ vừa sạch."
   },
   {
    "n": "除了…以外",
    "re": "除了.+(以外|之外|都|还)",
    "m": "ngoài … ra",
    "ex": "除了英语以外，他还会法语。",
    "vi": "Ngoài tiếng Anh, anh ấy còn biết tiếng Pháp."
   },
   {
    "n": "把 (câu chữ 把)",
    "re": "把",
    "m": "đưa tân ngữ lên trước động từ",
    "ex": "请把门关上。",
    "vi": "Hãy đóng cửa lại."
   },
   {
    "n": "被 (bị động)",
    "re": "被",
    "m": "bị / được",
    "ex": "我的钱包被偷了。",
    "vi": "Ví của tôi bị trộm."
   },
   {
    "n": "是…的",
    "re": "是.+的[。！？]?$",
    "m": "nhấn mạnh thời gian, nơi chốn, cách thức",
    "ex": "我是坐飞机来的。",
    "vi": "Tôi đến bằng máy bay."
   },
   {
    "n": "连…都/也",
    "re": "连.+(都|也)",
    "m": "ngay cả … cũng",
    "ex": "连小孩子都知道。",
    "vi": "Ngay cả trẻ con cũng biết."
   },
   {
    "n": "对…来说",
    "re": "对.+来说",
    "m": "đối với … mà nói",
    "ex": "对我来说，汉语很难。",
    "vi": "Với tôi, tiếng Trung rất khó."
   },
   {
    "n": "为了",
    "re": "为了",
    "m": "để, vì",
    "ex": "为了健康，他戒烟了。",
    "vi": "Vì sức khỏe, anh ấy bỏ thuốc."
   },
   {
    "n": "一边…一边",
    "re": "一边.+一边",
    "m": "vừa … vừa (hành động)",
    "ex": "他一边吃饭一边看书。",
    "vi": "Anh ấy vừa ăn vừa đọc sách."
   },
   {
    "n": "先…然后",
    "re": "先.+(然后|再)",
    "m": "trước … sau đó",
    "ex": "先洗手，然后吃饭。",
    "vi": "Rửa tay trước rồi ăn."
   }
  ],
  "i": [
   {
    "n": "画蛇添足",
    "m": "vẽ rắn thêm chân: làm thừa hóa hỏng",
    "ex": "不用再改了，别画蛇添足。",
    "vi": "Đừng sửa nữa, kẻo thừa."
   },
   {
    "n": "守株待兔",
    "m": "ôm cây đợi thỏ",
    "ex": "做事不能守株待兔。",
    "vi": "Làm việc không thể ôm cây đợi thỏ."
   },
   {
    "n": "对牛弹琴",
    "m": "đàn gảy tai trâu",
    "ex": "跟他讲这个是对牛弹琴。",
    "vi": "Nói với anh ta như đàn gảy tai trâu."
   },
   {
    "n": "井底之蛙",
    "m": "ếch ngồi đáy giếng",
    "ex": "别做井底之蛙。",
    "vi": "Đừng làm ếch ngồi đáy giếng."
   },
   {
    "n": "一举两得",
    "m": "một công đôi việc",
    "ex": "骑车上班一举两得。",
    "vi": "Đạp xe đi làm một công đôi việc."
   },
   {
    "n": "半途而废",
    "m": "bỏ dở giữa chừng",
    "ex": "学习不能半途而废。",
    "vi": "Học không được bỏ giữa chừng."
   },
   {
    "n": "马到成功",
    "m": "mã đáo thành công",
    "ex": "祝你马到成功！",
    "vi": "Chúc bạn mã đáo thành công!"
   },
   {
    "n": "入乡随俗",
    "m": "nhập gia tùy tục",
    "ex": "到了国外要入乡随俗。",
    "vi": "Ra nước ngoài nên nhập gia tùy tục."
   },
   {
    "n": "自相矛盾",
    "m": "tự mâu thuẫn",
    "ex": "他的话自相矛盾。",
    "vi": "Lời anh ta tự mâu thuẫn."
   },
   {
    "n": "亡羊补牢",
    "m": "mất bò mới lo làm chuồng (vẫn chưa muộn)",
    "ex": "亡羊补牢，为时不晚。",
    "vi": "Sửa sai lúc này vẫn chưa muộn."
   },
   {
    "n": "全力以赴",
    "m": "dốc toàn lực",
    "ex": "我们要全力以赴。",
    "vi": "Chúng ta phải dốc toàn lực."
   },
   {
    "n": "实事求是",
    "m": "dựa trên sự thật",
    "ex": "做研究要实事求是。",
    "vi": "Nghiên cứu phải trung thực khách quan."
   },
   {
    "n": "供不应求",
    "m": "cung không đủ cầu",
    "ex": "新手机供不应求。",
    "vi": "Điện thoại mới cung không đủ cầu."
   },
   {
    "n": "络绎不绝",
    "m": "nườm nượp không dứt",
    "ex": "游客络绎不绝。",
    "vi": "Du khách nườm nượp."
   },
   {
    "n": "理所当然",
    "m": "lẽ đương nhiên",
    "ex": "帮助朋友是理所当然的。",
    "vi": "Giúp bạn là lẽ đương nhiên."
   }
  ]
 }
};

const getJson = url => new Promise((ok, fail) => GM.xmlHttpRequest({
  method: 'GET', url, timeout: 8000,
  onload: r => { try { if (r.status !== 200) throw new Error('mã ' + r.status); ok(JSON.parse(r.responseText)); } catch (e) { fail(e); } },
  onerror: () => fail(new Error('lỗi mạng')), ontimeout: () => fail(new Error('quá giờ'))
}));
const enc = o => new URLSearchParams(o).toString();
const providers = [
  async (q, sl, tl) => (await getJson('https://translate.googleapis.com/translate_a/single?' + enc({ client: 'gtx', sl, tl, dt: 't', q })))[0].map(x => x[0] || '').join(''),
  async (q, sl, tl) => { const j = await getJson('https://clients5.google.com/translate_a/t?' + enc({ client: 'dict-chrome-ex', sl, tl, q })); return Array.isArray(j[0]) ? j[0][0] : j[0]; },
  async (q, sl, tl) => {
    // MyMemory giới hạn 500 byte: 150 ký tự luôn nằm trong giới hạn
    let out = '';
    for (const c of q.match(/[\s\S]{1,150}(\s|$)|[\s\S]{1,150}/g)) {
      const j = await getJson('https://api.mymemory.translated.net/get?' + enc({ q: c, langpair: sl + '|' + tl }));
      if (Number(j.responseStatus) !== 200) throw new Error(j.responseDetails || 'hết lượt');
      out += j.responseData.translatedText + ' ';
    }
    return out.trim();
  }
];
let preferred = 0;
let reverseTo = 'en'; // đích khi trang là tiếng Việt
const VI = /[ăâđêôơư\u1ea0-\u1ef9]/gi;
function langOf(t) {
  if ((t.match(/[\u3400-\u9fff]/g) || []).length > t.length * 0.2) return 'zh-CN';
  const marks = (t.normalize('NFC').match(VI) || []).length;
  const viPage = document.documentElement.lang.toLowerCase().startsWith('vi');
  return marks > t.length * 0.04 || (viPage && /[à-ỹđ]/i.test(t)) ? 'vi' : 'en';
}
async function translate(q) {
  const sl = langOf(q), tl = sl === 'vi' ? reverseTo : 'vi';
  let last;
  for (let n = 0; n < providers.length; n++) {
    const i = (preferred + n) % providers.length;
    try { const r = await providers[i](q, sl, tl); if (r) { preferred = i; return r; } } catch (e) { last = e; }
  }
  throw last || new Error('không có kết quả');
}
const host = document.createElement('div');
const ui = host.attachShadow({ mode: 'closed' });
ui.innerHTML = `<style>
button,select{font:15px system-ui;border:0;border-radius:18px;padding:9px 13px;background:#0f766e;color:#fff;white-space:nowrap}
.box{position:fixed;z-index:2147483647;display:flex;gap:6px}
#fab{position:fixed;z-index:2147483647;width:48px;height:48px;padding:0;border-radius:50%;box-shadow:0 2px 8px #0006;touch-action:none;user-select:none;-webkit-user-select:none;opacity:.9}
#menu{flex-direction:column;background:#fff;border:2px solid #0f766e;border-radius:16px;padding:8px;box-shadow:0 4px 16px #0005}
#selbar{left:50%;transform:translateX(-50%);bottom:24px;box-shadow:0 2px 10px #0006;border-radius:20px}
#panel{position:fixed;left:8px;right:8px;bottom:8px;max-height:55vh;overflow:auto;background:#fff;color:#111;border:2px solid #0f766e;border-radius:14px;padding:12px;font:16px/1.5 system-ui;white-space:pre-wrap;z-index:2147483647}
[hidden]{display:none!important}
</style>
<button id="fab" aria-label="Menu song ngữ">文A</button>
<div id="menu" class="box" hidden>
  <button id="main">Bật song ngữ</button>
  <select id="rev" aria-label="Trang tiếng Việt dịch sang"><option value="en">Việt → Anh</option><option value="zh-CN">Việt → Trung</option></select>
  <button id="hide">Ẩn nút trên trang này</button>
</div>
<div id="selbar" class="box" hidden><button id="say">🔊 Đọc</button><button id="stop">⏹</button><button id="look">Tra</button></div>
<div id="panel" hidden><button id="psay">🔊 Đọc</button> <button id="x">Đóng</button><div id="text"></div></div>`;
document.documentElement.append(host);
const $ = id => ui.getElementById(id);

// Vị trí nút: kéo để di chuyển, chạm để mở hoặc đóng menu
let pos = { x: 1, y: 0.7 }; // tỉ lệ theo màn hình
function place() {
  const w = innerWidth, h = innerHeight;
  const x = 8 + pos.x * (w - 64), y = 8 + pos.y * (h - 64);
  Object.assign($('fab').style, { left: x + 'px', top: y + 'px' });
  const m = $('menu').style;
  m.left = pos.x > 0.5 ? 'auto' : x + 'px';
  m.right = pos.x > 0.5 ? (w - x - 48) + 'px' : 'auto';
  m.top = pos.y > 0.5 ? 'auto' : (y + 56) + 'px';
  m.bottom = pos.y > 0.5 ? (h - y + 8) + 'px' : 'auto';
}
let drag = null;
const clamp = v => Math.min(1, Math.max(0, v));
$('fab').onpointerdown = e => {
  e.preventDefault(); $('fab').setPointerCapture(e.pointerId);
  const r = $('fab').getBoundingClientRect();
  drag = { x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, moved: false };
};
$('fab').onpointermove = e => {
  if (!drag) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
  drag.moved = true; $('menu').hidden = true;
  pos = { x: clamp((e.clientX - drag.dx - 8) / (innerWidth - 64)), y: clamp((e.clientY - drag.dy - 8) / (innerHeight - 64)) };
  place();
};
$('fab').onpointerup = () => {
  if (!drag) return;
  if (drag.moved) GM.setValue('pos', pos); else $('menu').hidden = !$('menu').hidden;
  drag = null;
};
$('fab').onpointercancel = () => drag = null;
addEventListener('resize', place);
place();
(async () => {
  pos = await GM.getValue('pos', pos); place();
  reverseTo = await GM.getValue('reverseTo', 'en'); $('rev').value = reverseTo;
})();

const SEL = 'p,li,h1,h2,h3,h4,h5,h6,blockquote,figcaption,td,dt,dd';
let on = false, running = 0, observer, mutation, timer;
const queue = [], done = new WeakSet();
function pump() {
  while (on && running < 2 && queue.length) {
    const el = queue.shift(); running++;
    const text = el.innerText.replace(/\s+/g, ' ').trim().slice(0, 1200);
    const out = document.createElement('span');
    out.className = 'songngu-vi';
    out.style.cssText = 'display:block;color:#0d9488;font-size:.92em;font-weight:400;margin:2px 0';
    out.textContent = '…'; el.append(out);
    translate(text).then(v => out.textContent = v)
      .catch(e => { out.textContent = '⚠ ' + e.message; })
      .finally(() => { running--; pump(); });
  }
}
function scan() {
  for (const el of document.querySelectorAll(SEL)) {
    if (done.has(el) || el.querySelector(SEL) || el.closest('[contenteditable="true"]')) continue;
    const t = el.innerText || '';
    if (t.trim().length < 3 || !/\p{L}/u.test(t)) continue;
    done.add(el); observer.observe(el);
  }
}
function start() {
  on = true; $('main').textContent = 'Tắt song ngữ'; $('fab').style.background = '#b45309';
  observer = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) { observer.unobserve(e.target); queue.push(e.target); }
    pump();
  }, { rootMargin: '200px' });
  mutation = new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(scan, 800); });
  mutation.observe(document.body, { childList: true, subtree: true });
  scan();
}
// tải lại trạng thái gốc bằng cách gỡ các bản dịch đã chèn
function stop() {
  on = false; queue.length = 0; observer.disconnect(); mutation.disconnect(); clearTimeout(timer);
  document.querySelectorAll('.songngu-vi').forEach(x => { done.delete(x.parentElement); x.remove(); });
  document.querySelectorAll(SEL).forEach(x => done.delete(x));
  $('main').textContent = 'Bật song ngữ'; $('fab').style.background = ''; $('panel').hidden = true;
}
$('main').onclick = () => { on ? stop() : start(); $('menu').hidden = true; };
$('rev').onchange = () => {
  reverseTo = $('rev').value; GM.setValue('reverseTo', reverseTo);
  if (on) { stop(); start(); }
};
$('hide').onclick = () => { if (on) stop(); speechSynthesis.cancel(); host.remove(); };
$('x').onclick = () => $('panel').hidden = true;
let selected = '';
document.addEventListener('selectionchange', () => {
  const t = String(getSelection()).trim();
  $('selbar').hidden = !t;
  if (t) selected = t;
});
function speak(text) {
  speechSynthesis.cancel();
  // đọc từng câu để đoạn dài không bị ngắt giữa chừng
  for (const part of text.match(/[^.!?。！？\n]+[.!?。！？]*/g) || [text]) {
    const u = new SpeechSynthesisUtterance(part); u.lang = { en: 'en-US', vi: 'vi-VN', 'zh-CN': 'zh-CN' }[langOf(part)]; speechSynthesis.speak(u);
  }
}
// giữ vùng đang chọn khi chạm vào nút
$('selbar').onpointerdown = e => e.preventDefault();
$('say').onclick = () => speak(selected);
$('stop').onclick = () => speechSynthesis.cancel();
$('psay').onclick = () => speak(selected);
$('look').onclick = async () => {
  const q = selected.slice(0, 600), lang = langOf(q), low = q.toLowerCase(), d = DATA[lang];
  const hits = !d || q.length > 300 ? '' : [...d.i.filter(x => new RegExp(lang === 'en' ? '\\b' + x.n + '\\b' : x.n).test(low)),
    ...d.g.filter(x => new RegExp(x.re, 'i').test(low))]
    .map(x => `\n\n▸ ${x.n}: ${x.m}\n${x.ex}\n${x.vi}`).join('');
  $('panel').hidden = false; $('selbar').hidden = true; $('text').textContent = q + '\n…' + hits;
  getSelection().removeAllRanges();
  try { $('text').textContent = q + '\n→ ' + await translate(q) + hits; }
  catch (err) { $('text').textContent = q + '\n⚠ ' + err.message + hits; }
};
})();
