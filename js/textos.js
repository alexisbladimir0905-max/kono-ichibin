const h = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
const nf = (n) => Math.round(n).toLocaleString("ja-JP");
/** People, as an estimate: to the nearest ten from 100 up. */
const pf = (n) => nf(n >= 100 ? Math.round(n / 10) * 10 : n);
export { h, nf, pf };
export const T = {
  ja: {
    titulo: "この<em>一便</em>", doc: "この一便｜高知県のバスと病院への道", otro: "English",
    ayuda: "高知県の地図。四角ひとつが500メートル四方の区画です。矢印キーで動かし、プラスとマイナスで拡大縮小します。",
    lema: (n, v) => `高知県には、便が1本なくなるだけで、バスで病院へ行ってその日に帰れなくなる75歳以上の人が<b>約${v}人</b>います。支えているのは<b>${n}便</b>です。`,
    lemaM: (m, n, v) => `${m}には、便が1本なくなるだけで、バスで病院へ行ってその日に帰れなくなる75歳以上の人が<b>約${v}人</b>います。その通院を支えているのは<b>${n}便</b>です。`,
    sub: (f, t) => `${f}の時刻表で、県内を走る${t}便を1便ずつ止めて計算しました。時刻表の「分」か、地図の赤い四角を選んでください。`,
    lista: "頼る人の多い順", primera: "いちばん多くの人が頼る便", clavea: "見かた", zoom: ["拡大", "縮小", "県全体を見る"], cierra: "閉じる", usa: "頼っている便", bus: ["走っているバス", "なくなると困る便", "病院"],
    solo: (n) => n > 1 ? `<b>${n}便</b>に頼っています。どれか1便がなくなると、その日のうちに病院へ行って帰れません。` : `<b>1便</b>に頼っています。なくなると、その日のうちに病院へ行って帰れません。`,
    tabla: "なくなると困る便", hora: "時", dia1: "平日", lee: "大きい数字が発車の「分」、赤い数字がその便に頼る75歳以上の人数です。", todo: "県内すべて", per: (n) => `${n}人`, mas: "すべての便を見る", menos: "少なく表示", ninguno: "この市町村では、1便だけに頼る地域は見つかりませんでした。",
    vuelve: "一覧へ戻る", dep: (n, a) => `この一便に、75歳以上<b>約${n}人</b>が頼っています。`, depT: (n) => `全年齢では約${n}人です。`,
    ida: (sig, c) => sig ? `次に同じ区間を走るのは${sig}発。病院の受付（${c}まで）に間に合いません。` : `この日、同じ区間をこれより後に走る便はありません。`,
    vta: (ant) => ant ? `ひとつ前の便は${ant}発。診察が終わる前に出てしまいます。` : `この日、これより前に帰る便はありません。`,
    corta: "この便をなくしてみる", pon: "この便を元に戻す", zona: "頼っている地域のひとつ：",
    zonas: "行って帰れなくなる地域（75歳以上）", idea: "便を減らすときは、この一便を残すか、同じ時間帯に乗合タクシーを運行すると、通院の足が途切れません。", dia: "この地域の一日", sale: "家を出る", llega: "病院に着く", hos: "病院にいられる時間　", sal: "病院を出る", casa: "家に帰る", uno: "この便がないと、行って帰れません", bajar: "で降りる", res: "要予約の便", caminar: (m) => `歩いて約${m}分`,
    est: ["500メートル以内にバス停がありません。", "歩いて行ける距離に病院があります。", "行き方が2通り以上あります。どの1便がなくなっても、病院へ行って帰れます。", "バス停はありますが、その日のうちに病院へ行って帰れる便がありません。", "1便に頼っています。", "近くに駅があります。鉄道の時刻表は公開データにないため、集計に入れていません。"],
    perd: "なくした便のために、病院へ行って帰れなくなりました。", sigue: "なくした便がなくても、別の便で行けます。", gente: (n, v) => `このあたりに住む人は約${n}人、うち75歳以上は約${v}人です。`, menos1: "1人未満",
    cuenta: (k, v) => `${k}便をなくすと、75歳以上<b>約${v}人</b>が病院へ行って帰れなくなります`, nadie: (k) => `${k}便をなくしても、別の便で行って帰れます`, resta: "すべて元に戻す", calc: "計算しています",
    clave: ["1便だけに頼る", "行き方が2通り以上", "病院まで歩ける", "駅が近い（集計外）", "行って帰る便がない", "行って帰れなくなった"], play: "一日を走らせる", pausa: "止める",
    csv: "一覧をCSVで保存", como: "計算のしかたとデータ", cargando: "時刻表を読み込んでいます", error: "データを読み込めませんでした。ページを開き直してください。",
    metodo: (f) => `<h2>計算のしかた</h2>
<p>「バスで病院へ行き、診察を受け、その日のうちに家へ帰れるか」を、県内の500メートル四方ごとに調べています。</p>
<ul><li>6時以降に家を出て、8時30分から11時30分までに病院に着く</li><li>病院に90分以上いられる</li><li>18時までに家へ帰れる</li><li>家からバス停まで直線500から600メートル、病院からバス停まで400メートル以内。乗りかえには3分以上みて、300メートルまで歩く</li></ul>
<p>行って帰れる地域では、使った便を1便ずつ止めて、もう一度すべての経路を探します。ほかの行き方がなくなれば、その地域は「この一便」に頼っていると数えます。</p>
<h3>この数字に入っていないもの</h3>
<ul><li>JR四国と土佐くろしお鉄道。時刻表が公開データにないためです。駅から800メートル以内の地域は集計から外しましたが、駅までバスで行ける地域は残っているので、実際より多く数えている場合があります。</li><li>タクシー、家族の送迎、病院の送迎バス、電話で呼ぶ区域型の乗合タクシー。</li><li>病院ごとの受付時間と診療科。診療所は数えていません。</li><li>人口は2025年の推計値です。1人ひとりの住所ではありません。</li></ul>
<p>対象日は${f}（水曜日）です。曜日によって走る便は変わります。通院を決めるときは、必ずバス会社の最新の時刻表を確かめてください。</p>`,
    fuentes: (l) => `<h3>データ</h3><p>時刻表：<a href="https://gtfs-data.jp/">GTFSデータリポジトリ</a>（CC BY 4.0）を加工。${l}</p><p>病院：国土数値情報「医療機関データ」（令和2年）。人口：国土数値情報「500mメッシュ別将来推計人口」（令和6年推計）。駅：「鉄道データ」。境界：「行政区域データ」（以上、国土交通省、<a href="https://nlftp.mlit.go.jp/ksj/">国土数値情報</a>を加工して作成）。地形：<a href="https://maps.gsi.go.jp/development/ichiran.html">国土地理院の標高タイル</a>を加工。</p><p>このサイトはAIを使って作りました。交通事業者や自治体の公式サービスではありません。内容についての問い合わせは、事業者ではなく<a href="https://github.com/alexisbladimir0905-max">制作者</a>へお願いします。</p>`,
  },
  en: {
    titulo: "This <em>One</em> Bus", doc: "This One Bus: the way to hospital in Kochi, Japan", otro: "日本語",
    ayuda: "Map of Kochi Prefecture. Each square is 500 metres of settled land. Arrow keys move the map, plus and minus zoom.",
    lema: (n, v) => `In Kochi, Japan, <b>about ${v} people</b> aged 75 and over are one cancelled bus away from having no day trip to a hospital. They rely on <b>${n} trips</b>.`,
    lemaM: (m, n, v) => `In ${m}, <b>about ${v} people</b> aged 75 and over are one cancelled bus away from having no day trip to a hospital. They rely on <b>${n} trip${n === 1 ? "" : "s"}</b>.`,
    sub: (f, t) => `Worked out by stopping each of the prefecture's ${t} trips, one at a time, on the timetable of ${f}. Pick a minute in the timetable, or a red square on the map.`,
    lista: "Most people first", primera: "The trip most people depend on", clavea: "Key", zoom: ["Zoom in", "Zoom out", "See all of Kochi"], cierra: "Close", usa: "Trips it depends on", bus: ["Bus on the road", "Trip people depend on", "Hospital"],
    solo: (n) => n > 1 ? `Depends on <b>${n} trips</b>. If any one of them stops, nobody here can get to a hospital and back in a day.` : `Depends on <b>one trip</b>. If it stops, nobody here can get to a hospital and back in a day.`,
    tabla: "Trips people depend on", hora: "Hour", dia1: "Weekday", lee: "Large figures are the minute a bus leaves. Red figures are the people aged 75 and over who depend on it.", todo: "All of Kochi", per: (n) => `${n} people`, mas: "Show every trip", menos: "Show fewer", ninguno: "No area here depends on a single trip.",
    vuelve: "Back to the list", dep: (n) => `<b>About ${n} people</b> aged 75 and over depend on this one trip.`, depT: (n) => `About ${n} people of all ages.`,
    ida: (sig, c) => sig ? `The next one on this stretch leaves at ${sig}, too late for the hospital desk, which closes at ${c}.` : "Nothing runs on this stretch later that day.",
    vta: (ant) => ant ? `The one before leaves at ${ant}, before the visit is over.` : "Nothing goes home earlier that day.",
    corta: "See what happens without it", pon: "Put this trip back", zona: "One of the places that depend on it: ",
    zonas: "Who loses the day trip (75 and over)", idea: "If trips have to be cut, keeping this one, or running a shared taxi at the same hour, keeps the way to hospital open.", dia: "A day from here", sale: "Leave home", llega: "Reach the hospital", hos: "", sal: "Leave the hospital", casa: "Home", uno: "Without this trip, the day is impossible", bajar: "", res: "Book ahead", caminar: (m) => `about ${m} min on foot`,
    est: ["No bus stop within 500 metres.", "There is a hospital within walking distance.", "There is more than one way. Whichever trip stops, the day still works.", "There is a bus stop, but no way to go to a hospital and be back the same day.", "Depends on a single trip.", "There is a railway station nearby. Railway timetables are not open data, so this area is left out of the count."],
    perd: "Without the trips you removed, nobody here can get to a hospital and back.", sigue: "Another trip still makes the day possible.", gente: (n, v) => `About ${n} people live around here, ${v} of them 75 or over.`, menos1: "fewer than 1",
    cuenta: (k, v) => `Without ${k === 1 ? "this trip" : `these ${k} trips`}, <b>about ${v} people</b> aged 75 and over can no longer get to a hospital and back`, nadie: (k) => `Without ${k === 1 ? "this trip" : `these ${k} trips`}, everyone still has another way`, resta: "Put everything back", calc: "Working it out",
    clave: ["Depends on one trip", "More than one way", "Can walk to a hospital", "Station nearby (not counted)", "No round trip by bus", "Day trip lost"], play: "Run the day", pausa: "Pause",
    csv: "Save the list as CSV", como: "Method and data", cargando: "Reading the timetables", error: "The data could not be loaded. Please reload the page.",
    metodo: (f) => `<h2>How it is worked out</h2>
<p>For every 500 metre square in the prefecture, the question is whether someone can take a bus to a hospital, be seen, and be home the same day.</p>
<ul><li>Leave home after 6:00 and reach the hospital between 8:30 and 11:30</li><li>Have at least 90 minutes there</li><li>Be home by 18:00</li><li>The stop is within about 500 to 600 metres of home and 400 metres of the hospital. Changes allow at least 3 minutes and up to 300 metres on foot</li></ul>
<p>Where that day works, each trip it used is stopped in turn and every route is searched again. If no other way is left, the area depends on that one trip.</p>
<h3>What the numbers leave out</h3>
<ul><li>JR Shikoku and Tosa Kuroshio Railway, whose timetables are not open data. Areas within 800 metres of a station are not counted, but some counted areas may reach a station by bus, so the total may be too high.</li><li>Taxis, lifts from family, hospital shuttles and area-wide on-demand taxis.</li><li>Each hospital's own hours and departments. Clinics are not counted.</li><li>Population is an estimate for 2025, not real addresses.</li></ul>
<p>The day analysed is ${f}, a Wednesday. Other days have other trips. Before travelling, check the operator's own timetable.</p>`,
    fuentes: (l) => `<h3>Data</h3><p>Timetables: <a href="https://gtfs-data.jp/">GTFS Data Repository</a> (CC BY 4.0), processed. ${l}</p><p>Hospitals (2020), population by 500 m square (2024 estimate), railway stations and boundaries: processed from <a href="https://nlftp.mlit.go.jp/ksj/">National Land Numerical Information</a>, Ministry of Land, Infrastructure, Transport and Tourism. Relief: processed from the <a href="https://maps.gsi.go.jp/development/ichiran.html">elevation tiles</a> of the Geospatial Information Authority of Japan.</p><p>Made with AI tools. This is not an official service of any operator or local government. Please send questions to <a href="https://github.com/alexisbladimir0905-max">the author</a>, not to the operators.</p>`,
  },
};
