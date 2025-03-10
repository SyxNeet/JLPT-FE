import api from "./api";

const translationService = {
  translateText: async (text) => {
    try {
      console.log("Sending translation request for:", text);
      
      // First get the Google translation directly
      const googleTranslation = await translationService.googleTranslate(text);
      console.log("Google translation result:", googleTranslation);
      
      // Mock response for dictionary data
      const dictionaryResult = [
        {
            "phonetic": "わたし わたくし あっし わっち わっし わい わて わたい あたし あたくし あたい あて し",
            "synsets": null,
            "type": "word",
            "short_mean": "gua; saya; gue; beta; hamba; daku; aku",
            "word": "私",
            "weight": -132000,
            "means": [
                {
                    "mean": "gua, saya, gue, beta, hamba, daku, aku",
                    "kind": "n, adj-no",
                    "fix_kind": true,
                    "examples": [
                        {
                            "content": "私は眠らなければなりません。",
                            "mean": "Saya harus tidur",
                            "transcription": "わたしはねむらなければなりません。"
                        },
                        {
                            "content": "私は山にいました。",
                            "mean": "Saya sudah berada di gunung",
                            "transcription": "わたしはやまにいました。"
                        }
                    ]
                }
            ],
            "opposite_word": [
                "貴方",
                "公"
            ],
            "pronunciation": [
                {
                    "word": "私",
                    "transcriptions": [
                        {
                            "romaji": "wa／tashi‾",
                            "kana": "わ／たし‾"
                        },
                        {
                            "romaji": "wa／tak(u)shi‾",
                            "kana": "わ／た㋗し‾"
                        }
                    ],
                    "type": "regular"
                }
            ],
            "mobileId": 77,
            "label": "ja_id",
            "_id": "ab1fbf823b1765bbfcb29a1d19a92528",
            "_rev": ""
        },
        {
            "phonetic": "しちしみん",
            "synsets": null,
            "type": "word",
            "short_mean": "kepemilikan pribadi atas tanah dan warga negara",
            "word": "私地私民",
            "weight": -3840,
            "means": [
                {
                    "mean": "kepemilikan pribadi atas tanah dan warga negara",
                    "kind": "n",
                    "examples": []
                }
            ],
            "opposite_word": null,
            "pronunciation": [
                {
                    "word": "私",
                    "transcriptions": [
                        {
                            "romaji": "wa／tashi‾",
                            "kana": "わ／たし‾"
                        },
                        {
                            "romaji": "wa／tak(u)shi‾",
                            "kana": "わ／た㋗し‾"
                        }
                    ],
                    "type": "regular"
                },
                {
                    "word": "地",
                    "transcriptions": [
                        {
                            "romaji": "chi",
                            "kana": "ち"
                        }
                    ],
                    "type": "regular"
                },
                {
                    "word": "私",
                    "transcriptions": [
                        {
                            "romaji": "wa／tashi‾",
                            "kana": "わ／たし‾"
                        },
                        {
                            "romaji": "wa／tak(u)shi‾",
                            "kana": "わ／た㋗し‾"
                        }
                    ],
                    "type": "regular"
                },
                {
                    "word": "民",
                    "transcriptions": [
                        {
                            "romaji": "min'",
                            "kana": "みん"
                        }
                    ],
                    "type": "regular"
                }
            ],
            "mobileId": 169594,
            "label": "ja_id",
            "_id": "880ff7b8ce16586587149acc58d07d27",
            "_rev": ""
        },
        {
            "phonetic": "しえんしよく",
            "synsets": null,
            "type": "word",
            "short_mean": "dendam pribadi dan keinginan egois",
            "word": "私怨私欲",
            "weight": -22,
            "means": [
                {
                    "mean": "dendam pribadi dan keinginan egois",
                    "kind": "n",
                    "examples": []
                }
            ],
            "opposite_word": null,
            "pronunciation": [
                {
                    "word": "私怨",
                    "transcriptions": [
                        {
                            "romaji": "shi／en'‾",
                            "kana": "し／えん‾"
                        }
                    ],
                    "type": "regular"
                },
                {
                    "word": "私欲",
                    "transcriptions": [
                        {
                            "romaji": "shi／yoku‾",
                            "kana": "し／よく‾"
                        },
                        {
                            "romaji": "shi＼yoku",
                            "kana": "し＼よく"
                        }
                    ],
                    "type": "regular"
                }
            ],
            "mobileId": 190565,
            "label": "ja_id",
            "_id": "b37435ce09fcfeeb80355f27b6750939",
            "_rev": ""
        },
        {
            "phonetic": "しりしよく",
            "synsets": null,
            "type": "word",
            "short_mean": "keinginan untuk bertindak hanya demi kepentingan diri sendiri; keinginan egois",
            "word": "私利私欲",
            "weight": -27,
            "means": [
                {
                    "mean": "keinginan untuk bertindak hanya demi kepentingan diri sendiri, keinginan egois",
                    "kind": "n, adj-no",
                    "examples": []
                }
            ],
            "opposite_word": null,
            "pronunciation": [
                {
                    "word": "私利",
                    "transcriptions": [
                        {
                            "romaji": "shi＼ri",
                            "kana": "し＼り"
                        }
                    ],
                    "type": "regular"
                },
                {
                    "word": "私欲",
                    "transcriptions": [
                        {
                            "romaji": "shi／yoku‾",
                            "kana": "し／よく‾"
                        },
                        {
                            "romaji": "shi＼yoku",
                            "kana": "し＼よく"
                        }
                    ],
                    "type": "regular"
                }
            ],
            "mobileId": 180315,
            "label": "ja_id",
            "_id": "9e1cfcf1cb1f048a6384b007425db4fe",
            "_rev": ""
        },
        {
            "phonetic": "しじ",
            "synsets": null,
            "type": "word",
            "short_mean": "kuil pribadi; kuil yang tidak disponsori negara",
            "word": "私寺",
            "weight": -1880,
            "means": [
                {
                    "mean": "kuil pribadi (periode ritsuryo), kuil yang tidak disponsori negara",
                    "kind": "n",
                    "examples": []
                }
            ],
            "opposite_word": null,
            "pronunciation": [
                {
                    "word": "私",
                    "transcriptions": [
                        {
                            "romaji": "wa／tashi‾",
                            "kana": "わ／たし‾"
                        },
                        {
                            "romaji": "wa／tak(u)shi‾",
                            "kana": "わ／た㋗し‾"
                        }
                    ],
                    "type": "regular"
                },
                {
                    "word": "寺",
                    "transcriptions": [
                        {
                            "romaji": "te／ra＼",
                            "kana": "て／ら＼"
                        }
                    ],
                    "type": "regular"
                }
            ],
            "mobileId": 175867,
            "label": "ja_id",
            "_id": "94fbe89daefea5e02a0be42ec56c880c",
            "_rev": ""
        },
        {
            "phonetic": null,
            "synsets": null,
            "type": "word",
            "short_mean": "saya; padaku; untukku",
            "word": "私に",
            "weight": -127000,
            "means": [
                {
                    "mean": "saya, padaku, untukku",
                    "examples": [
                        {
                            "content": "自由について私に話したかったの？",
                            "mean": "apakah kamu menceritakan tentang kebebasan ke saya?",
                            "transcription": "じゆうについてわたしにはなしたかったの？"
                        },
                        {
                            "content": "純粋に、ミクシィユーザーが言うところの「変な人」ってどんな人なのか、私にはいまいちわからないのだ。",
                            "mean": "Aku tidak begitu mengerti apa yang dimaksud dengan sebutan \"orang aneh\" oleh para pengguna Mixi.",
                            "transcription": "じゅんすいに、ミクシィユーザーがいうところの「へんなひと」ってどんなひとなのか、わたしにはいまいちわからないのだ。"
                        },
                        {
                            "content": "両親は私に老人を敬うように言った。",
                            "mean": "Orang tuaku menyuruhku untuk menghormati orang yang lanjut usia.",
                            "transcription": "りょうしんはわたしにろうじんをうやまうようにいった。"
                        }
                    ]
                }
            ],
            "opposite_word": null,
            "pronunciation": null,
            "mobileId": 26595,
            "label": "ja_id",
            "_id": "eeff2ccb3b97ce80dc3ffa70f13cfb92",
            "_rev": ""
        },
        {
            "phonetic": "わたしあて わたくしあて",
            "synsets": null,
            "type": "word",
            "short_mean": "alamat saya",
            "word": "私宛",
            "weight": -643,
            "means": [
                {
                    "mean": "alamat saya",
                    "kind": "exp",
                    "examples": []
                }
            ],
            "opposite_word": null,
            "pronunciation": [
                {
                    "word": "私",
                    "transcriptions": [
                        {
                            "romaji": "wa／tashi‾",
                            "kana": "わ／たし‾"
                        },
                        {
                            "romaji": "wa／tak(u)shi‾",
                            "kana": "わ／た㋗し‾"
                        }
                    ],
                    "type": "regular"
                },
                {
                    "word": "宛",
                    "transcriptions": [
                        {
                            "romaji": "a／te‾",
                            "kana": "あ／て‾"
                        }
                    ],
                    "type": "regular"
                }
            ],
            "mobileId": 139132,
            "label": "ja_id",
            "_id": "49b22a12489a1718448707e8227efbb4",
            "_rev": ""
        },
        {
            "phonetic": null,
            "synsets": null,
            "type": "word",
            "short_mean": "ke saya",
            "word": "私へ",
            "weight": -62900,
            "means": [
                {
                    "mean": "ke saya",
                    "examples": []
                }
            ],
            "opposite_word": null,
            "pronunciation": null,
            "mobileId": 26597,
            "label": "ja_id",
            "_id": "c6c7c72c7baeb3cfe22324d34a4ffb85",
            "_rev": ""
        },
        {
            "phonetic": "してき",
            "synsets": [
                {
                    "pos": "adjective",
                    "base_form": "私的",
                    "entry": [
                        {
                            "definition_id": "",
                            "synonym": [
                                "非公式",
                                "個人的"
                            ]
                        },
                        {
                            "definition_id": "",
                            "synonym": [
                                "個人的"
                            ]
                        }
                    ]
                }
            ],
            "type": "word",
            "short_mean": "pribadi",
            "word": "私的",
            "weight": -708,
            "means": [
                {
                    "mean": "pribadi",
                    "kind": "adj-na, n",
                    "fix_kind": true,
                    "examples": null
                }
            ],
            "opposite_word": [
                "公的"
            ],
            "pronunciation": [
                {
                    "word": "私的",
                    "transcriptions": [
                        {
                            "romaji": "sh(i)／teki‾",
                            "kana": "㋛／てき‾"
                        }
                    ],
                    "type": "regular"
                }
            ],
            "mobileId": 26602,
            "label": "ja_id",
            "_id": "a51e29a6f56be1db18b649e9d1ca7bc8",
            "_rev": ""
        },
        {
            "phonetic": null,
            "synsets": null,
            "type": "word",
            "short_mean": "saya",
            "word": "私を",
            "weight": -125000,
            "means": [
                {
                    "mean": "saya",
                    "kind": "",
                    "examples": [
                        {
                            "content": "彼は私を蹴っています！",
                            "mean": "Dia menendangku!",
                            "transcription": "かれはわたしをけっています！"
                        },
                        {
                            "content": "彼は私を蹴っています！",
                            "mean": "Dia menendangku!",
                            "transcription": "かれはわたしをけっています！"
                        },
                        {
                            "content": "母だけが本当に私を理解している。",
                            "mean": "Hanya ibuku yang benar-benar mengerti aku.",
                            "transcription": "ははだけがほんとうにわたしをりかいしている。"
                        },
                        {
                            "content": "彼女は私を精神的に助けてくれた。",
                            "mean": "Dia membantuku secara moral.",
                            "transcription": "かのじょはわたしをせいしんてきにたすけてくれた。"
                        }
                    ]
                }
            ],
            "opposite_word": null,
            "pronunciation": null,
            "mobileId": 53310,
            "label": "ja_id",
            "_id": "9f33b7cdf8c390c4f1e7058cf05642b2",
            "_rev": ""
        },
        {
            "phonetic": "わたしたち",
            "synsets": null,
            "type": "word",
            "short_mean": "kita; kami",
            "word": "私達",
            "weight": -18000,
            "means": [
                {
                    "mean": "kita, kami",
                    "kind": "",
                    "examples": [
                        {
                            "content": "先日私達のところに、奥さんに赤ん坊が生まれかけている男の人から電話がかかってきました。",
                            "mean": "Beberapa hari lalu kami menerima telepon dari pria yang istrinya akan melahirkan.",
                            "transcription": "せんじつわたしたちのところに、おくさんにあかんぼうがうまれかけているおとこのひとからでんわがかかってきました。"
                        },
                        {
                            "content": "税金を払うのは私達の義務だと考える。",
                            "mean": "Bayar pajak? Nggak salah tuh?",
                            "transcription": "ぜいきんをはらうのはわたしたちのぎむだとかんがえる。"
                        },
                        {
                            "content": "私達は明日の朝大阪へ出発します。",
                            "mean": "Kami berangkat ke Osaka besok pagi.",
                            "transcription": "わたしたちはあしたのあさおおさかへしゅっぱつします。"
                        }
                    ]
                }
            ],
            "opposite_word": null,
            "pronunciation": [
                {
                    "word": "私達",
                    "transcriptions": [
                        {
                            "romaji": "wa／tash(i)＼tachi",
                            "kana": "わ／た㋛＼たち"
                        }
                    ],
                    "type": "regular"
                }
            ],
            "mobileId": 53,
            "label": "ja_id",
            "_id": "a4d858657e6f3e81545f8f62cc965162",
            "_rev": ""
        },
        {
            "phonetic": "しじゅく",
            "synsets": null,
            "type": "word",
            "short_mean": "les privat; kursus privat",
            "word": "私塾",
            "weight": -19,
            "means": [
                {
                    "mean": "les privat, kursus privat",
                    "kind": "n",
                    "fix_kind": true,
                    "examples": null
                }
            ],
            "opposite_word": null,
            "pronunciation": [
                {
                    "word": "私塾",
                    "transcriptions": [
                        {
                            "romaji": "shi／juku‾",
                            "kana": "し／じゅく‾"
                        },
                        {
                            "romaji": "shi＼juku",
                            "kana": "し＼じゅく"
                        }
                    ],
                    "type": "regular"
                }
            ],
            "mobileId": 93859,
            "label": "ja_id",
            "_id": "0ff677006dc14481c4e4678064d17b59",
            "_rev": ""
        },
        {
            "phonetic": "しあん",
            "synsets": null,
            "type": "word",
            "short_mean": "rencana pribadi; rencana sendiri",
            "word": "私案",
            "weight": -6,
            "means": [
                {
                    "mean": "rencana pribadi, rencana sendiri",
                    "kind": "n",
                    "examples": null
                }
            ],
            "opposite_word": null,
            "pronunciation": [
                {
                    "word": "私案",
                    "transcriptions": [
                        {
                            "romaji": "shi／an'‾",
                            "kana": "し／あん‾"
                        }
                    ],
                    "type": "regular"
                }
            ],
            "mobileId": 117147,
            "label": "ja_id",
            "_id": "1c92713c167ca8868cd90ccefb360004",
            "_rev": ""
        },
        {
            "phonetic": "しち",
            "synsets": null,
            "type": "word",
            "short_mean": "tanah pribadi",
            "word": "私地",
            "weight": -13300,
            "means": [
                {
                    "mean": "tanah pribadi",
                    "kind": "n",
                    "examples": []
                }
            ],
            "opposite_word": null,
            "pronunciation": [
                {
                    "word": "私",
                    "transcriptions": [
                        {
                            "romaji": "wa／tashi‾",
                            "kana": "わ／たし‾"
                        },
                        {
                            "romaji": "wa／tak(u)shi‾",
                            "kana": "わ／た㋗し‾"
                        }
                    ],
                    "type": "regular"
                },
                {
                    "word": "地",
                    "transcriptions": [
                        {
                            "romaji": "chi",
                            "kana": "ち"
                        }
                    ],
                    "type": "regular"
                }
            ],
            "mobileId": 112677,
            "label": "ja_id",
            "_id": "133dd27a7f20a01e113560254c99988a",
            "_rev": ""
        },
        {
            "phonetic": "しき",
            "synsets": null,
            "type": "word",
            "short_mean": "catatan atau dokumen pribadi",
            "word": "私記",
            "weight": -2,
            "means": [
                {
                    "mean": "catatan atau dokumen pribadi",
                    "kind": "n",
                    "examples": []
                }
            ],
            "opposite_word": null,
            "pronunciation": [
                {
                    "word": "私記",
                    "transcriptions": [
                        {
                            "romaji": "sh(i)／ki＼",
                            "kana": "㋛／き＼"
                        },
                        {
                            "romaji": "sh(i)＼ki",
                            "kana": "㋛＼き"
                        }
                    ],
                    "type": "regular"
                }
            ],
            "mobileId": 112052,
            "label": "ja_id",
            "_id": "11f3ff8eb043d74b1799b5570f8a1f4e",
            "_rev": ""
        },
        {
            "phonetic": "こうし",
            "synsets": null,
            "type": "word",
            "short_mean": "publik dan swasta",
            "word": "公私",
            "weight": -117,
            "means": [
                {
                    "mean": "publik dan swasta",
                    "kind": "n, adj-no",
                    "fix_kind": true,
                    "examples": null
                }
            ],
            "opposite_word": null,
            "pronunciation": [
                {
                    "word": "公私",
                    "transcriptions": [
                        {
                            "romaji": "ko＼–shi",
                            "kana": "こ＼ーし"
                        }
                    ],
                    "type": "regular"
                }
            ],
            "mobileId": 40209,
            "label": "ja_id",
            "_id": "20773aa07c0daa3634da66177fe5bb46",
            "_rev": ""
        },
        {
            "phonetic": "しほう わたしほう",
            "synsets": null,
            "type": "word",
            "short_mean": "informasi rahasia; pesan pribadi",
            "word": "私報",
            "weight": -1400,
            "means": [
                {
                    "mean": "informasi rahasia, pesan pribadi",
                    "kind": "n",
                    "examples": []
                }
            ],
            "opposite_word": null,
            "pronunciation": [
                {
                    "word": "私",
                    "transcriptions": [
                        {
                            "romaji": "wa／tashi‾",
                            "kana": "わ／たし‾"
                        },
                        {
                            "romaji": "wa／tak(u)shi‾",
                            "kana": "わ／た㋗し‾"
                        }
                    ],
                    "type": "regular"
                },
                {
                    "word": "報",
                    "transcriptions": [
                        {
                            "romaji": "ho–",
                            "kana": "ほー"
                        }
                    ],
                    "type": "regular"
                }
            ],
            "mobileId": 119633,
            "label": "ja_id",
            "_id": "21b714fc3efb090a81ccf9728b3ea5ba",
            "_rev": ""
        },
        {
            "phonetic": "しほう",
            "synsets": null,
            "type": "word",
            "short_mean": "hukum pribadi",
            "word": "私法",
            "weight": -16,
            "means": [
                {
                    "mean": "hukum pribadi",
                    "kind": "n",
                    "examples": null
                }
            ],
            "opposite_word": [
                "公法"
            ],
            "pronunciation": [
                {
                    "word": "私法",
                    "transcriptions": [
                        {
                            "romaji": "shi／ho–‾",
                            "kana": "し／ほー‾"
                        },
                        {
                            "romaji": "shi＼ho–",
                            "kana": "し＼ほー"
                        }
                    ],
                    "type": "regular"
                }
            ],
            "mobileId": 113963,
            "label": "ja_id",
            "_id": "15f278000218931dac1df5f3e93d0eb9",
            "_rev": ""
        },
        {
            "phonetic": "しせつ",
            "synsets": null,
            "type": "word",
            "short_mean": "pribadi",
            "word": "私設",
            "weight": -70,
            "means": [
                {
                    "mean": "pribadi",
                    "kind": "n, vs, adj-no",
                    "fix_kind": true,
                    "examples": null
                }
            ],
            "opposite_word": [
                "公設"
            ],
            "pronunciation": [
                {
                    "word": "私設",
                    "transcriptions": [
                        {
                            "romaji": "shi／setsu‾",
                            "kana": "し／せつ‾"
                        }
                    ],
                    "type": "regular"
                }
            ],
            "mobileId": 26607,
            "label": "ja_id",
            "_id": "232a32bd7f2f9ee6c7c72a203f561357",
            "_rev": ""
        },
        {
            "phonetic": "むし",
            "synsets": null,
            "type": "word",
            "short_mean": "tidak mementingkan diri sendiri; tidak mementingkan diri sendiri",
            "word": "無私",
            "weight": -23,
            "means": [
                {
                    "mean": "tidak mementingkan diri sendiri, tidak mementingkan diri sendiri",
                    "kind": "adj-na, n, adj-no",
                    "examples": []
                }
            ],
            "opposite_word": null,
            "pronunciation": [
                {
                    "word": "無",
                    "transcriptions": [
                        {
                            "romaji": "mu",
                            "kana": "む"
                        }
                    ],
                    "type": "regular"
                },
                {
                    "word": "私",
                    "transcriptions": [
                        {
                            "romaji": "wa／tashi‾",
                            "kana": "わ／たし‾"
                        },
                        {
                            "romaji": "wa／tak(u)shi‾",
                            "kana": "わ／た㋗し‾"
                        }
                    ],
                    "type": "regular"
                }
            ],
            "mobileId": 122083,
            "label": "ja_id",
            "_id": "26d3f37dd0e9b964508c1cb975fcf151",
            "_rev": ""
        }
      ];

      // Modify the dictionary result to include Google translation
      // Make it more prominent by adding it as a separate property at the top level
      if (googleTranslation && dictionaryResult.length > 0) {
        dictionaryResult[0].googleTranslation = googleTranslation;
      }

      return dictionaryResult;
    } catch(error) {
      console.log("Can not get translation ", error.message);
      return null;
    }
  },

  // Updated Google Translate function with better handling of response format
  googleTranslate: async (text) => {
    try {
      const encodedText = encodeURIComponent(text);
      const response = await fetch(
        `https://translate.googleapis.com/translate_a/single?client=gtx&sl=ja&tl=vi&dt=t&q=${encodedText}`
      );
      
      if (!response.ok) {
        throw new Error(`Google translate API failed with status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log("Raw Google API response:", data);
      
      // Format is [[["TÔI","私",null,null,10]],null,"ja",null,null,null,null,[]]
      if (data && Array.isArray(data[0])) {
        // Collect all translation segments (for multi-sentence translations)
        let fullTranslation = '';
        
        data[0].forEach(segment => {
          if (segment && segment[0]) {
            fullTranslation += segment[0];
          }
        });
        
        return fullTranslation;
      }
      
      return null;
    } catch (error) {
      console.error("Google Translate error:", error);
      return null;
    }
  }
};

export default translationService;
