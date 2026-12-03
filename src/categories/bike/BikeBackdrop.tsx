import { SpeedLines } from './SpeedLines'

export default function BikeBackdrop({ still }: { still: boolean }) {
  return <div className="backdrop" aria-hidden>{!still && <SpeedLines count={26} alpha={0.13} master />}</div>
}
