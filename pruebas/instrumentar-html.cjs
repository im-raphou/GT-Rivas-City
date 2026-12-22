/* Preserve the release loader when applying game-code instrumentation.
   Older expanded HTML files still work with the same transform. */
const assert=require('node:assert/strict');
const {gzipSync,gunzipSync}=require('node:zlib');
const payload=/const RIVAS_GAME_GZIP="([A-Za-z0-9+/=]+)";/g;
module.exports=function instrumentarHTML(html, transform){
 const matches=[...html.matchAll(payload)];
 if(!matches.length)return transform(html);
 assert.equal(matches.length,1,'expected a single game payload');
 const [declaration,b64]=matches[0];
 const code=gunzipSync(Buffer.from(b64,'base64')).toString('utf8');
 assert(code.startsWith('const loadGame=()=>{\n')&&code.endsWith('};'));
 const modified=transform(code);
 assert.notEqual(modified,code,'instrumentation did not modify the game');
 return html.replace(declaration, 'const RIVAS_GAME_GZIP="'+gzipSync(Buffer.from(modified,'utf8'),{level:9}).toString('base64')+'";');
};
