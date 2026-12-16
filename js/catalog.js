const IMG="https://image.tmdb.org/t/p/w500";
const CATALOG=[
{id:'155',type:'movie',title:'The Dark Knight',year:'2008',overview:'',poster:IMG+"/qJ2tW6WMUDux911r6m7haRef0WH.jpg",genres:['Action','Crime']},
{id:'27205',type:'movie',title:'Inception',year:'2010',overview:'',poster:IMG+"/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",genres:['Science-Fiction','Thriller']},
{id:'122',type:'movie',title:'Le Seigneur des anneaux : Le Retour du roi',year:'2003',overview:'',poster:IMG+"/6oom5QYQ2yQTMJIbnvbkBL9cHo6.jpg",genres:['Fantasy','Aventure']},
{id:'603',type:'movie',title:'The Matrix',year:'1999',overview:'',poster:IMG+"/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg",genres:['Action','Science-Fiction']},
{id:'569094',type:'movie',title:'Spider-Man: Across the Spider-Verse',year:'2023',overview:'',poster:IMG+"/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg",genres:['Animation','Action']},
{id:'414906',type:'movie',title:'The Batman',year:'2022',overview:'',poster:IMG+"/74xTEgt7R36FbrcxmcesNL4ah0.jpg",genres:['Crime','Action']},
{id:'361743',type:'movie',title:'Top Gun: Maverick',year:'2022',overview:'',poster:IMG+"/62HCnUTziyWcpDaBO2i1DX17ljH.jpg",genres:['Action','Drame']},
{id:'438631',type:'movie',title:'Dune',year:'2021',overview:'',poster:IMG+"/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",genres:['Science-Fiction','Aventure']},
{id:'786892',type:'movie',title:'Furiosa: A Mad Max Saga',year:'2024',overview:'',poster:IMG+"/iADOJ8Zymht2JPMoy3R7xceZprc.jpg",genres:['Action','Aventure']},
{id:'299534',type:'movie',title:'Avengers: Endgame',year:'2019',overview:'',poster:IMG+"/or06FN3Dka5tukK1e9sl16pB3iy.jpg",genres:['Action','Science-Fiction']},
{id:'299536',type:'movie',title:'Avengers: Infinity War',year:'2018',overview:'',poster:IMG+"/7WsyChQLEftFiDOVTGkv3hFpyyt.jpg",genres:['Action','Science-Fiction']},
{id:'634649',type:'movie',title:'Spider-Man: No Way Home',year:'2021',overview:'',poster:IMG+"/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg",genres:['Action','Aventure']},
{id:'872585',type:'movie',title:'Oppenheimer',year:'2023',overview:'',poster:'',genres:['Drame','Histoire']},
{id:'533535',type:'movie',title:'Deadpool & Wolverine',year:'2024',overview:'',poster:'',genres:['Action','Comédie']},
{id:'245891',type:'movie',title:'John Wick',year:'2014',overview:'',poster:'',genres:['Action','Thriller']},
{id:'603692',type:'movie',title:'John Wick: Chapter 4',year:'2023',overview:'',poster:'',genres:['Action','Thriller']},
{id:'76341',type:'movie',title:'Mad Max: Fury Road',year:'2015',overview:'',poster:'',genres:['Action','Aventure']},
{id:'76479',type:'tv',title:'The Boys',year:'2019',overview:'',poster:IMG+"/mY7SeH4HFFxW1hiI6cWuwCRKptN.jpg",genres:['Action','Drame']},
{id:'1399',type:'tv',title:'Game of Thrones',year:'2011',overview:'',poster:IMG+"/u3bZgnGQ9T01sWNhyveQz0wH0Hl.jpg",genres:['Fantasy','Drame']},
{id:'1396',type:'tv',title:'Breaking Bad',year:'2008',overview:'',poster:IMG+"/ggFHVNu6YYI5L9pCfOacjizRGt.jpg",genres:['Crime','Drame']},
{id:'66732',type:'tv',title:'Stranger Things',year:'2016',overview:'',poster:IMG+"/56v2KjBlU4XaOv9rVYEQypROD7P.jpg",genres:['Science-Fiction','Horreur']},
{id:'100088',type:'tv',title:'The Last of Us',year:'2023',overview:'',poster:IMG+"/uKvVjHNqB5VmOrdxqAt2F7J78ED.jpg",genres:['Drame','Action']},
{id:'82856',type:'tv',title:'The Mandalorian',year:'2019',overview:'',poster:IMG+"/sWgBv7LV2PRoQgkxwlibdGXKz1S.jpg",genres:['Science-Fiction','Action']},
{id:'94605',type:'tv',title:'Arcane',year:'2021',overview:'',poster:IMG+"/4HodYYKEIsGOdinkGi2Ucz6X9i0.jpg",genres:['Animation','Action']},
{id:'95557',type:'tv',title:'Invincible',year:'2021',overview:'',poster:IMG+"/cMD9Ygz11zjJzAovURpO75Qg7rT.jpg",genres:['Animation','Action']},
{id:'106379',type:'tv',title:'Fallout',year:'2024',overview:'',poster:'',genres:['Science-Fiction','Action']},
{id:'84958',type:'tv',title:'Loki',year:'2021',overview:'',poster:'',genres:['Fantasy','Action']},
{id:'60625',type:'tv',title:'Rick and Morty',year:'2013',overview:'',poster:'',genres:['Animation','Comédie']},
{id:'1402',type:'tv',title:'The Walking Dead',year:'2010',overview:'',poster:'',genres:['Drame','Horreur']},
{id:'1668',type:'tv',title:'Friends',year:'1994',overview:'',poster:'',genres:['Comédie']},
{id:'37854',type:'anime',title:'One Piece',year:'1999',overview:'',poster:IMG+"/cMD9Ygz11zjJzAovURpO75Qg7rT.jpg",genres:['Anime','Aventure'], anilist:21},
{id:'85937',type:'anime',title:'Demon Slayer',year:'2019',overview:'',poster:'',genres:['Anime','Action'], anilist:101922},
{id:'1429',type:'anime',title:'Attack on Titan',year:'2013',overview:'',poster:'',genres:['Anime','Action'], anilist:16498},
{id:'82684',type:'anime',title:'Jujutsu Kaisen',year:'2020',overview:'',poster:'',genres:['Anime','Action'], anilist:113415},
{id:'46298',type:'anime',title:'Hunter x Hunter',year:'2011',overview:'',poster:'',genres:['Anime','Action'], anilist:11061},
{id:'60829',type:'anime',title:'My Hero Academia',year:'2016',overview:'',poster:'',genres:['Anime','Action'], anilist:21459},
{id:'120089',type:'anime',title:'Chainsaw Man',year:'2022',overview:'',poster:'',genres:['Anime','Action'], anilist:136801},
];
const MANGA=[
{slug:'one-piece',title:'One Piece',type:'manga',genres:['Action','Aventure'],poster:'https://s4.anilist.co/file/anilistcdn/media/manga/cover/large/bx30013-BeslEMqiPhlk.jpg'},
{slug:'jujutsu-kaisen',title:'Jujutsu Kaisen',type:'manga',genres:['Action'],poster:'https://s4.anilist.co/file/anilistcdn/media/manga/cover/large/bx101517-H3TdM3g5ZUe9.jpg'},
{slug:'chainsaw-man',title:'Chainsaw Man',type:'manga',genres:['Action'],poster:'https://s4.anilist.co/file/anilistcdn/media/manga/cover/large/bx105778-euxXZEIfDY2u.png'},
{slug:'solo-leveling',title:'Solo Leveling',type:'manhwa',genres:['Action'],poster:'https://s4.anilist.co/file/anilistcdn/media/manga/cover/large/bx105398-b673Vt5ZSuz3.jpg'},
{slug:'tower-of-god',title:'Tower of God',type:'manhwa',genres:['Aventure'],poster:'https://s4.anilist.co/file/anilistcdn/media/manga/cover/large/bx85143-23oup3ETbFJk.jpg'},
{slug:'berserk',title:'Berserk',type:'manga',genres:['Action','Drame'],poster:'https://s4.anilist.co/file/anilistcdn/media/manga/cover/large/bx30002-Cul4OeN7bYtn.jpg'},
{slug:'vinland-saga',title:'Vinland Saga',type:'manga',genres:['Action','Drame'],poster:'https://s4.anilist.co/file/anilistcdn/media/manga/cover/large/bx30642-0mjRDkf4THpo.jpg'},
{slug:'demon-slayer-kimetsu-no-yaiba',title:'Demon Slayer',type:'manga',genres:['Action'],poster:'https://s4.anilist.co/file/anilistcdn/media/manga/cover/large/bx131348-hIwM9o1TioxX.jpg'},
{slug:'spy-x-family',title:'Spy x Family',type:'manga',genres:['Comédie','Action'],poster:'https://s4.anilist.co/file/anilistcdn/media/manga/cover/large/bx108556-NHjkz0BNJhLx.jpg'},
{slug:'blue-lock',title:'Blue Lock',type:'manga',genres:['Sport'],poster:'https://s4.anilist.co/file/anilistcdn/media/manga/cover/large/bx106130-yPNeuSu75ey1.jpg'},
{slug:'kaiju-no-8',title:'Kaiju No. 8',type:'manga',genres:['Action'],poster:'https://s4.anilist.co/file/anilistcdn/media/manga/cover/large/bx177806-FJZ4FLhWjRzX.jpg'},
{slug:'dandadan',title:'Dandadan',type:'manga',genres:['Action','Comédie'],poster:'https://s4.anilist.co/file/anilistcdn/media/manga/cover/large/bx132029-prGF4gePdSKv.jpg'},
];
function byGenre(g){return CATALOG.filter(c=>(c.genres||[]).includes(g))}
function byType(t){
  if(t==='Séries')return CATALOG.filter(c=>c.type==='tv');
  if(t==='Films')return CATALOG.filter(c=>c.type==='movie');
  if(t==='Anime')return CATALOG.filter(c=>c.type==='anime'||(c.genres||[]).includes('Anime'));
  return CATALOG.slice();
}
function byFilter(f){if(!f||f==='Tous')return CATALOG.slice();if(['Séries','Films','Anime'].includes(f))return byType(f);return byGenre(f)}
function seriesMeta(item){
  const defaults={
    '76479':{seasons:4,episodes:8},'1399':{seasons:8,episodes:10},'1396':{seasons:5,episodes:13},
    '66732':{seasons:4,episodes:9},'100088':{seasons:1,episodes:9},'82856':{seasons:3,episodes:8},
    '94605':{seasons:2,episodes:9},'95557':{seasons:2,episodes:8},'106379':{seasons:1,episodes:8},
    '84958':{seasons:2,episodes:6},'60625':{seasons:7,episodes:10},'1402':{seasons:11,episodes:16},
    '1668':{seasons:10,episodes:24},'37854':{seasons:1,episodes:24},'85937':{seasons:4,episodes:11},
    '1429':{seasons:4,episodes:12},'82684':{seasons:2,episodes:24},'46298':{seasons:1,episodes:24},
    '60829':{seasons:6,episodes:13},'120089':{seasons:1,episodes:12}
  };
  const d=defaults[String(item.id)]||{};
  return {seasons:item.seasons||d.seasons||3, episodes:item.episodes||d.episodes||12};
}
window.CATALOG=CATALOG;window.MANGA=MANGA;window.byGenre=byGenre;window.byType=byType;window.byFilter=byFilter;window.seriesMeta=seriesMeta;
console.log('Vortex catalog:',CATALOG.length);
