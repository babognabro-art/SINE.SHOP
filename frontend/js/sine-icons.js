/* =====================================================
 * SINE.SHOP — SineIcons
 * Remplace à la volée tout emoji restant (contenu venant de l'API, messages,
 * réactions, catégories en base…) par une icône SVG du sprite /icons.svg.
 * Expose aussi window.SineIcon(nom, variante) pour générer une icône en JS.
 * ===================================================== */
(function () {
  'use strict';
  if (window.SineIcons) return;
  var SPRITE = '/icons.svg';
  var MAP = {"✅":["circle-check","ok"],"❌":["circle-x","err"],"⛔":["circle-x","err"],"⚠":["triangle-alert","warn"],"🚧":["triangle-alert","warn"],"✓":["check","ok"],"✔":["check","ok"],"☑":["check","ok"],"✕":["x",""],"✖":["x",""],"✗":["x",""],"✘":["x",""],"❎":["x",""],"❤":["heart","fill-red"],"♥":["heart","fill-red"],"💕":["heart","fill-red"],"💖":["heart","fill-red"],"💗":["heart","fill-red"],"💓":["heart","fill-red"],"💞":["heart","fill-red"],"💘":["heart","fill-red"],"💝":["heart","fill-red"],"❣":["heart","fill-red"],"💟":["heart","fill-red"],"💌":["mail",""],"🧡":["heart","fill-red"],"💛":["heart","fill-red"],"💚":["heart","fill-red"],"💜":["heart","fill-red"],"🖤":["heart","fill-red"],"🤎":["heart","fill-red"],"💙":["heart","fill-red"],"🤍":["heart",""],"💔":["heart-crack","fill-red"],"⭐":["star","star"],"★":["star","star"],"🌟":["star","star"],"☆":["star",""],"📦":["package",""],"🛒":["shopping-cart",""],"⚖":["scale",""],"📅":["calendar",""],"📆":["calendar",""],"🗓":["calendar",""],"⏳":["hourglass",""],"⌛":["hourglass",""],"📧":["mail",""],"✉":["mail",""],"📨":["mail",""],"📩":["mail",""],"📤":["upload",""],"⬆":["upload",""],"📥":["download",""],"⬇":["download",""],"📋":["clipboard-list",""],"📱":["smartphone",""],"📲":["smartphone",""],"💬":["message-circle",""],"🗨":["message-circle",""],"🗯":["message-circle",""],"💭":["message-circle",""],"🚚":["truck",""],"🚛":["truck",""],"👤":["user",""],"👨":["user",""],"👩":["user",""],"🧑":["user",""],"👦":["user",""],"👧":["user",""],"👱":["user",""],"🧔":["user",""],"🧓":["user",""],"👴":["user",""],"👵":["user",""],"👶":["user",""],"🧒":["user",""],"←":["arrow-left",""],"⬅":["arrow-left",""],"◀":["arrow-left",""],"→":["arrow-right",""],"➡":["arrow-right",""],"▶":["arrow-right",""],"↑":["arrow-up",""],"↓":["arrow-down",""],"🔒":["lock",""],"💳":["credit-card",""],"🗑":["trash-2",""],"📝":["square-pen",""],"🛡":["shield",""],"📍":["map-pin",""],"📌":["map-pin",""],"🤝":["handshake",""],"📄":["file-text",""],"📃":["file-text",""],"📑":["file-text",""],"🔐":["lock-keyhole",""],"👁":["eye",""],"👀":["eye",""],"💰":["banknote",""],"💸":["banknote",""],"💵":["banknote",""],"💶":["banknote",""],"💷":["banknote",""],"💴":["banknote",""],"📊":["chart-column",""],"👥":["users",""],"👪":["users",""],"✏":["pencil",""],"✎":["pencil",""],"✍":["pencil",""],"🖊":["pencil",""],"🖋":["signature",""],"📜":["scroll-text",""],"🔄":["refresh-cw",""],"🔁":["refresh-cw",""],"🔃":["refresh-cw",""],"🟢":["circle","dot-green"],"🔴":["circle","dot-red"],"🟡":["circle","dot-amber"],"🟠":["circle","dot-amber"],"🔵":["circle","dot-blue"],"⚪":["circle",""],"⚫":["circle",""],"🟣":["circle",""],"🎉":["party-popper",""],"🎊":["party-popper",""],"🥳":["party-popper",""],"📷":["camera",""],"📸":["camera",""],"⏸":["pause",""],"⏯":["play",""],"⏵":["play",""],"⏹":["square",""],"⬛":["square",""],"⬜":["square",""],"◼":["square",""],"◻":["square",""],"🛍":["shopping-bag",""],"💻":["laptop",""],"🖥":["monitor",""],"🔗":["link",""],"🏪":["store",""],"🏬":["store",""],"🌐":["globe",""],"🌍":["globe",""],"🌎":["globe",""],"🌏":["globe",""],"🔑":["key-round",""],"🗝":["key-round",""],"↩":["undo-2",""],"↪":["redo-2",""],"💡":["lightbulb",""],"📚":["book-open",""],"📖":["book-open",""],"📗":["book-open",""],"📕":["book-open",""],"📙":["book-open",""],"📘":["book",""],"📓":["book",""],"📒":["book",""],"⚙":["settings",""],"💾":["save",""],"🔥":["flame",""],"🌶":["flame",""],"🚗":["car",""],"🚕":["car",""],"🚙":["car",""],"🖨":["printer",""],"🔍":["search",""],"🔎":["search",""],"🪪":["id-card",""],"🔔":["bell",""],"🔕":["bell-off",""],"📞":["phone",""],"☎":["phone",""],"📟":["phone",""],"🍎":["apple",""],"🍏":["apple",""],"🍅":["apple",""],"🏠":["house",""],"🏡":["house",""],"🏘":["house",""],"⚽":["volleyball",""],"🏐":["volleyball",""],"🏈":["volleyball",""],"🏉":["volleyball",""],"🏀":["volleyball",""],"⌚":["watch",""],"⚡":["zap",""],"👟":["footprints",""],"👞":["footprints",""],"👠":["footprints",""],"👢":["footprints",""],"🩴":["footprints",""],"🥾":["footprints",""],"🧦":["footprints",""],"🚶":["footprints",""],"🐾":["footprints",""],"🚴":["bike",""],"🚲":["bike",""],"🛵":["bike",""],"🏍":["bike",""],"🛴":["bike",""],"👕":["shirt",""],"👔":["shirt",""],"👗":["shirt",""],"👚":["shirt",""],"🎽":["shirt",""],"🎧":["headphones",""],"🧠":["brain",""],"➕":["plus",""],"🆕":["plus",""],"➖":["minus",""],"☀":["sun",""],"🌞":["sun",""],"🌤":["sun",""],"🌙":["moon",""],"🌛":["moon",""],"🌜":["moon",""],"🎮":["gamepad-2",""],"🕹":["gamepad-2",""],"🏦":["landmark",""],"🏛":["landmark",""],"🌉":["landmark",""],"🚪":["door-open",""],"👑":["crown",""],"🤖":["bot",""],"🖼":["image",""],"🌄":["image",""],"🏞":["image",""],"🎂":["cake",""],"🍰":["cake-slice",""],"🧁":["cake-slice",""],"🥧":["cake-slice",""],"🥪":["sandwich",""],"🍞":["sandwich",""],"🥯":["sandwich",""],"🥨":["sandwich",""],"🍣":["fish",""],"🐟":["fish",""],"🐠":["fish",""],"🐡":["fish",""],"🦈":["fish",""],"🐬":["fish",""],"🐳":["fish",""],"🐋":["fish",""],"🦐":["fish",""],"🦞":["fish",""],"🦀":["fish",""],"🦑":["fish",""],"🐙":["fish",""],"🍤":["fish",""],"🔌":["plug",""],"📂":["folder-open",""],"📁":["folder",""],"🗂":["folder",""],"💱":["arrow-left-right",""],"🔀":["arrow-left-right",""],"↔":["arrow-left-right",""],"💄":["sparkles",""],"✨":["sparkles",""],"💅":["sparkles",""],"💫":["sparkles",""],"🎆":["sparkles",""],"🎇":["sparkles",""],"🛠":["wrench",""],"🔧":["wrench",""],"🔨":["wrench",""],"⚒":["wrench",""],"🥖":["croissant",""],"🥐":["croissant",""],"🍔":["hamburger",""],"🍕":["pizza",""],"🥤":["cup-soda",""],"🧃":["cup-soda",""],"🧋":["cup-soda",""],"🎯":["target",""],"◎":["target",""],"🏷":["tag",""],"ℹ":["info",""],"🎨":["palette",""],"😂":["laugh",""],"🤣":["laugh",""],"😆":["laugh",""],"😹":["laugh",""],"😢":["frown",""],"😭":["frown",""],"😞":["frown",""],"😔":["frown",""],"😟":["frown",""],"😫":["frown",""],"😩":["frown",""],"🙁":["frown",""],"☹":["frown",""],"😣":["frown",""],"😖":["frown",""],"😥":["frown",""],"😓":["frown",""],"😿":["frown",""],"😕":["frown",""],"🥺":["frown",""],"😪":["frown",""],"😡":["angry",""],"😠":["angry",""],"🤬":["angry",""],"😤":["angry",""],"👿":["angry",""],"😾":["angry",""],"😊":["smile",""],"😀":["smile",""],"😃":["smile",""],"😄":["smile",""],"😁":["smile",""],"🙂":["smile",""],"😇":["smile",""],"😌":["smile",""],"😉":["smile",""],"😋":["smile",""],"😎":["smile",""],"🤗":["smile",""],"☺":["smile",""],"😺":["smile",""],"😸":["smile",""],"🤠":["smile",""],"🥰":["smile",""],"😍":["smile",""],"😘":["smile",""],"😗":["smile",""],"😙":["smile",""],"😚":["smile",""],"🤩":["smile",""],"😻":["smile",""],"😽":["smile",""],"😛":["smile",""],"😝":["smile",""],"😜":["smile",""],"🤪":["smile",""],"😏":["smile",""],"🙃":["smile",""],"🤭":["smile",""],"🤓":["smile",""],"🧐":["smile",""],"😅":["smile",""],"😐":["meh",""],"😑":["meh",""],"😶":["meh",""],"🙄":["meh",""],"😒":["meh",""],"😬":["meh",""],"🤥":["meh",""],"🤫":["meh",""],"🤐":["meh",""],"😯":["meh",""],"😴":["meh",""],"🥱":["meh",""],"🤤":["meh",""],"😼":["meh",""],"😮":["annoyed",""],"😲":["annoyed",""],"😱":["annoyed",""],"🙀":["annoyed",""],"😳":["annoyed",""],"😨":["annoyed",""],"😰":["annoyed",""],"😦":["annoyed",""],"😧":["annoyed",""],"😵":["annoyed",""],"🤯":["annoyed",""],"🥵":["annoyed",""],"🥶":["annoyed",""],"🤒":["thermometer",""],"🤕":["thermometer",""],"🤢":["thermometer",""],"🤮":["thermometer",""],"🤧":["thermometer",""],"😷":["thermometer",""],"👻":["ghost",""],"💀":["ghost",""],"☠":["ghost",""],"👽":["ghost",""],"👾":["ghost",""],"🤡":["ghost",""],"👹":["ghost",""],"👺":["ghost",""],"😈":["ghost",""],"🎃":["ghost",""],"💩":["ghost",""],"👋":["hand",""],"🤚":["hand",""],"🖐":["hand",""],"✋":["hand",""],"🖖":["hand",""],"👏":["hand",""],"🙌":["hand",""],"👐":["hand",""],"🤲":["hand",""],"✌":["hand",""],"🤞":["hand",""],"🤟":["hand",""],"🤘":["hand",""],"🤙":["hand",""],"🤏":["hand",""],"👌":["hand",""],"🫰":["hand",""],"🫶":["hand",""],"👉":["pointer",""],"👈":["pointer",""],"👆":["pointer",""],"👇":["pointer",""],"☝":["pointer",""],"🫵":["pointer",""],"👊":["hand-fist",""],"✊":["hand-fist",""],"🤛":["hand-fist",""],"🤜":["hand-fist",""],"🍦":["ice-cream-cone",""],"🍧":["ice-cream-cone",""],"🍨":["ice-cream-cone",""],"✦":["sparkle",""],"✧":["sparkle",""],"❇":["sparkle",""],"✳":["sparkle",""],"💠":["sparkle",""],"🚨":["siren",""],"🍊":["citrus",""],"🍋":["citrus",""],"🍉":["citrus",""],"👍":["thumbs-up",""],"👎":["thumbs-down",""],"🙏":["hand-heart",""],"🪙":["coins",""],"⏰":["alarm-clock",""],"🍗":["drumstick",""],"🍖":["drumstick",""],"🍟":["utensils",""],"🧀":["utensils",""],"🍽":["utensils",""],"🍴":["utensils",""],"🥄":["utensils",""],"🌭":["utensils",""],"🌮":["utensils",""],"🌯":["utensils",""],"🥙":["utensils",""],"🧆":["utensils",""],"🥘":["utensils",""],"🍲":["utensils",""],"🫕":["utensils",""],"🥣":["utensils",""],"🍱":["utensils",""],"🍘":["utensils",""],"🍙":["utensils",""],"🍚":["utensils",""],"🍛":["utensils",""],"🍜":["utensils",""],"🍝":["utensils",""],"🍠":["utensils",""],"🍢":["utensils",""],"🍥":["utensils",""],"🥮":["utensils",""],"🍡":["utensils",""],"🥟":["utensils",""],"🥠":["utensils",""],"🥡":["utensils",""],"🫔":["utensils",""],"🧂":["utensils",""],"🥫":["utensils",""],"🧈":["utensils",""],"🥞":["utensils",""],"🧇":["utensils",""],"🥓":["utensils",""],"📢":["megaphone",""],"📣":["megaphone",""],"🧾":["receipt",""],"🏆":["trophy",""],"🥇":["trophy",""],"🏅":["trophy",""],"🎖":["trophy",""],"💼":["briefcase",""],"💪":["biceps-flexed",""],"🔓":["lock-open",""],"🌿":["leaf",""],"🍃":["leaf",""],"🍂":["leaf",""],"🍁":["leaf",""],"☘":["leaf",""],"🍀":["leaf",""],"🌱":["leaf",""],"🪴":["leaf",""],"🎍":["leaf",""],"🎋":["leaf",""],"🥑":["leaf",""],"🥬":["leaf",""],"🥦":["leaf",""],"🥒":["leaf",""],"🫑":["leaf",""],"🏃":["person-standing",""],"🧘":["person-standing",""],"🧍":["person-standing",""],"🙋":["person-standing",""],"🙍":["person-standing",""],"🙎":["person-standing",""],"🙅":["person-standing",""],"🙆":["person-standing",""],"💁":["person-standing",""],"🧏":["person-standing",""],"🙇":["person-standing",""],"🤦":["person-standing",""],"🤷":["person-standing",""],"👮":["person-standing",""],"🕵":["person-standing",""],"💂":["person-standing",""],"👷":["person-standing",""],"🤴":["person-standing",""],"👸":["person-standing",""],"👳":["person-standing",""],"🧕":["person-standing",""],"🤵":["person-standing",""],"👰":["person-standing",""],"🤰":["person-standing",""],"🫃":["person-standing",""],"🫄":["person-standing",""],"🎫":["ticket",""],"🎟":["ticket",""],"🔶":["diamond","fill-amber"],"🔸":["diamond","fill-amber"],"🔷":["diamond","fill-amber"],"🔹":["diamond","fill-amber"],"♦":["diamond","fill-amber"],"📈":["trending-up",""],"📉":["trending-down",""],"🌊":["waves",""],"🏊":["waves",""],"💦":["waves",""],"💨":["waves",""],"🧭":["compass",""],"🚀":["rocket",""],"🎬":["clapperboard",""],"📎":["paperclip",""],"🖇":["paperclip",""],"🚫":["ban",""],"🔞":["ban",""],"📵":["ban",""],"🎤":["mic",""],"🎙":["mic",""],"🍒":["cherry",""],"🍓":["cherry",""],"🍑":["cherry",""],"🍳":["egg-fried",""],"🥚":["egg",""],"📏":["ruler",""],"📐":["ruler",""],"🕐":["clock",""],"🕑":["clock",""],"🕒":["clock",""],"🕓":["clock",""],"🕔":["clock",""],"🕕":["clock",""],"🕖":["clock",""],"🕗":["clock",""],"🕘":["clock",""],"🕙":["clock",""],"🕚":["clock",""],"🕛":["clock",""],"🕰":["clock",""],"🎵":["music",""],"🎶":["music",""],"♪":["music",""],"♫":["music",""],"🤔":["message-circle-question",""],"❓":["message-circle-question",""],"❔":["message-circle-question",""],"❗":["circle-alert",""],"❕":["circle-alert",""],"‼":["circle-alert",""],"⁉":["circle-alert",""],"💢":["circle-alert",""],"💯":["badge-check",""],"🆗":["badge-check",""],"💎":["gem",""],"💍":["gem",""],"🐶":["dog",""],"🐕":["dog",""],"🐩":["dog",""],"🐺":["dog",""],"🦊":["dog",""],"🐱":["cat",""],"🐈":["cat",""],"🦁":["cat",""],"🐯":["cat",""],"🐅":["cat",""],"🐆":["cat",""],"🐰":["rabbit",""],"🐇":["rabbit",""],"🐭":["rabbit",""],"🐁":["rabbit",""],"🐀":["rabbit",""],"🐹":["rabbit",""],"🐿":["rabbit",""],"🦔":["rabbit",""],"🐦":["bird",""],"🐧":["bird",""],"🐔":["bird",""],"🐓":["bird",""],"🐤":["bird",""],"🐣":["bird",""],"🐥":["bird",""],"🦆":["bird",""],"🦅":["bird",""],"🦉":["bird",""],"🕊":["bird",""],"🦢":["bird",""],"🦩":["bird",""],"🦚":["bird",""],"🦜":["bird",""],"🦃":["bird",""],"🐵":["paw-print",""],"🐒":["paw-print",""],"🙈":["paw-print",""],"🙉":["paw-print",""],"🙊":["paw-print",""],"🐴":["paw-print",""],"🐎":["paw-print",""],"🦄":["paw-print",""],"🦓":["paw-print",""],"🦌":["paw-print",""],"🐮":["paw-print",""],"🐂":["paw-print",""],"🐃":["paw-print",""],"🐄":["paw-print",""],"🐷":["paw-print",""],"🐖":["paw-print",""],"🐗":["paw-print",""],"🐽":["paw-print",""],"🐏":["paw-print",""],"🐑":["paw-print",""],"🐐":["paw-print",""],"🐪":["paw-print",""],"🐫":["paw-print",""],"🦙":["paw-print",""],"🦒":["paw-print",""],"🐘":["paw-print",""],"🦏":["paw-print",""],"🦛":["paw-print",""],"🐻":["paw-print",""],"🐨":["paw-print",""],"🐼":["paw-print",""],"🦘":["paw-print",""],"🦡":["paw-print",""],"🦇":["paw-print",""],"🐸":["paw-print",""],"🐊":["paw-print",""],"🐢":["paw-print",""],"🦎":["paw-print",""],"🐍":["paw-print",""],"🐲":["paw-print",""],"🐉":["paw-print",""],"🦕":["paw-print",""],"🦖":["paw-print",""],"🐛":["bug",""],"🦋":["bug",""],"🐌":["bug",""],"🐞":["bug",""],"🐜":["bug",""],"🐝":["bug",""],"🦗":["bug",""],"🦟":["bug",""],"🪲":["bug",""],"🪳":["bug",""],"🕷":["bug",""],"🦂":["bug",""],"🐚":["bug",""],"🥗":["salad",""],"🍩":["donut",""],"🍫":["candy",""],"🍬":["candy",""],"🍭":["lollipop",""],"🍮":["lollipop",""],"🍯":["lollipop",""],"☕":["coffee",""],"🍵":["coffee",""],"🫖":["coffee",""],"🌹":["flower",""],"🌸":["flower",""],"🌷":["flower",""],"🥀":["flower",""],"🌺":["flower",""],"🌻":["flower",""],"🌼":["flower",""],"💐":["flower",""],"🥩":["beef",""],"🥛":["milk",""],"🍼":["baby",""],"🔊":["volume-2",""],"🔉":["volume-2",""],"🔈":["volume-2",""],"📡":["radio-tower",""],"🚐":["bus",""],"🚌":["bus",""],"🚎":["bus",""],"🛣":["route",""],"🛤":["route",""],"🌴":["tree-palm",""],"🌵":["tree-palm",""],"🌲":["tree-palm",""],"🌳":["tree-palm",""],"🎄":["tree-palm",""],"⏱":["timer",""],"⏲":["timer",""],"🗺":["map",""],"❄":["snowflake",""],"⛄":["snowflake",""],"🧊":["snowflake",""],"👛":["wallet",""],"👝":["wallet",""],"📹":["video",""],"🎥":["video",""],"📼":["video",""],"🎁":["gift",""],"🚩":["flag",""],"🏁":["flag",""],"🏳":["flag",""],"🏴":["flag",""],"🆘":["circle-help",""],"🎲":["dices",""],"🏢":["building-2",""],"🏫":["building-2",""],"🏥":["building-2",""],"🏨":["building-2",""],"🎓":["graduation-cap",""],"🧗":["mountain",""],"⛰":["mountain",""],"🏔":["mountain",""],"🔬":["microscope",""],"📺":["tv",""],"🪑":["armchair",""],"🛋":["armchair",""],"🧺":["shopping-basket",""],"🎾":["circle-dot",""],"🔘":["circle-dot",""],"🧴":["spray-can",""],"💇":["scissors",""],"✂":["scissors",""],"🧖":["bath",""],"🛁":["bath",""],"🍪":["cookie",""],"🍿":["popcorn",""],"🥕":["carrot",""],"🥔":["carrot",""],"🧅":["carrot",""],"🧄":["carrot",""],"🌽":["carrot",""],"🍆":["carrot",""],"🍇":["grape",""],"🫐":["grape",""],"🍈":["grape",""],"🍌":["banana",""],"🍍":["banana",""],"🥭":["banana",""],"🥥":["banana",""],"🥝":["banana",""],"🍐":["banana",""],"🍷":["wine",""],"🍾":["wine",""],"🍸":["wine",""],"🍹":["wine",""],"🥂":["wine",""],"🥃":["wine",""],"🍶":["wine",""],"🧉":["wine",""],"🍺":["beer",""],"🍻":["beer",""],"🌾":["wheat",""],"🥜":["wheat",""],"🌰":["wheat",""],"💧":["droplet",""],"🩹":["bandage",""],"♀":["venus",""],"♂":["mars",""],"💣":["bomb",""],"💥":["sparkles",""],"🛹":["activity",""],"🕳":["circle-off",""],"📬":["mail-open",""],"📭":["mail-open",""],"📰":["newspaper",""],"🗞":["newspaper",""],"🧮":["calculator",""],"👓":["glasses",""],"🕶":["glasses",""],"🤑":["hand-coins",""],"🖱":["mouse-pointer-click",""],"⌨":["keyboard",""],"🔋":["battery",""],"🧲":["magnet",""],"⚓":["anchor",""],"✈":["plane",""],"🛫":["plane",""],"🛬":["plane",""],"🚢":["ship",""],"⛴":["ship",""],"🚆":["train-front",""],"🚄":["train-front",""],"🚅":["train-front",""],"⛽":["fuel",""],"☂":["umbrella",""],"☔":["umbrella",""],"🌂":["umbrella",""],"☁":["cloud",""],"⛅":["cloud",""],"🌥":["cloud",""],"🌧":["cloud-rain",""],"⛈":["cloud-rain",""],"🌈":["rainbow",""],"🩺":["stethoscope",""],"💊":["pill",""],"🔳":["qr-code",""],"#⃣":["hash",""],"🔙":["history",""],"💋":["heart","fill-red"],"⛺":["tent",""],"🚘":["car-front",""],"🏩":["hotel",""],"🏭":["factory",""],"🏋":["weight",""],"🎗":["medal",""],"🪔":["lamp",""],"🔦":["lightbulb",""],"🦾":["bot",""],"🎚":["gauge",""],"🤳":["scan-line",""],"🗳":["vote",""],"🫠":["smile",""],"🫡":["smile",""],"🫢":["smile",""],"🫣":["smile",""],"🫤":["smile",""],"🥲":["smile",""],"🪅":["party-popper",""],"🔏":["key-round",""]};
  var KEEP = { '♡': 1, '©': 1, '®': 1, '™': 1 };
  var RE = /(?:[\u{1F1E6}-\u{1F1FF}]{2}|[#*0-9]️?⃣|\p{Extended_Pictographic}️?[\u{1F3FB}-\u{1F3FF}]?(?:‍\p{Extended_Pictographic}️?[\u{1F3FB}-\u{1F3FF}]?)*)/gu;
  var TEST = /[\u{1F1E6}-\u{1F1FF}]|\p{Extended_Pictographic}|⃣/u;
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, NOSCRIPT: 1, TITLE: 1, CODE: 1, PRE: 1 };
  var PLAIN = { OPTION: 1, OPTGROUP: 1, SELECT: 1 };
  var NS = 'http://www.w3.org/2000/svg';

  function resolve(e) {
    var cps = Array.from(e);
    if (cps.length === 2 && /[\u{1F1E6}-\u{1F1FF}]/u.test(cps[0]) && /[\u{1F1E6}-\u{1F1FF}]/u.test(cps[1])) {
      return { flag: cps.map(function (c) { return String.fromCharCode(c.codePointAt(0) - 0x1F1E6 + 97); }).join('') };
    }
    if (KEEP[cps[0]]) return null;
    if (e.indexOf('⃣') > -1) return { icon: 'hash', v: '' };
    var hit = MAP[cps[0]];
    return hit ? { icon: hit[0], v: hit[1] } : { icon: 'sparkle', v: '' };
  }
  function svg(name, variant) {
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('class', 'si' + (variant ? ' si-' + variant : ''));
    s.setAttribute('aria-hidden', 'true');
    var u = document.createElementNS(NS, 'use');
    u.setAttribute('href', SPRITE + '#i-' + name);
    s.appendChild(u);
    return s;
  }
  function node(r) {
    if (r.flag) {
      var img = document.createElement('img');
      img.className = 'si-flag'; img.alt = r.flag.toUpperCase(); img.loading = 'lazy';
      img.src = 'https://flagcdn.com/' + r.flag + '.svg';
      return img;
    }
    return svg(r.icon, r.v);
  }
  function plain(text) {
    return text.replace(RE, function (e) { return resolve(e) ? '' : e; }).replace(/\s{2,}/g, ' ');
  }
  function convertText(t) {
    var text = t.data;
    if (!TEST.test(text)) return;
    var p = t.parentNode;
    if (!p || p.namespaceURI === NS) return;
    if (SKIP[p.nodeName] || (p.isContentEditable)) return;
    if (PLAIN[p.nodeName]) { var c = plain(text); if (c !== text) t.data = c; return; }
    var frag = document.createDocumentFragment(), last = 0, m, changed = false;
    RE.lastIndex = 0;
    while ((m = RE.exec(text))) {
      var r = resolve(m[0]);
      if (!r) continue;
      changed = true;
      if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      frag.appendChild(node(r));
      last = m.index + m[0].length;
    }
    if (!changed) return;
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    p.replaceChild(frag, t);
  }
  function scan(root) {
    if (!root) return;
    if (root.nodeType === 3) { convertText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 11) return;
    if (root.nodeType === 1 && (SKIP[root.nodeName] || root.namespaceURI === NS)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), list = [], n;
    while ((n = w.nextNode())) if (TEST.test(n.data)) list.push(n);
    list.forEach(convertText);
    // attributs visibles : title / placeholder / aria-label (texte brut, emoji retiré)
    if (root.querySelectorAll) {
      root.querySelectorAll('[title],[placeholder],[aria-label]').forEach(function (el) {
        ['title', 'placeholder', 'aria-label'].forEach(function (a) {
          var v = el.getAttribute(a);
          if (v && TEST.test(v)) { var c = plain(v).trim(); if (c !== v) el.setAttribute(a, c); }
        });
      });
    }
  }

  // Anciennes icônes Font Awesome (<i class="fa-solid fa-heart">) : le CSS
  // externe n'est plus chargé (hors ligne / application) ; on garde l'élément
  // <i> et on y place l'icône SVG équivalente du sprite.
  var FA = {"apple-whole":"apple","arrow-left":"arrow-left","arrow-right":"arrow-right","arrow-right-to-bracket":"log-in","arrow-up-right-from-square":"external-link","ban":"ban","bell":"bell","bolt":"zap","book":"book","bookmark":"bookmark","box":"package","box-archive":"archive","box-open":"package-open","brain":"brain","building":"building-2","calendar":"calendar","calendar-check":"calendar-check","calendar-plus":"calendar-plus","camera":"camera","car":"car","cart-shopping":"shopping-cart","chart-line":"chart-line","chart-pie":"chart-pie","chart-simple":"chart-column","check":"check","check-circle":"circle-check","check-double":"check-check","chevron-down":"chevron-down","circle":"circle","circle-check":"circle-check","circle-info":"info","circle-question":"circle-help","clipboard":"clipboard","clock":"clock","clock-rotate-left":"history","cog":"settings","coins":"coins","comment":"message-circle","compress":"minimize","cookie":"cookie","cookie-bite":"cookie","copy":"copy","credit-card":"credit-card","crown":"crown","desktop":"monitor","download":"download","ellipsis-vertical":"ellipsis-vertical","envelope":"mail","exclamation-circle":"circle-alert","expand":"maximize","eye":"eye","eye-slash":"eye-off","face-smile":"smile","facebook":"thumbs-up","file":"file","file-contract":"file-signature","file-export":"file-output","file-invoice":"file-text","file-lines":"file-text","film":"film","flag":"flag","floppy-disk":"save","futbol":"volleyball","gamepad":"gamepad-2","gear":"settings","gem":"gem","globe":"globe","graduation-cap":"graduation-cap","hand-holding-hand":"hand-helping","handshake":"handshake","headset":"headset","heart":"heart","home":"house","hourglass-half":"hourglass","house":"house","id-card":"id-card","image":"image","images":"images","info-circle":"info","instagram":"camera","key":"key-round","language":"languages","lightbulb":"lightbulb","location-crosshairs":"locate-fixed","location-dot":"map-pin","lock":"lock","magnifying-glass":"search","message":"message-square","microphone":"mic","microphone-slash":"mic-off","mobile-screen":"smartphone","mobile-screen-button":"smartphone","money-bill-transfer":"arrow-left-right","money-bill-wave":"banknote","moon":"moon","motorcycle":"bike","paper-plane":"send","paperclip":"paperclip","pen":"pen","percent":"percent","phone":"phone","phone-slash":"phone-off","play":"play","plus":"plus","print":"printer","question-circle":"circle-help","receipt":"receipt","right-from-bracket":"log-out","rocket":"rocket","rotate":"refresh-cw","rotate-left":"rotate-ccw","sack-dollar":"hand-coins","save":"save","scale-balanced":"scale","share":"share","share-nodes":"share-2","shield-halved":"shield","shoe-prints":"footprints","shopping-cart":"shopping-cart","sign-out-alt":"log-out","sliders-h":"sliders-horizontal","spa":"flower-2","sparkles":"sparkles","spinner":"loader-circle","stop":"square","store":"store","sun":"sun","tag":"tag","thumbtack":"pin","ticket":"ticket","tiktok":"music-2","tools":"wrench","trash":"trash","trash-can":"trash-2","triangle-exclamation":"triangle-alert","truck":"truck","tshirt":"shirt","user":"user","user-plus":"user-plus","user-shield":"user-cog","users":"users","vault":"vault","video":"video","video-slash":"video-off","volume-high":"volume-2","wallet":"wallet","wand-magic-sparkles":"wand-sparkles","whatsapp":"message-circle","wifi":"wifi","xmark":"x"};
  var FA_STYLE = /^fa-(solid|regular|brands|light|thin|duotone|sharp|fw|spin|pulse|beat|fade|flip|bounce|shake|lg|xs|sm|xl|2xs|2xl|[0-9]+x|rotate-[0-9]+|stack(-[0-9]x)?|border|inverse|li|ul)$/;
  function faName(el) {
    var cl = el.classList;
    for (var i = 0; i < cl.length; i++) {
      var c = cl[i];
      if (c.indexOf('fa-') === 0 && !FA_STYLE.test(c) && FA[c.slice(3)]) return c.slice(3);
    }
    return null;
  }
  function faFix(el) {
    var n = faName(el);
    if (!n) return;
    var solid = el.classList.contains('fa-solid') || el.classList.contains('fas');
    var key = n + (solid ? ':s' : '');
    if (el.getAttribute('data-si') === key && el.firstElementChild) return;
    var s = svg(FA[n], '');
    if (solid && /^(heart|star|circle|bookmark)$/.test(n)) s.setAttribute('class', 'si si-fill');
    if (n === 'spinner' || el.classList.contains('fa-spin')) s.setAttribute('class', s.getAttribute('class') + ' si-spin');
    el.setAttribute('data-si', key);
    el.setAttribute('aria-hidden', 'true');
    el.textContent = '';
    el.appendChild(s);
  }
  function faScan(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.nodeName === 'I' && root.className && String(root.className).indexOf('fa') > -1) faFix(root);
    if (root.querySelectorAll) root.querySelectorAll('i[class*="fa"]').forEach(faFix);
  }
  var pending = [], scheduled = false;
  function flush() {
    scheduled = false;
    var batch = pending; pending = [];
    batch.forEach(function (n) { if (n.isConnected) { scan(n); faScan(n); } });
  }
  function queue(n) {
    pending.push(n);
    if (!scheduled) { scheduled = true; (window.queueMicrotask || setTimeout)(flush); }
  }
  function start() {
    scan(document.body);
    faScan(document.body);
    if (document.title && TEST.test(document.title)) document.title = plain(document.title).trim();
    new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        if (m.type === 'characterData') queue(m.target);
        else if (m.type === 'attributes') { if (m.target.nodeName === 'I') faFix(m.target); }
        else m.addedNodes.forEach(queue);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] });
  }

  // Valeur d'icône venant de l'API (ex: catégorie) : nom d'icône du sprite
  // ("shirt") ou ancien emoji en base — renvoie du HTML sûr dans les deux cas.
  function html(value, fallback) {
    var v = (value == null ? '' : String(value)).trim();
    if (!v) return window.SineIcon(fallback || 'package');
    if (/^[a-z0-9-]{2,40}$/.test(v)) return window.SineIcon(v);
    var m = v.match(RE); RE.lastIndex = 0;
    var r = m && resolve(m[0]);
    if (r && r.icon) return window.SineIcon(r.icon, r.v);
    return window.SineIcon(fallback || 'package');
  }
  window.SineIcons = { scan: scan, svg: svg, strip: plain, html: html };
  // Échappement HTML des textes saisis par les utilisateurs (noms de
  // produits, de boutiques, descriptions, messages…) avant tout innerHTML :
  // empêche un vendeur d'injecter du code exécuté chez les clients.
  window.sineEsc = function (v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  window.SineIcon = function (name, variant) {
    return '<svg class="si' + (variant ? ' si-' + variant : '') + '" aria-hidden="true"><use href="' + SPRITE + '#i-' + name + '"></use></svg>';
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
