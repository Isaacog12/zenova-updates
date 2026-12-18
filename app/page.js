export default function Home() {
  return (
    <main style={{maxWidth: 820, margin: "12vh auto", padding: 28}}>
      <p style={{color:"#8ea5ff",letterSpacing:3,fontSize:12,fontWeight:700}}>ZENOVA OPERATING SYSTEM</p>
      <h1 style={{fontSize:"clamp(36px,7vw,64px)",margin:"12px 0"}}>Official Updates</h1>
      <p style={{color:"#b8c2dc",fontSize:18,lineHeight:1.7}}>
        This service distributes signed Zenova APT packages. Your operating
        system verifies repository signatures before accepting updates.
      </p>
      <div style={{background:"#151d34",border:"1px solid #293656",borderRadius:14,padding:20,marginTop:28}}>
        <strong>Repository endpoint</strong>
        <p style={{color:"#aab8d8",marginBottom:0,overflowWrap:"anywhere"}}>
          /apt/dists/trixie/InRelease
        </p>
      </div>
      <p style={{color:"#7f8ba8",fontSize:13,marginTop:32}}>
        A healthy website does not mean a repository is ready. APT must receive
        valid signed metadata and matching package files.
      </p>
    </main>
  );
}
