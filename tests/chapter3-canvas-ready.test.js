import test from 'node:test';
import assert from 'node:assert/strict';
import {renderSceneAfterReveal} from '../src/labs/chapter3-scene.js';

test('first chapter 3 canvas render measures the revealed stage',()=>{
  const stage={hidden:true};
  Object.defineProperties(stage,{
    clientWidth:{get(){return this.hidden?0:797;}},
    clientHeight:{get(){return this.hidden?0:440;}},
  });
  const calls=[];
  const device={
    resize(){calls.push(['resize',stage.hidden,stage.clientWidth,stage.clientHeight]);},
    render(state){calls.push(['render',stage.hidden,state]);return true;},
  };
  const state={phase:2};

  assert.equal(renderSceneAfterReveal(stage,device,state),true);
  assert.deepEqual(calls,[['resize',false,797,440],['render',false,state]]);

  calls.length=0;
  assert.equal(renderSceneAfterReveal(stage,device,state),true);
  assert.deepEqual(calls,[['render',false,state]]);
});
