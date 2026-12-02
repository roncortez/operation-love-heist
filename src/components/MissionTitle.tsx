type Props = { final?: boolean };
export function MissionTitle({final=false}:Props){
  return <div className="mission-title-wrap" role="status">
    <p className="mission-passed-title">{final?'MISSION PASSED!':'JOB COMPLETE'}</p>
    <p className="mission-respect">{final?'respect +':'fragmento asegurado'}</p>
  </div>;
}
