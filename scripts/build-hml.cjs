'use strict';
// Compatibility entrypoint for existing CI; the real project root is self-contained.
const hml=require('../homologacao/hml/build.cjs');
if(require.main===module)hml.build();
module.exports=hml;
