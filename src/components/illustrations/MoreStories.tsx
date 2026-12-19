import { At, Book, Child, Meadow, Tree } from './Drawing'
import { Can, Star, Tent } from './ClubTiles'
import { Desk, Floor, PlantPot, Rainbow } from './MoreDifferences'

type Frame = { beat: number }

function GiftBox({ beat }: Frame) {
  return <>
    <path d="M-62-15v-42H62v42" fill="#fda32c"/>
    <path d="M-62-15l-18 27H79L62-15Z" fill="#b56533"/>
    {beat>=4 && <>
      {[[-34,-8],[1,-17],[30,-3]].map(([x,y])=>
        <At x={x} y={y} s={.61} key={x} rotate={y}><Star biscuit/></At>)}
    </>}
    <path d="M-77 6H77V50H-77Z" fill="#ffbc4b" stroke="#e48439" strokeWidth="5"/>
    {beat>=3 && <path d="M0 46C-41 24-11 1 0 17 11 1 41 24 0 46" fill="#ee3c4d"/>}
  </>
}

function Biscuits({beat}:Frame) {
  return <>
    <rect width="320" height="256" fill="#ffedc5"/>
    <rect x="15" y="15" width="124" height="105" fill="#86d8ed" stroke="white" strokeWidth="10" rx="9"/>
    <circle cx="104" cy="47" r="20" fill="#ffdc48"/>
    <path d="M12 75H140M77 14v105" stroke="white" strokeWidth="8"/>
    <path d="M171 18h133v99H171Z" fill="#6ec1c2"/>
    <path d="M171 84h133m-66-64v94" stroke="#14738a" strokeWidth="6"/>
    <path d="M221 44v12m34-12v12" stroke="#ffd556" strokeWidth="8"/>
    <At x={beat===1?128:66} y={208}>
      <Child who="mia" reach={beat===1?'centre':'out'}/>
    </At>
    {beat>1 && <At x={251} y={206} flip><Child who="ben" reach="out"/></At>}
    <rect y="167" width="320" height="90" fill="#c8763d"/>
    <path d="M0 181h320M0 243h320" stroke="#e69d55" strokeWidth="8"/>
    {beat<=3 && <At x={beat===1?142:77} y={204} s={beat===1?1:.67}>
      <rect x="-90" y="-42" width="180" height="82" rx="17" fill="#285674" stroke="#9bb7bd" strokeWidth="8"/>
      {[-55,0,55].map(x=><At x={x} y={-2} s={.82} key={x}><Star biscuit/></At>)}
    </At>}
    {beat===5 && <At x={157} y={177} s={.93}><Child who="lily"/></At>}
    {beat>1 && <At x={beat<=3?215:159} y={beat===4?181:172} s={beat<=3?.75:.92}>
      <GiftBox beat={beat}/>
    </At>}
    {beat===3 && <path d="M218 193l39 27" stroke="#c92335" strokeWidth="10"/>}
    {beat===4 && <At x={96} y={136} s={.74}><Star biscuit/></At>}
  </>
}

function Rain({beat}:Frame) {
  const raining = beat > 1 && beat < 5
  return <>
    {raining && <rect width="320" height="256" fill="#658bbc"/>}
    <At x={0} y={-10} s={.8}><Meadow/></At>
    <path d="M0 239H320" stroke="#71c077" strokeWidth="39"/>
    {beat===1 && <circle cx="246" cy="46" r="32" fill="#ffca47"/>}
    {raining && <>
      <path d="M0 0h320v34q-38 18-56-5-47 43-78-1-45 31-63 5-33 42-76 8Q22 62 0 42Z" fill="#405578"/>
      {Array.from({length:8},(_,i)=><path key={i} transform={`translate(${i*41+21} ${i%2?54:70})`}
        d="M0 0l-8 20m-7 22-8 20m-7 22-8 20m-7 22-8 20" stroke="#afd8fb" strokeWidth="6"/>)}
    </>}
    {beat===5 && <At x={159} y={124} s={1.4}><Rainbow/></At>}
    {beat===4 ? <>
      <At x={173} y={228} s={1.44}><Tent open/></At>
      <At x={121} y={222} s={.51}><Child who="eva"/></At>
      <At x={169} y={223} s={.49}><Child who="tom"/></At>
    </> : <>
      <At x={249} y={210} s={.67}><Tent open/></At>
      <At x={56} y={229} s={.83}>
        <Child who="tom" mood={raining?'surprised':'happy'} reach={raining?'up':'centre'}/>
      </At>
      <At x={136} y={231} s={.85}>
        <Child who="eva" mood={raining?'surprised':'happy'} reach={beat===3?'out':'up'}/>
      </At>
    </>}
  </>
}

function RedFlag() {
  return <>
    <path d="M0 0v-61" stroke="#5b3740" strokeWidth="5"/>
    <path d="M0-64l40 11L0-35Z" fill="#f22c43"/>
  </>
}

function PaperBoat({ flag }: { flag: boolean }) {
  return <>
    {flag && <RedFlag/>}
    <path d="M-47 8 0-34 47 8Z" fill="#fff9e6" stroke="#3776ba" strokeWidth="4"/>
    <path d="M-67-10 0 12 67-10 43 30H-43Z" fill="white" stroke="#3776ba" strokeWidth="4"/>
    <path d="M0 12 43 30H-43Z" fill="#a2d0f8"/>
  </>
}

function BoatStory({ beat }: Frame) {
  return <>
    <At x={5} y={-40} s={.67}><Meadow/></At>
    <At x={8} y={152} s={.86}><Tree/></At>
    <At x={318} y={127} s={.56}><Tree/></At>
    <path d="M0 175q61-6 126 11t194-2v72H0Z" fill="#4aafdb"/>
    <path d="M7 210h40m21 26h40m42-32h39m76 19h40" stroke="#b5e9ff" strokeWidth="6"/>
    <At x={beat<4?77:63} y={175} s={.88}>
      <Child who="sam" reach={beat===5?'up':'out'}/>
    </At>
    <At x={249} y={173} s={.86} flip>
      <Child who="lily" reach={beat===3?'out':'up'}/>
    </At>
    {beat===1 && <rect x="99" y="79" width="83" height="75" rx="2" fill="white" stroke="#5384ae" strokeWidth="4" transform="rotate(-7 99 79)"/>}
    {beat===3 && <At x={201} y={127} flip><RedFlag/></At>}
    {beat>1 && <At x={beat===5?219:beat===4?138:126} y={beat<4?122:194} s={beat<4?.74:.99}>
      <PaperBoat flag={beat>3}/>
    </At>}
    {beat===5 && <At x={91} y={207} s={.88}>
      <ellipse rx="44" ry="21" fill="#f7b616"/>
      <path d="M26-22l34-8-8 12-26 4Z" fill="#fc6536"/>
      <circle cx="21" cy="-25" r="22" fill="#ffdd38"/>
      <circle cx="30" cy="-30" r="4" fill="#20244c"/>
      <path d="M-37-11q31-9 46 10-24 18-46-10" fill="#ffe258"/>
    </At>}
  </>
}

function BookStory({ beat }: Frame) {
  return <>
    <rect width="320" height="256" fill="#f7e6b8"/>
    <rect x="70" y="15" width="181" height="93" rx="5" fill="#256458" stroke="#a85b30" strokeWidth="10"/>
    <path d="M114 43v42m-15-19h30m22-13 31 24m-31 0 31-24m20 0h24m-24 22h24" stroke="#ffe89a" fill="none" strokeWidth="6"/>
    <At x={0} y={-52}><Floor/></At>
    {beat===5 ? <>
      <path d="M61 191h194" stroke="#ab5c2f" strokeWidth="25"/>
      <At x={118} y={223}><Child who="tom"/></At>
      <At x={210} y={223}><Child who="mia"/></At>
      <At x={159} y={166} s={1.57}><Book/></At>
    </> : <>
      {beat!==3 && <At x={beat===2?287:64} y={220} s={.93}><Child who="tom" reach="out"/></At>}
      {beat>=3 && <At x={238} y={216} flip><Child who="mia" reach="out" mood={beat===3?'surprised':'happy'}/></At>}
      {beat===2 || beat===3 ? <At x={128} y={241}><Desk/></At> : null}
      <At x={beat===1?128:beat===4?154:129} y={beat===2||beat===3?112:143} rotate={beat===1?10:0}>
        <rect x="-34" y="-43" width="68" height="86" rx="6" fill="#1e4fbb"/>
        <path d="M-25-41V41" stroke="#629ecb" strokeWidth="5"/>
        <At x={3} y={-3} s={.69}><Star/></At>
        <path d="M-22 35h45" stroke="#fbf0c6" strokeWidth="6"/>
      </At>
    </>}
  </>
}

function Plant({ beat }: Frame) {
  return <>
    <At x={0} y={4} s={.71}><Meadow/></At>
    <circle cx="67" cy="53" r="30" fill="#ffca42"/>
    <At x={321} y={161} s={.72}><Tree/></At>
    <path d="M0 211H320V256H0Z" fill="#67b662"/>
    <At x={67} y={230} s={.92}><Child who="lily" reach={beat===5?'up':'out'}/></At>
    <At x={251} y={233} s={.91} flip>
      <Child who="ben" reach={beat===5?'up':'out'}/>
    </At>
    <At x={158} y={249} s={1.03}><PlantPot/></At>
    {beat===1 && <>
      <path d="M119 165q15-17 33-21-3 22-33 21" fill="#7a452a"/>
      <ellipse cx="148" cy="181" rx="6" ry="10" transform="rotate(28 148 181)" fill="#965620"/>
    </>}
    {beat===2 && <>
      <At x={205} y={151} flip rotate={26} s={.85}><Can/></At>
      <path d="M158 160l-5 15m16-10-3 18m-20-28-6 19" stroke="#167ed5" strokeWidth="5"/>
    </>}
    {beat>=3 && <At x={158} y={197} s={beat===3?.38:1}>
      <path d="M0 0V-102" stroke="#157e3e" strokeWidth="9"/>
      <path d="M0-24q-10-34-48-42 4 43 48 42M0-48q7-28 49-36-2 42-49 36" fill="#209c49"/>
    </At>}
    {beat===5 && <At x={158} y={73}>
      {Array.from({length:12},(_,i)=><ellipse key={i} transform={`rotate(${i*30})`} cy="-34" rx="12" ry="21" fill="#ffcc24" stroke="#ffad29" strokeWidth="2"/>)}
      <circle r="26" fill="#92432f"/>
      <path d="M-10-10v1m20-1v1m-10 8v1m-10 10v1m20-1v1" stroke="#c66e2c" strokeWidth="7"/>
    </At>}
  </>
}

export const moreStories = { biscuits: Biscuits, rain: Rain, boat: BoatStory, book: BookStory, plant: Plant }
