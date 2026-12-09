import test from 'node:test';
import assert from 'node:assert/strict';
import {limewaterCloudiness} from '../src/labs/chapter2.qualitative-scene.js';

test('ماء الجير يتعكر مع CO2 ثم يصفو في مسار الغاز الزائد', () => {
  assert.equal(limewaterCloudiness({added:false,isGasSetup:true,cleared:false,response:1}),0);
  assert.equal(limewaterCloudiness({added:true,isGasSetup:false,cleared:false,response:1}),0);
  assert.equal(limewaterCloudiness({added:true,isGasSetup:true,cleared:false,response:.7}),.7);
  assert.equal(limewaterCloudiness({added:true,isGasSetup:true,cleared:true,response:0}),1);
  assert.equal(limewaterCloudiness({added:true,isGasSetup:true,cleared:true,response:.6}),.4);
  assert.equal(limewaterCloudiness({added:true,isGasSetup:true,cleared:true,response:1}),0);
});
