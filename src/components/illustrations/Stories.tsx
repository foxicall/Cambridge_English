import { tripStories } from './FlyersTrips'
import { moreStories } from './MoreStories'
import type { Asset } from './assets'
import { Apple, At, Basket, Child, Hat, Meadow, Paper, Puppy, Tree } from './Drawing'
import { Cake, FruitSalad } from './Tiles'

function Hearts() {
  return <path d="M0 0C-30-15-12-32 0-19 12-32 30-15 0 0" fill="#eb4659" />
}

function HatStory({ beat }: {beat: number}) {
  const windy = beat > 1 && beat < 5
  return <>
    <At x={-30} y={-38}><Meadow/></At>
    <At x={267} y={215} s={.91}><Tree/></At>
    <path d="M12 204h178l29 57H26Z" fill="#ee614a"/>
    <path d="M20 224h180m-170 20h172M58 209l11 48m84-48 20 48" stroke="#ffc47a" strokeWidth="9" />
    <At x={62} y={216}><Child who="mia" hat={!windy} mood={windy?'surprised':'happy'} reach={windy?'up':'centre'}/></At>
    <At x={beat===4?166:159} y={211}>
      <Child who="sam" mood={beat===2?'surprised':'happy'} reach={beat===4?'out':'centre'}/>
    </At>
    <At x={58} y={249} s={.76}><Basket open/></At>
    {beat===1 && <At x={132} y={235}><Apple/></At>}
    {beat===2 && <path d="M61 28q99-27 126 0 25 27-14 28m-74-12h43m-24 19h25" stroke="white" strokeWidth="7" fill="none"/>}
    {beat===3 && <path d="M140 233l152-12" stroke="#874420" strokeWidth="11"/>}
    {beat===4 && <path d="M201 188 260 61" stroke="#874420" strokeWidth="10"/>}
    {windy && <At x={beat===4?247:259} y={beat===4?93:58} s={1.05} rotate={beat===4?28:-20}><Hat/></At>}
    {beat===5 && <At x={114} y={63}><Hearts/></At>}
  </>
}

function Birthday({ beat }: {beat:number}) {
  return <>
    <rect width="320" height="256" fill="#ffdfaf"/>
    <rect y="189" width="320" height="67" fill="#ca7b5b"/>
    <rect x="16" y="40" width="129" height="135" fill="#82d2f3" stroke="white" strokeWidth="12"/>
    <path d="M15 106h130M80 38v131" stroke="white" strokeWidth="8"/>
    <path d="M0 0q160 70 320 0" fill="none" stroke="#a46557" strokeWidth="4"/>
    {['#ed5148','#706acb','#0c947c','#f67e11','#e74766','#2880cb','#e96a57'].map((fill,i)=>
      <At x={28+i*44} y={36-Math.pow(i-3,2)*2.5} rotate={14-5*i} key={fill}>
        <path d="M-15 0h30L0 27Z" fill={fill}/>
      </At>)}
    <At x={83} y={228}>
      <Child who="tom" mood={beat===2?'surprised':'happy'} reach={beat===2?'up':'out'}/>
    </At>
    {beat===5 && <At x={236} y={225} flip><Child who="eva" reach="out"/></At>}
    {beat === 2 ? <>
      <ellipse cx="199" cy="228" rx="77" ry="17" fill="#f78eae"/>
      <path d="M167 136l12 38M199 135l7 19m21 10 10 9" stroke="#974d56" strokeWidth="6"/>
      <At x={196} y={216} rotate={166}><Cake/></At>
    </> : <>
      <path d="M0 167h320v89H0Z" fill="#61bba5"/>
      <path d="M0 231h320v25H0Z" fill="#287d86"/>
      <path d="M0 201h320m-267-34v64m223-64v64" stroke="#95debc" strokeWidth="9"/>
      {beat===1 && <At x={159} y={174} s={1.38}><Cake/></At>}
      {(beat===3 || beat===4) && <>
        <At x={243} y={174} s={1.82}><Apple pear/></At>
        <At x={211} y={197} s={1.74}><Apple/></At>
        <At x={113} y={190} s={1.75}><Apple pear/></At>
      </>}
      {beat === 3 && <At x={158} y={181} s={1.95}><Apple/></At>}
      {beat>=4 && <>
        <At x={156} y={185} s={1.12}><FruitSalad/></At>
        {beat===4 ? <>
          <path d="M49 176h30l-3 23H38Z" fill="#fffcea"/>
          <path d="M50 182h1m19 7h1" stroke="#f54146" strokeWidth="14"/>
          <path d="M75 162l48-13" stroke="#4d7389" strokeWidth="7"/>
        </> : <>
          <path d="M87 145l46 13m100-13-46 13" stroke="#45628a" strokeWidth="7"/>
          <path d="M87 145h1m144 0h1" stroke="#78aede" strokeWidth="17"/>
          <path d="M87 143h1m144 0h1" stroke="#fc5c48" strokeWidth="11"/>
          <At x={157} y={99}><Hearts/></At>
        </>}
      </>}
    </>}
  </>
}

function Poster() {
  return <>
    <rect x="-52" y="-58" width="104" height="116" rx="5" fill="white" stroke="#c69257" strokeWidth="3"/>
    <path d="M-19-58h38" stroke="#f5d361" strokeWidth="13"/>
    <At x={6} y={31} s={.99}><Puppy/></At>
    <path d="M-34 44h68" stroke="#6996c6" strokeWidth="7"/>
  </>
}

function LostPuppy({ beat }: {beat:number}) {
  return <>
    <At x={-40} y={-45}><Meadow/></At>
    <At x={43} y={200} s={.74}><Tree/></At>
    <path d="M0 235q98 17 320-39v60H0Z" fill="#ffda98"/>
    {(beat===3||beat===4) && <At x={beat===4?91:154} y={210} s={1.63}><Tree/></At>}
    {beat!==4 && <>
      <At x={63} y={217}>
        <Child who="lily" reach={beat===5?'up':'out'} mood={beat===1?'surprised':'happy'}/>
      </At>
      <At x={256} y={217} flip>
        <Child who="ben" reach={beat===5?'up':'out'} mood={beat===1?'surprised':'happy'}/>
      </At>
    </>}
    {beat===1 && <At x={158} y={225} s={1.42}><Puppy/></At>}
    {beat===2 && <>
      <path d="M2 150h318v106H0Z" fill="#f8bb7a"/>
      <At x={158} y={182} rotate={9}><Poster/></At>
      <path d="M92 146l32 24m102 13 40 25" stroke="#316ccb" strokeWidth="11"/>
      <path d="M98 198l-36 17" stroke="#c63947" strokeWidth="11"/>
    </>}
    {beat===3 && <At x={155} y={132}><Poster/></At>}
    {beat===4 && <>
      <At x={91} y={119} s={1.13}><Poster/></At>
      <At x={233} y={223} flip><Child who="eva" mood="surprised" reach="out"/></At>
      <At x={186} y={69}><Hearts/></At>
    </>}
    {beat===5 && <>
      <At x={160} y={223} s={1.11}><Child who="eva"/></At>
      <At x={164} y={206}><Puppy/></At>
      <path d="M129 163l20 16m42-16-17 17" stroke="#b96c48" strokeWidth="14"/>
      <At x={161} y={40}><Hearts/></At>
    </>}
  </>
}

const stories = { hat: HatStory, cake: Birthday, puppy: LostPuppy, ...moreStories, ...tripStories } satisfies Record<Asset<'story'>, (props: { beat: number }) => React.ReactNode>

export function StoryPicture({ scene, beat }: { scene: string; beat: number }) {
  const Scene = stories[scene as Asset<'story'>]
  return <Paper width={320} height={256}><Scene beat={beat}/></Paper>
}
