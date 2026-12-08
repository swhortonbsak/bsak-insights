import {execFileSync} from 'node:child_process';
import {existsSync} from 'node:fs';
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
if(!existsSync('dist/index.html'))throw Error('Run from the project root with the prepared dist/ directory.');
if(git('status','--porcelain'))throw Error('Commit your changes before publishing.');
const remote=process.env.BSAK_GITHUB_REMOTE||'github';
const url=git('remote','get-url',remote);
if(!/github\.com[:/]swhortonbsak\/bsak-insights(?:\.git)?$/.test(url))throw Error('The deployment remote must be the BSAK Insights GitHub repository.');
execFileSync('node',['scripts/check-public-files.mjs'],{stdio:'inherit'});
const tree=git('rev-parse','HEAD:dist');
const existing=git('ls-remote',remote,'refs/heads/gh-pages');
const parents=[];
if(existing){git('fetch',remote,'gh-pages');parents.push('-p',git('rev-parse','FETCH_HEAD'));}
const commit=git('commit-tree',tree,...parents,'-m',`Deploy dashboard from ${git('rev-parse','--short','HEAD')}`);
execFileSync('git',['push',remote,`${commit}:refs/heads/gh-pages`],{stdio:'inherit'});
console.log('Published static files to the gh-pages branch. GitHub Pages will deploy them.');
console.log('https://swhortonbsak.github.io/bsak-insights/');
