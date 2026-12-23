// 英文和日文的事先寫好的句子。[正式, 輕鬆, 搞笑]，節氣另外會加上同一季的共用句子。
// 玩笑的原則和中文一樣：只開天氣、食物、上班和自己的玩笑。
const F = 0, C = 1, H = 2;
const EN = {
  newyear: [["Wishing you good health, peace and success throughout the new year.", "As a new year begins, may it bring you steady progress and happy surprises."], ["Happy New Year! Hope this one is your best yet.", "New year, fresh start. Let's make it a good one!"], ["Happy New Year! My resolutions are the same as last year's, still in mint condition.", "New year, new me! Offer valid until tomorrow morning."]],
  chuxi: [["On this Lunar New Year's Eve, I wish you and your family a warm reunion and a peaceful evening.", "May tonight's reunion dinner bring your whole family together in good health."], ["Happy Lunar New Year's Eve! Enjoy the big family dinner.", "Eat well, stay up late and have a cozy night with everyone!"], ["Tonight's mission: finish the leftovers before they become next week's lunch.", "I plan to stay up until midnight. The sofa has other plans."]],
  chunjie: [["Wishing you prosperity, good health and happiness in the Lunar New Year.", "May the new lunar year bring peace to your home and success to your work."], ["Happy Lunar New Year! Wishing you luck all year long.", "Hope your holiday is full of good food and good company!"], ["Happy Lunar New Year! Calories are on holiday too, so please don't count them.", "May your luck be as endless as the snacks on the table!"]],
  yuanxiao: [["Wishing you and your family warmth and light this Lantern Festival.", "May the glow of the lanterns bring you peace and good fortune."], ["Happy Lantern Festival! Go enjoy the lights and some sweet rice balls.", "Hope your night is bright and your bowl is full!"], ["The lanterns handle the glowing. I'll handle the eating.", "Holiday season is officially over. Please hold my rice balls while I cry."]],
  duanwu: [["Wishing you good health and peace this Dragon Boat Festival.", "May this Dragon Boat Festival bring safety and happiness to you and your family."], ["Happy Dragon Boat Festival! Don't forget to grab a rice dumpling.", "Enjoy the races, the food and the day off!"], ["The rice dumplings are tightly wrapped. After three of them, so are my trousers.", "The dragon boats are racing. I am racing to the last dumpling."]],
  qixi: [["Wishing you a graceful Qixi Festival filled with warmth.", "May this Qixi bring you closer to the people you treasure."], ["Happy Qixi! Look up at the stars tonight.", "Hope your evening is a sweet one!"], ["The magpies are working overtime tonight. Please thank them.", "Traffic on the Milky Way is heavy. Romance may arrive slightly late."]],
  zhongqiu: [["Wishing you a full moon, a full table and a peaceful Mid-Autumn Festival.", "May this Mid-Autumn Festival bring you and your family together in good health."], ["Happy Mid-Autumn Festival! Enjoy the mooncakes and the moonlight.", "Hope you catch a beautiful moon tonight!"], ["The moon is getting rounder. After these mooncakes, so am I.", "The whole street smells like barbecue. So does my jacket."]],
  chongyang: [["On this Double Ninth Festival, I wish you lasting health and happiness.", "May the clear autumn days bring you peace and long life."], ["Happy Double Ninth! Great weather for a walk.", "Take it easy and enjoy the autumn air!"], ["A day for climbing mountains. I climbed the stairs, and that counts.", "The mountain is high, and I am lazy. Sending wishes from the bottom."]],
  mother: [["Thank you for all your love and care. Wishing you a joyful Mother's Day.", "Wishing you good health, happiness and a restful Mother's Day."], ["Happy Mother's Day! Today is all about you.", "Hope you get flowers, cake and a proper break!"], ["Notice: the question “What's for dinner?” is banned for the whole day.", "Happy Mother's Day! Even superheroes should send the cape to the cleaners."]],
  father: [["Thank you for your steady support. Wishing you a happy Father's Day.", "Wishing you good health and a relaxing Father's Day."], ["Happy Father's Day! Put your feet up today.", "Hope your day is full of good food and good rest!"], ["Happy Father's Day! The remote control is officially yours today.", "Today everyone must laugh at the dad jokes. It's the law."]],
  teacher: [["Thank you for your patience and guidance. Wishing you a happy Teachers' Day.", "Your teaching has made a lasting difference. With sincere gratitude today."], ["Happy Teachers' Day! Thank you for everything.", "Hope your day is easy and your class is lovely!"], ["Happy Teachers' Day! May every answer sheet be written in readable handwriting.", "Thank you for never giving up on me. Your patience deserves a world record."]],
  valentine: [["Wishing you a warm and lovely Valentine's Day.", "May today be filled with kindness and happy moments."], ["Happy Valentine's Day! Hope it's a sweet one.", "Treat yourself to something nice today!"], ["Love may or may not arrive, but chocolate goes on sale tomorrow.", "Roses fade and balloons shrink. Fried chicken understands you forever."]],
  labor: [["Thank you for your hard work. Wishing you a restful Labor Day.", "Your efforts are truly appreciated. Please enjoy a well-earned break."], ["Happy Labor Day! Time to switch off and relax.", "You've earned this day off. Enjoy it!"], ["Today's workload: turn over, stretch, lie back down.", "Progress report: zero tasks done. Target fully achieved."]],
  christmas: [["Wishing you a peaceful Christmas and a bright year ahead.", "May this Christmas bring warmth and joy to you and your family."], ["Merry Christmas! Hope your day is cozy and bright.", "Enjoy the lights, the food and the good company!"], ["I hung up my stocking. So far it contains one foot.", "Santa is out of stock this year, so please accept this message instead."]],
  dongzhi: [["Wishing you and your family warmth and good health this Winter Solstice.", "On the longest night of the year, may your home be full of warmth."], ["Happy Winter Solstice! Have a warm bowl of sweet rice balls.", "Longest night of the year, so sleep well and stay cozy!"], ["Longest night of the year: congratulations on the best sleeping day.", "They say each bowl of rice balls makes you a year older. I am now about two hundred."]],
  any: [["Wishing you good health and smooth days ahead.", "I hope this message finds you well, and that all goes as you wish.", "With sincere wishes for your continued happiness and success."], ["Just saying hi. Hope your day is going well!", "Sending some good vibes your way.", "Take care of yourself, and let's catch up soon!"], ["This message contains zero work content. Please read in peace.", "System notice: your good mood has been delivered. Please sign here.", "May your Wi-Fi be strong, your coffee stronger, and your meetings cancelled."]],
  birthday: [["Wishing you a very happy birthday, with good health and every success.", "On your birthday, may the year ahead bring you joy and fulfillment.", "Warmest birthday wishes to you. May all your plans go well."], ["Happy birthday! Hope your day is full of cake and fun.", "Another year, more good stories. Have a great one!", "Make a wish and make it a big one!"], ["Happy birthday! Age is only a number. The number of cake slices is what matters.", "Congratulations on another full lap around the sun. Miles can be redeemed for cake.", "Your gift is on its way. I just haven't decided which way."]],
  congrats: [["Congratulations on this wonderful achievement. It is very well deserved.", "I am delighted to hear your good news. Wishing you continued success.", "Please accept my warmest congratulations."], ["Congratulations! I'm so happy for you.", "You did it! Time to celebrate.", "Such great news. You really deserve this!"], ["Congratulations! May I have your autograph before the price goes up?", "I volunteer for the hardest part of the celebration: eating.", "Please give your acceptance speech in three seconds, then let's go eat."]],
  sunny: [["The weather is lovely today. Wishing you a bright and pleasant day.", "May the sunshine bring you energy and a good mood."], ["Beautiful sunshine today! Hope you get to go outside.", "Clear skies, good mood. Have a great day!"], ["The sun is doing its best today. Please go out and photosynthesize.", "It's so nice out that even the clouds took a day off."]],
  cloudy: [["The skies are grey today, but I hope your day is a bright one.", "Wishing you a calm and pleasant day despite the clouds."], ["A bit cloudy today. Hope something makes you smile!", "Grey sky, warm drink. Enjoy your day!"], ["The sun is online today, but its status says “Do not disturb”.", "All the clouds showed up today. It looks like a long meeting."]],
  windy: [["It is very windy today. Please take care when you go out.", "Strong winds are expected. Wishing you a safe journey."], ["It's really windy out there. Take care!", "Hold on to your hat and get home safe!"], ["Free hairstyling by nature today. No requests accepted.", "I took two steps forward and the wind returned one."]],
  cold: [["The temperature has dropped sharply. Please keep warm and take care.", "Cold weather has arrived. Wishing you warmth and good health."], ["It's freezing! Wear an extra layer today.", "Have something hot to drink and stay cozy!"], ["Negotiations with my blanket have failed. It refuses to let me go.", "Today's outfit is called “everything I own”."]],
  rain: [["Rain is expected today. Please take an umbrella and travel safely.", "The roads may be slippery, so please take care on your way."], ["It's raining, so don't forget your umbrella!", "Stay dry and take it slow out there!"], ["Bring an umbrella and it won't rain. Forget it and it will. That's physics.", "At this point I recommend commuting by boat."]],
  hot: [["It is very hot today. Please stay hydrated and avoid the midday sun.", "Wishing you a cool and comfortable day despite the heat."], ["So hot today! Drink plenty of water.", "Find some shade and grab something cold!"], ["The ice pop and I are both melting. I'm winning.", "It's an oven outside and a fridge inside. We are the leftovers."]],
};
const EN_TERM = {
  xiaohan: ["Minor Cold marks the deep of winter. Please keep warm.", "It's Minor Cold today. Time for thick socks!", "“Minor” Cold? My toes disagree."],
  dahan: ["Major Cold is the last solar term of winter. Wishing you warmth until spring.", "Major Cold today, so spring is almost here!", "It's so cold that the fridge feels cozy."],
  lichun: ["Spring begins today. May it bring you new energy.", "First day of spring! Hope good things start growing.", "Everything is sprouting today, including my to-do list."],
  yushui: ["Rain Water has arrived. May gentle rain bring a fruitful season.", "Rain Water today. Keep an umbrella handy!", "My laundry has been drying for three days. It's still very hydrated."],
  jingzhe: ["Spring thunder wakes the earth today. Wishing you fresh vitality.", "The insects are waking up. Hope you're feeling awake too!", "All of nature woke up today. I pressed snooze."],
  chunfen: ["Day and night are equal today. Wishing you balance and calm.", "Happy Spring Equinox! Enjoy the mild weather.", "Day and night are perfectly split. Now let's talk about your snacks."],
  qingming: ["At Qingming, wishing you peace and a safe journey.", "Safe travels this Qingming, and take it slow on the road.", "Holiday traffic tip: keep the snacks within reach."],
  guyu: ["Grain Rain nourishes the fields today. May your efforts bear fruit.", "Last solar term of spring. Enjoy it while it lasts!", "The umbrella is at the office, and the office umbrella is at home."],
  lixia: ["Summer begins today. Wishing you energy and good health.", "Hello, summer! Time for cold drinks.", "The air conditioner has been called up for active duty."],
  xiaoman: ["The grain is filling out. May your days be just full enough.", "Lesser Fullness today. A little is already plenty!", "A little fullness is fine, except on weekends. Then I want seconds."],
  mangzhong: ["A busy season for sowing. May your hard work be rewarded.", "Busy season! Remember to take a break.", "Farmers are busy planting. I'm busy finding the meeting link."],
  xiazhi: ["On the longest day of the year, may you be full of light.", "Happy Summer Solstice! Enjoy the long evening.", "The sun is working the longest shift of the year. Please clap."],
  xiaoshu: ["The heat is building. Please stay cool and rested.", "Minor Heat today. Drink lots of water!", "This is only the appetizer. Major Heat is warming up backstage."],
  dashu: ["Today marks the peak of summer heat. Please take good care.", "Hottest time of the year. Stay in the shade!", "Please store yourself in a cool, dry place away from sunlight."],
  liqiu: ["Autumn begins today. May it bring you a good harvest.", "Hello, autumn! Cooler days are on the way.", "Autumn has arrived on paper. The weather has not read the paper."],
  chushu: ["The summer heat is drawing to a close. Wishing you comfort.", "The heat is finally leaving. Hang in there!", "Summer said goodbye but is still chatting at the door."],
  bailu: ["Mornings are turning cool. Please take a light jacket.", "White Dew today. Mornings are getting chilly!", "Jacket on in the morning, carried at noon, lost by evening."],
  qiufen: ["Day and night are equal again. Wishing you calm and balance.", "Happy Autumn Equinox! Perfect weather for a walk.", "The day is split evenly today. Shall we do the same with the bill?"],
  hanlu: ["Cold Dew brings crisp air. Please keep warm.", "Cold Dew today. Time to dig out the long sleeves!", "Hot coffee or iced coffee? The hard season begins."],
  shuangjiang: ["The last solar term of autumn is here. Please take care in the cold.", "Frost's Descent today. Hot pot, anyone?", "My blanket has formally applied to return to work."],
  lidong: ["Winter begins today. Wishing you warmth and good health.", "Winter's here! Have something hot and hearty.", "From today, staying in bed is officially seasonal."],
  xiaoxue: ["Light Snow is here. May your home be warm.", "Light Snow today. Bundle up!", "No snow here. Please open the freezer for atmosphere."],
  daxue: ["Heavy Snow marks deeper winter. Please take good care.", "Heavy Snow today. Stay in and stay warm!", "I can't build a snowman, so I built a mountain of laundry."],
};
const EN_SEASON = [
  [["Wishing you a fresh and hopeful spring.", "As the seasons change, please take good care of your health."], ["Hope your spring is full of good things!", "Enjoy the flowers and the fresh air!"], ["Spring is here, and so is the pollen. Achoo! Best wishes.", "Even my houseplant looks more motivated than me."]],
  [["Wishing you a healthy and pleasant summer.", "As the days grow hot, please rest well and stay hydrated."], ["Stay cool and have a great summer!", "Cold drinks and shade. That's the plan!"], ["I'm not sweating. I'm recycling water.", "Five minutes outside, two hours of regret."]],
  [["Wishing you a calm and fruitful autumn.", "As the air turns cool, please look after yourself."], ["Enjoy the cool breeze and the clear skies!", "Hope your autumn is a cozy one!"], ["The weather is too nice for an office. I'd like to file a complaint.", "Half my plans for this year are still warming up."]],
  [["Wishing you a warm and healthy winter.", "As the cold sets in, please keep warm and rest well."], ["Wrap up warm and take care!", "Hot soup, warm blanket, good day!"], ["The blanket and I are in a serious relationship.", "I put one hand outside the blanket. It came straight back."]],
];
const EN_THEME = {
  '謝謝您': [["Thank you for your kind help. It is sincerely appreciated.", "I am very grateful for your support and guidance."], ["Thank you so much! You really helped me out.", "Thanks a million. I owe you one!"], ["Thank you! I'll repay you in monthly installments of snacks.", "You're glowing. Either you're a hero or the fridge is open."]],
  '辛苦了': [["Thank you for all your hard work. Please take some time to rest.", "Your dedication has not gone unnoticed. With sincere thanks."], ["You've worked so hard. Take a breather!", "Great job today. Go relax!"], ["Battery at 1%. Please connect yourself to the nearest sofa.", "You have exceeded today's recommended usage. Please shut down."]],
  '加油': [["I have every confidence in you. Wishing you success.", "May your preparation lead to an excellent result."], ["You've got this! I'm cheering for you.", "One step at a time. You can do it!"], ["You can do it! And if not, there's always hot pot.", "Sending energy. Please allow three seconds for delivery."]],
};

const JA = {
  newyear: [["謹んで新年のお慶びを申し上げます。皆様のご健康とご多幸をお祈りいたします。", "新しい年が、実り多き一年となりますようお祈り申し上げます。"], ["明けましておめでとう！今年もよろしくね。", "いい一年になりますように！"], ["今年の目標は去年と同じです。まだ新品なので。", "新年、新しい私！有効期限は明日の朝までです。"]],
  chuxi: [["旧暦の大みそかにあたり、ご家族皆様の団らんと安らかな夜をお祈りいたします。", "ご家族おそろいで、温かな年越しをお迎えください。"], ["今夜はごちそうを食べて、ゆっくりしてね！", "家族みんなで楽しい年越しを！"], ["今夜の任務は、ごちそうの完食。明日の任務も同じです。", "夜ふかしするつもりが、ソファに負けました。"]],
  chunjie: [["旧正月を迎え、皆様のご健康とご繁栄を心よりお祈り申し上げます。", "新しい春が、穏やかで実り多いものとなりますように。"], ["旧正月おめでとう！いいことがたくさんありますように。", "おいしいものを食べて、楽しいお正月を！"], ["お正月の間はカロリーも休業中です。数えないでください。", "お年玉の受付はこちらです。冗談です、たぶん。"]],
  yuanxiao: [["元宵節の灯りとともに、皆様に幸せが訪れますように。", "ご家族円満で、温かな元宵節をお過ごしください。"], ["ランタンがきれいな夜だね。よい元宵節を！", "あったかいお団子でほっこりしてね。"], ["光るのはランタンの仕事、食べるのは私の仕事です。", "お正月気分もこれで最終日。お団子で乗り切りましょう。"]],
  duanwu: [["端午節にあたり、皆様のご健康と平安をお祈りいたします。", "どうぞ健やかな端午節をお過ごしください。"], ["よい端午節を！ちまき、食べた？", "お休みを楽しんでね！"], ["ちまきのひもはきつめ。食べたあとのベルトもきつめ。", "ドラゴンボートは川で競争、私はちまきで競争です。"]],
  qixi: [["七夕の夜、皆様の願いが届きますようお祈りいたします。", "星空のもと、穏やかな夕べをお過ごしください。"], ["今夜は星が見えるといいね！", "すてきな七夕の夜を！"], ["カササギは今夜残業です。労ってあげてください。", "天の川は渋滞中。ロマンスは少し遅れて到着します。"]],
  zhongqiu: [["中秋の名月のもと、皆様のご健勝とご家族の団らんをお祈りいたします。", "美しい月とともに、穏やかな中秋をお過ごしください。"], ["よい中秋を！今夜は月を見上げてみてね。", "月餅を食べながら、のんびりしよう！"], ["月も丸い、月餅も丸い。そして私も丸くなる。", "街じゅうが焼肉の香り。私の上着も焼肉の香り。"]],
  chongyang: [["重陽の節句にあたり、末永いご健康とご長寿をお祈りいたします。", "澄んだ秋空のもと、健やかにお過ごしください。"], ["秋晴れの重陽、お散歩日和だね！", "菊のきれいな季節、ゆっくり過ごしてね。"], ["今日は山に登る日。階段を上ったので達成とします。", "山は高く、私は怠け者。ふもとから祝福を送ります。"]],
  mother: [["日頃の感謝を込めて、心より母の日のお祝いを申し上げます。", "いつも温かく見守ってくださり、ありがとうございます。"], ["母の日おめでとう！今日はゆっくりしてね。", "いつもありがとう。今日は主役だよ！"], ["本日、「ごはん何？」という質問は禁止です。", "スーパーヒーローも今日はお休み。マントは洗濯に出しましょう。"]],
  father: [["日頃の感謝を込めて、心より父の日のお祝いを申し上げます。", "いつも支えてくださり、ありがとうございます。どうぞご自愛ください。"], ["父の日おめでとう！今日はのんびりしてね。", "いつもありがとう。おいしいもの食べよう！"], ["本日、リモコンの所有権はすべてお父さんにあります。", "今日はダジャレに全員が笑う義務があります。"]],
  teacher: [["日頃のご指導に、心より感謝申し上げます。", "先生の教えは今も大切な支えです。どうぞご自愛ください。"], ["先生、いつもありがとうございます！", "すてきな一日になりますように！"], ["今日の答案が、すべて読める字で書かれていますように。", "あきらめずに教えてくださった忍耐力は、世界記録ものです。"]],
  valentine: [["温かな気持ちに包まれた一日となりますように。", "大切な方と、穏やかなひとときをお過ごしください。"], ["ハッピーバレンタイン！甘い一日を。", "自分へのごほうびチョコも忘れずに！"], ["恋の行方は分かりませんが、チョコは明日安くなります。", "花は枯れ、風船はしぼむ。唐揚げだけは裏切らない。"]],
  labor: [["日々のご尽力に敬意を表し、ゆっくりお休みになれますようお祈りいたします。", "いつもお仕事お疲れさまです。どうぞよい休日をお過ごしください。"], ["いつもお疲れさま！今日はゆっくりしてね。", "がんばった分、しっかり休もう！"], ["本日の業務：寝返り、のび、二度寝。以上です。", "進捗ゼロ。目標は百パーセント達成しました。"]],
  christmas: [["心温まるクリスマスと、輝かしい新年をお迎えください。", "ご家族皆様に、穏やかなクリスマスが訪れますように。"], ["メリークリスマス！楽しい一日を。", "ケーキとイルミネーションを楽しんでね！"], ["靴下をつるしました。今のところ中身は足だけです。", "サンタは欠品中のため、このメッセージで代用いたします。"]],
  dongzhi: [["冬至を迎え、皆様のご健康と温かな団らんをお祈りいたします。", "寒さ厳しき折、どうぞ暖かくしてお過ごしください。"], ["今日は冬至。あったかいお団子でほっとしてね。", "ゆず湯でぽかぽか、よい冬至を！"], ["一年で一番夜が長い日。つまり、最高の睡眠日和です。", "お団子を食べると一つ年を取るそうです。私はもう二百歳くらいです。"]],
  any: [["皆様のご健康とご多幸を、心よりお祈り申し上げます。", "穏やかで実り多い日々となりますよう、お祈りいたします。", "日頃のご厚情に感謝し、ますますのご発展をお祈りいたします。"], ["元気にしてる？いい一日になりますように！", "ちょっとごあいさつ。無理しないでね。", "また近いうちに、ゆっくり話そう！"], ["このメッセージに仕事の話は含まれません。安心してお読みください。", "ご機嫌をお届けしました。受け取りのサインをお願いします。", "Wi-Fiは強く、コーヒーは濃く、会議は中止になりますように。"]],
  birthday: [["お誕生日おめでとうございます。ご健康とご多幸を心よりお祈りいたします。", "新しい一年が、喜びに満ちたものとなりますように。", "お誕生日を心よりお祝い申し上げます。"], ["お誕生日おめでとう！最高の一日にしてね。", "すてきな一年になりますように！", "ケーキを食べて、いっぱい笑ってね！"], ["年齢はただの数字。大事なのはケーキの個数です。", "太陽の周りをまた一周、おめでとう！マイルはケーキと交換できます。", "プレゼントは今、向かっています。道はまだ決めていません。"]],
  congrats: [["このたびは誠におめでとうございます。心よりお祝い申し上げます。", "日頃のご努力が実を結ばれたこと、大変うれしく存じます。", "今後ますますのご活躍をお祈りいたします。"], ["おめでとう！自分のことみたいにうれしい！", "やったね！お祝いしよう！", "すごい！本当におめでとう。"], ["おめでとう！値上がりする前にサインをください。", "お祝いの一番大変な係、「食べる」を担当します。", "受賞スピーチを三秒でどうぞ。そのあとごはんに行きましょう。"]],
  sunny: [["気持ちのよい晴天です。どうぞ健やかな一日をお過ごしください。", "明るい日差しとともに、よい一日となりますように。"], ["いい天気！外に出てみない？", "青空で気分も上々、よい一日を！"], ["今日の太陽は本気です。ぜひ光合成をお楽しみください。", "天気がよすぎて、雲まで有給休暇を取ったようです。"]],
  cloudy: [["あいにくの曇り空ですが、穏やかな一日となりますように。", "すっきりしない空模様ですが、どうぞご自愛ください。"], ["今日はくもり。温かい飲み物でひと息ついてね。", "空はグレーでも、いいことありますように！"], ["太陽はオンラインですが、「取り込み中」と表示されています。", "雲が全員集合しています。長い会議になりそうです。"]],
  windy: [["風が強い一日です。お出かけの際は、どうぞお気をつけください。", "強風が予想されます。皆様の安全をお祈りいたします。"], ["風が強いから、気をつけてね！", "帽子を飛ばされないようにね！"], ["本日の髪型は自然におまかせです。指名はできません。", "二歩進んで、風に一歩返品されました。"]],
  cold: [["急に冷え込んでまいりました。どうぞ暖かくしてお過ごしください。", "寒さ厳しき折、くれぐれもご自愛ください。"], ["寒いね！もう一枚着てね。", "温かいものを飲んで、ぽかぽかでいてね。"], ["布団との交渉は決裂しました。放してくれません。", "今日のコーディネートのテーマは「全部」です。"]],
  rain: [["お足元の悪い中、どうぞお気をつけてお出かけください。", "雨の一日ですが、皆様の安全をお祈りいたします。"], ["雨だから、傘を忘れないでね！", "足元に気をつけて、ゆっくり行こう！"], ["傘を持てば降らず、忘れれば降る。宇宙の法則です。", "この雨なら、通勤は船をおすすめします。"]],
  hot: [["厳しい暑さが続いております。くれぐれもご自愛ください。", "水分をこまめに取り、涼しくお過ごしください。"], ["暑いね！水分しっかり取ってね。", "冷たいものを食べて、涼しく過ごそう！"], ["アイスと私、溶ける速さを競っています。私が優勢です。", "外はオーブン、中は冷蔵庫。私たちは温め直しのお弁当です。"]],
};
const JA_TERM = {
  xiaohan: ["小寒を迎え、寒さが本格的になりました。どうぞ暖かくお過ごしください。", "今日は小寒。あったかくしてね！", "「小」寒なのに、足先は大騒ぎです。"],
  dahan: ["大寒を迎えました。春までもう少し、どうぞご自愛ください。", "大寒だね。春はもうすぐだよ！", "寒すぎて、冷蔵庫の中が暖かく感じます。"],
  lichun: ["立春を迎え、皆様に新しい力が満ちますように。", "今日から春！いいことが芽を出しますように。", "すべてが芽吹く季節。私の仕事の山も芽吹いています。"],
  yushui: ["雨水の頃となりました。恵みの雨が実りを運びますように。", "今日は雨水。傘を持っておくと安心だよ。", "三日干した洗濯物、まだたっぷり潤っています。"],
  jingzhe: ["啓蟄を迎え、皆様に活力があふれますように。", "虫たちも起きる日。元気に過ごそう！", "生き物がみな目覚める日。私は二度寝しました。"],
  chunfen: ["昼と夜の長さが等しい春分の日、穏やかにお過ごしください。", "春分だね。過ごしやすい季節を楽しんで！", "昼と夜は半分こ。おやつも半分こでお願いします。"],
  qingming: ["清明の折、皆様の平安と道中のご無事をお祈りいたします。", "お出かけのときは、気をつけてゆっくりね。", "連休の渋滞対策：おやつは手の届く所に。"],
  guyu: ["穀雨の恵みとともに、日々の努力が実りますように。", "春の最後の節気。春を楽しんでね！", "傘は会社に、会社の傘は家にあります。"],
  lixia: ["立夏を迎え、皆様のご健康をお祈りいたします。", "今日から夏！冷たい飲み物の季節だね。", "エアコンのリモコンに出動要請が出ました。"],
  xiaoman: ["小満の頃、ほどよく満ち足りた日々となりますように。", "今日は小満。ちょっとの幸せで十分だね！", "何事もほどほどに。ただし、ごはんは大盛りで。"],
  mangzhong: ["芒種を迎え、皆様の努力が実を結びますように。", "忙しい時期だけど、休憩も忘れずにね。", "農家は田植えで大忙し。私は会議のリンク探しで大忙し。"],
  xiazhi: ["一年で最も昼の長い夏至、明るい一日となりますように。", "夏至だね。長い夕方を楽しんで！", "太陽は本日、年間最長の勤務です。拍手をお願いします。"],
  xiaoshu: ["小暑を迎え、暑さが増してまいりました。ご自愛ください。", "暑くなってきたね。水分を忘れずに！", "これは前菜です。大暑が舞台裏で準備運動中です。"],
  dashu: ["暑さの最も厳しい頃です。どうぞご自愛ください。", "今日は大暑。日陰でひと休みしてね。", "直射日光を避け、涼しい場所でご自身を保管してください。"],
  liqiu: ["立秋を迎え、実り多い季節となりますように。", "暦の上では秋。涼しくなるのが楽しみだね！", "秋が来たそうです。天気には連絡が届いていません。"],
  chushu: ["暑さも和らぐ頃となりました。穏やかにお過ごしください。", "暑さもあと少し。もうひとがんばり！", "夏は「帰る」と言いながら、まだ玄関で話しています。"],
  bailu: ["朝夕は涼しくなってまいりました。どうぞご自愛ください。", "朝が涼しくなったね。上着があると安心だよ。", "上着は朝に着て、昼に抱え、夜には行方不明です。"],
  qiufen: ["昼と夜の長さが等しい秋分の日、穏やかにお過ごしください。", "秋分だね。お散歩日和だよ！", "昼と夜はきっちり半分。お会計も半分でどうでしょう。"],
  hanlu: ["寒露を迎え、空気が澄んでまいりました。暖かくお過ごしください。", "長袖の出番だね。風邪ひかないでね！", "ホットかアイスか。悩ましい季節が始まりました。"],
  shuangjiang: ["秋の最後の節気となりました。冷え込みにお気をつけください。", "今日は霜降。そろそろ鍋にしない？", "布団から復職願いが出されました。"],
  lidong: ["立冬を迎え、皆様のご健康をお祈りいたします。", "今日から冬！温かいものを食べてね。", "本日より、二度寝に季節の理由がつきます。"],
  xiaoxue: ["小雪の頃となりました。どうぞ暖かくお過ごしください。", "今日は小雪。しっかり着込んでね！", "雪が降らないので、冷凍庫を開けて気分を味わっています。"],
  daxue: ["大雪を迎え、寒さも深まってまいりました。ご自愛ください。", "今日は大雪。おうちでぬくぬくしよう！", "雪だるまは作れないので、洗濯物の山を作りました。"],
};
const JA_SEASON = [
  [["春の訪れとともに、皆様のご健康をお祈りいたします。", "季節の変わり目です。どうぞご自愛ください。"], ["すてきな春になりますように！", "お花を見て、深呼吸してね！"], ["春が来ました。花粉も来ました。はくしょん、ごきげんよう。", "うちの観葉植物のほうが、私よりやる気があります。"]],
  [["どうぞ健やかな夏をお過ごしください。", "暑さに向かう折、水分補給と十分な休息をお取りください。"], ["涼しくして、楽しい夏を！", "冷たい飲み物と日陰、これで決まり！"], ["汗ではありません。体内の水の循環です。", "外に出て五分、後悔は二時間です。"]],
  [["実り多く、穏やかな秋をお過ごしください。", "涼しくなってまいりました。どうぞご自愛ください。"], ["さわやかな風と青空を楽しんでね！", "ほっこりした秋になりますように！"], ["天気がよすぎて、職場にいるのが惜しいです。", "今年の計画、半分はまだ準備運動中です。"]],
  [["暖かく健やかな冬をお過ごしください。", "寒さに向かう折、どうぞ暖かくしてお休みください。"], ["暖かくして、元気でいてね！", "熱いスープと毛布で、よい一日を！"], ["布団とは真剣にお付き合いしています。", "布団から手を出しましたが、三秒で帰ってきました。"]],
];
const JA_THEME = {
  '謝謝您': [["このたびはお力添えをいただき、誠にありがとうございます。", "日頃のご支援とご指導に、心より感謝申し上げます。"], ["本当にありがとう！助かったよ。", "ありがとう！今度お礼させてね。"], ["ご恩は、おやつの月々払いでお返しします。", "後光が差しています。冷蔵庫の扉かもしれませんが。"]],
  '辛苦了': [["日々のご尽力に、心より感謝申し上げます。どうぞごゆっくりお休みください。", "ご尽力のおかげです。誠にありがとうございます。"], ["本当におつかれさま！ひと息ついてね。", "よくがんばったね。ゆっくり休んで！"], ["残り電池は一パーセント。至急ソファに接続してください。", "本日の推奨使用時間を超えました。電源をお切りください。"]],
  '加油': [["日頃のご準備が実を結びますよう、お祈りいたします。", "ご成功を心よりお祈り申し上げます。"], ["きっと大丈夫！応援してるよ。", "一歩ずつ、がんばって！"], ["大丈夫！だめなら鍋を食べて考えましょう。", "元気を送りました。到着まで三秒ほどお待ちください。"]],
};

const DATA = { en: [EN, EN_TERM, EN_SEASON, EN_THEME], ja: [JA, JA_TERM, JA_SEASON, JA_THEME] };
const ORDER = Object.keys(EN_TERM); // 小寒開始，依時間排列
const seasonOf = (id) => { const i = ORDER.indexOf(id); return i < 2 || i > 19 ? 3 : i < 8 ? 0 : i < 14 ? 1 : 2; };

// 某個場合、語氣可以用的所有句子。title：萬用卡的標題（謝謝您、辛苦了、加油有自己的句子）
export function linesIn(lang, id, tone, title) {
  const [main, term, season, theme] = DATA[lang], k = { formal: F, funny: H }[tone] ?? C;
  if (id === 'any' && theme[title]) return theme[title][k];
  if (term[id]) return [term[id][k], ...(id === 'qingming' && k === H ? [] : season[seasonOf(id)][k])];
  return (main[id] || main.any)[k];
}
