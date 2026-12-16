'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),out=path.join(root,'hml-dist');
function build(host=process.env.REGISTRA_HML_HOST){
 if(typeof host!=='string'||!/^registra-hml(?:-[a-z0-9]+)*\.vercel\.app$/.test(host))throw Error('Defina REGISTRA_HML_HOST com o domínio HML confirmado.');
 fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(path.join(out,'assets'),{recursive:true});
 for(const name of ['taskpane.html','style.css','app.js'])fs.copyFileSync(path.join(root,'homologacao/hml',name),path.join(out,name));
 fs.copyFileSync(path.join(out,'taskpane.html'),path.join(out,'index.html'));
 for(const name of ['icon-32.png','icon-80.png'])fs.copyFileSync(path.join(root,'public/assets',name),path.join(out,'assets',name));
 const manifest=fs.readFileSync(path.join(root,'homologacao/manifest-hml-template.xml'),'utf8').replaceAll('__HML_HOST__',host);
 fs.writeFileSync(path.join(out,'manifest.xml'),manifest);
}
if(require.main===module)build();
module.exports={build,out};
