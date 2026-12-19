import type { ReactNode } from 'react'
import type { OriginalOption } from '@/data/exams/qbank/board-art'
import { Fish, Star } from './ClubTiles'
import { At, Paper, Apple, Tree, Child } from './Drawing'
import { Seedling } from './Objects'
import { Tile } from './Tiles'

function Water() {
  return <>
    <path d="M-80 35Q-64 26-48 35T-16 35T16 35T48 35T80 35V70H-80Z" fill="#45c2df"/>
    <path d="M-80 46Q-64 37-48 46T-16 46T16 46T48 46T80 46V70H-80Z" fill="#298ccf"/>
    <path d="M-56 51h18M-7 60h26M39 47h13" stroke="white" strokeWidth="4"/>
  </>
}

function MountainView() {
  return <>
    <rect width="160" height="140" x="-80" y="-70" fill="#badff3"/>
    <circle cx="44" cy="-38" r="17" fill="#ffb63a"/>
    <path d="M-80 27-10-49 27 1 56-22 80 0V70H-80Z" fill="#497599"/>
    <path d="M-34-23-10-49 9-24-6-32-15-21-17-30Z" fill="#fff"/>
    <path d="M-80-14Q-21-3 25 43Q44 14 80 7V70H-80Z" fill="#56a677"/>
    <Water/>
  </>
}

function Beacon() {
  return <>
    <path d="M-10-35H10L22 39H-22Z" fill="#fffdf6" stroke="#274777" strokeWidth="3"/>
    <path d="M-13-17H13L16-1H-16ZM-18 13H18L21 29H-21Z" fill="#ee5355"/>
    <path d="M-24-32H24M0 25V39" stroke="#263d63" strokeWidth="7"/>
    <path d="M16-46 80-65V-26Z" fill="#ffeca0"/>
    <path d="M-14-34V-51H14V-34Z" fill="#ffe06a" stroke="#24385d" strokeWidth="4"/>
    <path d="M-20-51 0-65 20-51Z" fill="#ea444a"/>
  </>
}

function Mic() {
  return <>
    <path d="M0 16V51M-28 52H28M-32-8V0A32 30 0 0 0 32 0V-8" fill="none" stroke="#243758" strokeWidth="9"/>
    <rect x="-22" y="-56" width="44" height="75" rx="22" fill="#dd445d"/>
    <path d="M-21-34H-8M21-34H8M-21-22H-8M21-22H8M-21-10H-8M21-10H8" stroke="#ffe0bb" strokeWidth="5"/>
    <circle cy="4" r="5" fill="#fff"/>
  </>
}

function Shell() {
  return <>
    <path d="M0 28-33 1Q-42-10-32-17Q-32-29-19-27Q-9-38 0-31Q10-39 19-27Q32-30 32-17Q42-8 33 1Z" fill="#f58c82" stroke="#a54254" strokeWidth="3"/>
    <path d="M-6 15-26-12M-4 9-13-21M0 6V-26M4 9 13-21M6 15 26-12" stroke="#ffe4a9" strokeWidth="4"/>
    <path d="M-12 26 0 15 12 26Z" fill="#bc465a"/>
  </>
}

function Flowers() {
  return <>
    <path d="M0 46-36-25M0 38 35-23M0 45V-40" stroke="#247950" strokeWidth="6"/>
    <path d="M-28 11Q-64 17-62-7Q-29-12-28 11M21 10Q54 22 60-9Q30-10 21 10" fill="#51ad67"/>
    {['#fb8842','#e9436b','#9360ca'].map((fill,i) => <At key={fill} x={36*(i-1)} y={i === 1 ? -39 : -24}>
      {[0,60,120,180,240,300].map(angle => <circle key={angle} cy="-13" r="9" fill={fill} transform={`rotate(${angle})`}/>)}
      <circle r="9" fill="#ffe577"/>
    </At>)}
  </>
}

function Train({ tram = false }: {tram?: boolean}) {
  return <>
    <path d="M-80 54H80M-80 43H80" stroke="#606c87" strokeWidth="5"/>
    {tram && <path d="M0-29-21-43 0-59 21-43 0-29M-80-59H80" stroke="#213957" strokeWidth="4" fill="none"/>}
    {[-42,36].map(x => <circle key={x} cx={x} cy="40" r="11" fill="#243858"/>)}
    <path d={tram ? 'M-69 38V-20Q-69-30-54-30H55Q69-30 69-12V38Z' : 'M-73 36V-40H24Q56-40 73 16Q78 36 53 36Z'}
      fill={tram ? '#ffc34d' : '#faffff'} stroke="#234573" strokeWidth="3"/>
    <path d={tram ? 'M-67 21H66' : 'M-72 18H71'} stroke={tram ? '#119585' : '#ea4953'} strokeWidth="11"/>
    {!tram && <path d="M25-34Q48-34 63 2H25Z" fill="#3184b9"/>}
    {(tram ? [-60,-35,-10,15,40] : [-61,-34,-7]).map(x => <rect key={x} x={x} y={tram ? -20 : -30}
      width="20" height={tram ? 28 : 32} rx="4" fill="#245180"/>)}
    {tram && <path d="M-21 36V-25H10V36M-6 36V-25" stroke="#9c602e" strokeWidth="3" fill="none"/>}
  </>
}

// Local coordinates span −80…80 by −70…70, matching the established picture tiles.
const illustrations: Record<OriginalOption, () => ReactNode> = {
  Binoculars: () => <>
    <path d="M-25-22H25M-25-5H25" stroke="#264262" strokeWidth="12"/>
    {[-1,1].map(i => <g key={i} transform={`scale(${i} 1)`}>
      <rect x="13" y="-50" width="35" height="27" rx="7" fill="#254967"/>
      <path d="M12-37H50L66 21H5Z" fill="#269690"/>
      <path d="M17-22H48" stroke="#72d6ba" strokeWidth="8"/>
      <circle cx="35" cy="23" r="31" fill="#203859"/>
      <circle cx="35" cy="23" r="21" fill="#408dcc"/>
      <path d="M22 24Q24 12 33 11" stroke="#d2f8ff" strokeWidth="6" fill="none"/>
    </g>)}
  </>,
  Railway: () => <Train/>,
  Tram: () => <Train tram/>,
  Ferry: () => <>
    <rect x="-25" y="-53" width="17" height="25" fill="#e4574c"/>
    <path d="M-51 12V-15H-34V-33H30V-15H49V12Z" fill="#fff" stroke="#254267" strokeWidth="3"/>
    <path d="M-21-22H20M-43-3H41" stroke="#3689c8" strokeWidth="9" strokeDasharray="6 13"/>
    <path d="M-73 6H72L43 44H-50Z" fill="#245888"/>
    <path d="M-73 6H71L65 15H-67Z" fill="#f04d56"/>
    <path d="M-46 25H39" stroke="#fff" strokeWidth="7" strokeDasharray="1 15"/>
    <Water/>
  </>,
  Telescope: () => <>
    <rect x="-80" y="-70" width="160" height="140" fill="#293865"/>
    <At x={-46} y={-45} s={.39}><Star/></At><At x={61} y={8} s={.31}><Star/></At>
    <path d="M-39 60 1-3 41 60M1-3V61" stroke="#cba685" strokeWidth="7" fill="none"/>
    <g transform="translate(0 -18) rotate(-27)">
      <path d="M-67 0H-40" stroke="#ffd463" strokeWidth="16"/>
      <path d="M-50-10 53-19V19L-50 10Z" fill="white"/>
      <path d="M49-21V21M-50-13V13" stroke="#fa795a" strokeWidth="12"/>
    </g>
    <circle r="11" cy="-2" fill="#58a9d7"/>
  </>,
  Forecast: () => <>
    <circle r="24" cx="-27" cy="-21" fill="#ffb944"/>
    <path d="M-27-57V-61M-61-20H-66M-52-46L-56-50M-2-45 2-49M-53 3-57 7" stroke="#ec883c" strokeWidth="8"/>
    <path d="M-18 18Q-54 18-45 0Q-37-16-20-11A30 30 0 0 1 39-10Q63-13 63 3Q63 18 48 18Z" fill="#fff" stroke="#427897" strokeWidth="4"/>
    <path d="M-23 31-29 43M-3 41-9 53M17 30 11 42M37 41 31 53" stroke="#3686d8" strokeWidth="7"/>
  </>,
  Microphone: () => <>
    <Mic/>
    <path d="M-48-36Q-57-22-48-5M-60-48Q-77-22-60 7M48-36Q57-22 48-5M60-48Q77-22 60 7"
      stroke="#ff9f2f" strokeWidth="6" fill="none"/>
  </>,
  Interview: () => <>
    <At x={-43} y={74} s={.8}><Child who="mia"/></At>
    <At x={43} y={74} s={.8} flip><Child who="ben"/></At>
    <At x={0} y={27} s={.68}><Mic/></At>
    <path d="M-31-62H28Q37-62 37-52V-41Q37-30 27-30H1L-15-18V-30H-31Q-40-30-40-41V-52Q-40-62-31-62" fill="#2b6baa"/>
    <path d="M-19-46H18" stroke="white" strokeWidth="8" strokeDasharray="1 17"/>
  </>,
  Birdhouse: () => <>
    <path d="M0 24V65" stroke="#814c30" strokeWidth="16"/>
    <path d="M-44 35V-20L0-55 44-20V35Z" fill="#ffbd42"/>
    <circle cy="-5" r="17" fill="#76342c"/>
    <circle cy="22" r="6" fill="#a0522b"/>
    <path d="M-52-15 0-58 52-15" fill="none" stroke="#cb4647" strokeWidth="13"/>
    <path d="M-51 36H51" stroke="#7d4439" strokeWidth="10"/>
  </>,
  Pond: () => <>
    <ellipse rx="74" ry="44" cy="12" fill="#51b7d5"/>
    <path d="M-61 11Q-67-32-40-51L-47 3Q-32-26-21-26L-37 17Z" fill="#469157"/>
    <path d="M-39 26a26 11 0 1 1 6 8L-13 29ZM35-13a24 9 0 1 1-4 7L51-5Z" fill="#90d64e"/>
    <At x={29} y={27} s={.88}><Fish/></At>
  </>,
  Postcard: () => <g transform="rotate(-10)">
    <rect x="-66" y="-43" width="132" height="86" rx="5" stroke="#cc8a48" strokeWidth="4" fill="#fffdf3"/>
    <At x={-33} y={-4} s={.32}><MountainView/></At>
    <path d="M0-28V28M12-4H47M12 9H51M12 22H43M-52 30H-12" stroke="#4c6589" strokeWidth="4"/>
    <rect x="28" y="-36" width="27" height="22" stroke="#c34158" strokeWidth="4" strokeDasharray="2 6" fill="#ff996d"/>
    <circle cx="27" cy="-23" r="13" fill="none" stroke="#653657" strokeWidth="2"/>
  </g>,
  'Shell pendant': () => <>
    <path d="M-61-48Q-1 59 61-48" fill="none" stroke="#473856" strokeWidth="4"/>
    <path d="M-61-48Q-1 59 61-48" fill="none" stroke="#159a92" strokeWidth="12" strokeDasharray="1 15"/>
    <At x={0} y={31} s={1.08} rotate={180}><Shell/></At>
  </>,
  Mug: () => <>
    <path d="M29-27H51Q66-27 66-6Q66 22 29 22" stroke="#146d91" strokeWidth="15" fill="none"/>
    <path d="M-55-43H36V32Q36 53-10 53Q-55 53-55 32Z" fill="#348fc4"/>
    <ellipse rx="46" ry="10" cx="-10" cy="-43" fill="#cdf7fa" stroke="#146d91" strokeWidth="4"/>
    <At x={-9} y={7} s={.92}><Fish/></At>
  </>,
  Map: () => <>
    <path d="M-65-48-21-31 21-49 65-32V50L21 35-21 54-65 38Z" fill="#fff0bd" stroke="#916747" strokeWidth="4"/>
    <path d="M-64-29Q-24-18-21 16T21 4T64 17" fill="none" stroke="#5bb4d5" strokeWidth="13"/>
    <path d="M-21-31V52M21-49V34" stroke="#b39764" strokeWidth="3"/>
    <path d="M-49 17Q-5-42 5 12T46-15" fill="none" stroke="#30557b" strokeWidth="5" strokeDasharray="3 9"/>
    <path d="M44-10Q8-52 44-56Q79-52 44-10" fill="#e6464c"/><circle cx="44" cy="-39" r="8" fill="white"/>
  </>,
  'Photo print': () => <g transform="rotate(8)">
    <rect x="-56" y="-55" width="112" height="110" fill="#fff" stroke="#6588a0" strokeWidth="3"/>
    <At x={0} y={-7} s={.61}><MountainView/></At>
  </g>,
  'Woolly hat': () => <>
    <path d="M-52 31Q-49-40 0-40Q49-40 52 31Z" fill="#ec5363"/>
    <circle cy="-46" r="18" fill="#ffbb53"/>
    <path d="M-43 1-30 11-15 1 0 11 15 1 30 11 43 1" fill="none" stroke="#fff0ac" strokeWidth="8"/>
    <rect x="-57" y="22" width="114" height="30" rx="9" fill="#bc3255"/>
    <path d="M-46 37H47" stroke="#f5697c" strokeWidth="16" strokeDasharray="1 18"/>
  </>,
  Mittens: () => <>
    {[-1,1].map(i => <g key={i} transform={`scale(${i} 1) rotate(12)`}>
      <path d="M15 34 8 12Q-4-16 14-18L20-9V-29Q20-51 42-51Q64-51 64-28L59 34Z" fill="#3373ad"/>
      <At x={42} y={-7} s={.49}><Star/></At>
      <rect x="11" y="26" width="52" height="19" rx="6" fill="#317f8b"/>
      <path d="M15 32H58" stroke="#9be9e6" strokeWidth="5"/>
    </g>)}
  </>,
  Flask: () => <>
    <path d="M-23-45V-20M-23-42H25" stroke="#2d4669" strokeWidth="12"/>
    <rect x="-42" y="-44" width="56" height="102" rx="12" fill="#dc4c44"/>
    <rect x="-38" y="-59" width="48" height="28" rx="6" fill="#375578"/>
    <path d="M-40-25H12M-40 48H12" stroke="#ffc245" strokeWidth="9"/>
    <path d="M-28-5V25" stroke="#ff9e77" strokeWidth="8"/>
    <path d="M38-24Q30-33 38-40M53-20Q48-30 55-36" fill="none" stroke="#588cac" strokeWidth="4"/>
    <rect x="26" y="-10" width="42" height="40" rx="10" fill="#396289"/>
    <ellipse cx="47" cy="-9" rx="20" ry="7" fill="#843735" stroke="#fffdf4" strokeWidth="3"/>
  </>,
  Waves: () => <>
    <path d="M-80 23C-3 14-41-56 25-56Q62-57 65-13C30-44 6 25 80 20V70H-80Z" fill="#27b1c9"/>
    <path d="M-39-5C-19-32-21-56 25-56Q62-57 65-13C50-32 29-23 32 3" stroke="white" strokeWidth="10" fill="none"/>
    <path d="M-26 21Q2 7 5-25M-2 23Q14 13 14-2" stroke="#156bb0" strokeWidth="6" fill="none"/>
    <Water/>
  </>,
  Sunset: () => <>
    <rect x="-80" y="-70" width="160" height="140" fill="#ffac8c"/>
    <circle cy="6" r="40" fill="#fff293"/>
    <path d="M-80 9H80V70H-80Z" fill="#8363af"/>
    <path d="M-80 14H80M-36 24H35M-20 34H17M-5 45H7" stroke="#ffa84c" strokeWidth="6"/>
    <path d="M-55-36Q-42-38-39-27Q-35-38-18-36M12-47Q23-50 28-42Q31-50 42-47" stroke="#583956" strokeWidth="4" fill="none"/>
  </>,
  Bridge: () => <>
    <path d="M-80-1Q-34-20 0-4Q41-22 80-9V70H-80Z" fill="#6ebe86"/>
    <path d="M-20-4Q-11-6 22-6L62 70H-65Z" fill="#65c2e0"/>
    <path d="M-82-14H82V30H47A47 30 0 0 0-47 30H-82Z" fill="#a0493f"/>
    <path d="M-80-21H80M-80-41H80" stroke="#6c3d46" strokeWidth="6"/>
    <path d="M-68-31H72" stroke="#6c3d46" strokeWidth="22" strokeDasharray="2 25" strokeLinecap="butt"/>
    <path d="M-80-13H80M-48 30A48 33 0 0 1 48 30" stroke="#e48f58" strokeWidth="9" fill="none"/>
    <Water/>
  </>,
  Vase: () => <>
    <path d="M-31-50Q-15-31-36-13Q-66 14-30 55H30Q66 14 36-13Q15-31 31-50Z" fill="#e07844"/>
    <ellipse cy="-49" rx="31" ry="8" fill="#833e35" stroke="#ffb246" strokeWidth="6"/>
    <path d="M-26-19Q0-11 26-19M-36 40Q0 46 36 40" fill="none" stroke="#90472d" strokeWidth="6"/>
    <path d="M-43 5-26 21-9 5 9 21 26 5 43 21" stroke="#fff2be" strokeWidth="7" fill="none"/>
  </>,
  Bouquet: () => <>
    <Flowers/>
    <path d="M-45 1Q0 19 45 1L9 61H-9Z" fill="#9a67be"/>
    <path d="M0 30-26 19Q-39 46 0 30L25 19Q38 46 0 30" fill="#ffc045"/>
  </>,
  'Table tennis': () => <>
    <g transform="rotate(31)">
      <path d="M0 14V63" stroke="#975336" strokeWidth="19"/>
      <ellipse rx="42" ry="44" cy="-11" fill="#173e5c"/>
      <ellipse rx="40" ry="41" cy="-15" fill="#ea4c58"/>
      <path d="M-16 27H16" stroke="#ffbd6c" strokeWidth="8"/>
    </g>
    <circle cx="46" cy="35" r="18" fill="white" stroke="#7390ae" strokeWidth="3"/>
  </>,
  Orchard: () => <>
    <ellipse cy="51" rx="70" ry="12" fill="#87c95d"/>
    <At x={0} y={51} s={.48}><Tree/></At>
    {[[-25,-25],[8,-39],[28,-12],[-4,-8]].map(([x,y]) => <At x={x} y={y} s={.71} key={x}><Apple/></At>)}
    <At x={35} y={43}><Apple/></At>
  </>,
  Mural: () => <>
    <path d="M-73-53H73V39H-73Z" fill="#fac596"/>
    <path d="M-73-32H73M-73-8H73M-73 15H73M-53-32V-53M0-32V-53M51-32V-53M-30-32V-8M25-32V-8" stroke="#cb8e68" strokeWidth="3"/>
    {['#dd4d55','#ffd048','#349a79','#376ec7'].map((stroke,i) => {
      const r = 54 - 11*i
      return <path key={stroke} d={`M${-r-7} 31a${r} ${r} 0 0 1 ${r*2} 0`} stroke={stroke} fill="none" strokeWidth="12"/>
    })}
    <path d="M42 54 57 15" stroke="#643a55" strokeWidth="10"/>
    <path d="M53 22 60 1" stroke="#7599ac" strokeWidth="17"/>
    <path d="M48 6 55-16Q70 4 67 14Z" fill="#209776"/>
  </>,
  Drums: () => <>
    <path d="M-54 1H54V34Q0 67-54 34Z" fill="#df4451"/>
    <path d="M-54 1-35 41-15 11 0 49 20 10 34 41 54 1" fill="none" stroke="#ffcf4a" strokeWidth="5"/>
    <ellipse rx="54" ry="17" fill="#fff5ca" stroke="#274670" strokeWidth="6"/>
    <path d="M-61-47-14-9M59-55 13-22" stroke="#a56a37" strokeWidth="8"/>
    <path d="M-14-9h1M13-22h1" stroke="#df923e" strokeWidth="14"/>
  </>,
  Violin: () => <g transform="rotate(27)">
    <path d="M-10-23C-54-25-22 0-37 10C-67 33-22 68 5 42Q23 26 6 10Q-4 3 9-11Q12-25-10-23" fill="#e78332" stroke="#92392d" strokeWidth="4"/>
    <path d="M-15 2V-61M-26 28H-4" stroke="#65334a" strokeWidth="8"/>
    <path d="M-25-52H-4M-25-42H-4" stroke="#47284d" strokeWidth="5"/>
    <path d="M-17-44V27M-13-44V27" stroke="#ffefb6" strokeWidth="2"/>
    <path d="M24-58V49" stroke="#824138" strokeWidth="6"/>
    <path d="M27-58 33-53V45L23 49" fill="none" stroke="#d09e68" strokeWidth="4"/>
  </g>,
  Keyboard: () => <g transform="rotate(-13)">
    <rect x="-70" y="-43" width="140" height="86" rx="7" fill="#263655"/>
    <path d="M-57-28H-31M-19-28H-15M-4-28H0" stroke="#fc784d" strokeWidth="6"/>
    <path d="M25-28H52" stroke="#7fded7" strokeWidth="8"/>
    {Array.from({length: 8}, (_,i) => <rect key={i} x={-63+i*16} y="-14" width="14" height="49" rx="2" fill="white"/>)}
    <path d="M-48-14V12M-32-14V12M0-14V12M16-14V12M32-14V12" stroke="#202948" strokeWidth="10"/>
  </g>,
  Aquarium: () => <>
    <rect x="-80" y="-70" width="160" height="140" fill="#286aa9"/>
    <path d="M-80-50Q-16-28 80-57V-70H-80Z" fill="#44abd4"/>
    <At x={-27} y={13} s={1.23}><Fish/></At><At x={24} y={-21} s={.76} flip><Fish/></At>
    <path d="M-60 60Q-39 50-52 34M41 57Q28 18 60 5Q73 28 41 57M32 62Q40 37 19 30" stroke="#20bc95" strokeWidth="9" fill="none"/>
    <path d="M-57-18h1M-42-35h1M58-30h1M52-47h1" stroke="#a7eeec" strokeWidth="8"/>
    <path d="M-80 48Q-20 62 80 46V70H-80Z" fill="#f5c777"/>
  </>,
  Soup: () => <>
    <path d="M-31-23Q-43-39-29-48M-8-31Q5-45-7-59" fill="none" stroke="#7494af" strokeWidth="6"/>
    <path d="M-62-2H62Q56 56 0 56T-62-2" fill="#3179b6"/>
    <ellipse rx="62" ry="21" fill="#e35634" stroke="white" strokeWidth="6"/>
    <path d="M14 3 60-53" stroke="#526683" strokeWidth="11"/>
    <path d="M-35-1h2M-12 6h3M-6-7h4M29 5H34" stroke="#ffb654" strokeWidth="8"/>
    <path d="M-47 25Q0 41 47 25" stroke="#bce8f3" strokeWidth="7" fill="none"/>
  </>,
  Compost: () => <>
    <path d="M-57-6Q-11-36 57-6V44H-57Z" fill="#73402a"/>
    <At x={0} y={-6} s={.94}><Seedling/></At>
    <At x={-37} y={-9} s={.86} rotate={-35}><Apple/></At>
    {[-4,16,36].map(y => <rect key={y} x="-61" y={y} width="122" height="16" rx="3" fill="#ce803a"/>)}
    <path d="M-46-4V51M46-4V51" stroke="#92532f" strokeWidth="9"/>
  </>,
  Lighthouse: () => <>
    <path d="M-80 21-15 12 42 29 80 21V70H-80Z" fill="#597590"/>
    <At x={-15} y={-6} s={.91}><Beacon/></At>
    <Water/>
  </>,
  'Rock pool': () => <>
    <ellipse rx="80" ry="59" fill="#62c3d7"/>
    {Array.from({length: 11}, (_,i) => <ellipse key={i} cx={69*Math.sin(i*.57)} cy={48*Math.cos(i*.57)}
      rx="19" ry="14" fill={['#657a98','#afa0a0','#857891'][i%3]}/>)}
    <At x={-24} y={-5} s={.72} rotate={21}><Shell/></At>
    <At x={19} y={5} s={.85} rotate={-16}><Star/></At>
  </>,
  Castle: () => <>
    <path d="M0-48V-65L24-53H0" fill="#ee5453" stroke="#c2344f" strokeWidth="4"/>
    <path d="M-30 40V-47H30V40Z" fill="#6f7098"/>
    {[-41,41].map(x => <At key={x} x={x} y={0}>
      <path d="M-20-32H-11V-22H-5V-32H5V-22H11V-32H20V44H-20Z" fill="#979db6"/>
      <path d="M0-6V6" stroke="#2b395d" strokeWidth="9"/>
    </At>)}
    <path d="M-15 41V16A15 15 0 0 1 15 16V41" fill="#27375b"/>
    <path d="M-11-29V-20M11-29V-20" stroke="#facd54" strokeWidth="7"/>
    <path d="M-80 43Q0 31 80 43V70H-80Z" fill="#54b775"/>
  </>,
}

const pastels = ['#d7f2ff','#ffe5c2','#fbe0ee','#d7f7de','#f0e5ff','#ffe6dc']

export function OptionArt({id, index}: {id: string; index: number}) {
  if (!Object.hasOwn(illustrations, id)) return <Tile subject={id} index={index}/>
  const Illustration = illustrations[id as OriginalOption]
  return <Paper width={160} height={140}>
    <rect width="160" height="140" fill={pastels[index % pastels.length]}/>
    <At x={80} y={70}>
      <circle r="61" fill="#ffffff52"/>
      <ellipse rx="57" ry="8" cy="53" fill="#1b51751a"/>
      <Illustration/>
    </At>
  </Paper>
}
