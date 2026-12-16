'use strict';
const fs=require('node:fs'),path=require('node:path');
const out=path.join(__dirname,'hml-dist'),expectedHost='registra-hml.vercel.app';
function build(host=process.env.REGISTRA_HML_HOST){
 if(host!==expectedHost)throw Error('REGISTRA_HML_HOST deve ser o domínio HML confirmado.');
 fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(path.join(out,'assets'),{recursive:true});
 for(const name of ['taskpane.html','style.css','theme.js','app.js','engine.js','manifest.xml'])fs.copyFileSync(path.join(__dirname,name),path.join(out,name));
 fs.copyFileSync(path.join(out,'taskpane.html'),path.join(out,'index.html'));
 for(const name of ['icon-32.png','icon-80.png'])fs.copyFileSync(path.join(__dirname,'assets',name),path.join(out,'assets',name));
}
if(require.main===module)build();
module.exports={build,out};
